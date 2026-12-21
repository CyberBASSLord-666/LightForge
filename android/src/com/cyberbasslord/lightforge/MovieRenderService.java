package com.cyberbasslord.lightforge;

import android.app.*;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.Image;
import android.media.ImageReader;
import android.net.Uri;
import android.os.*;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.util.Map;

/**
 * A user-started movie owns its renderer, snapshot and writer. The editor can
 * pause, reload or be dismissed without pausing or replacing any of them.
 */
public final class MovieRenderService extends Service {
    private static final String CHANNEL="movies", START="lightforge.movie.START";
    private static final int NOTICE=2406;
    private static final String ENTRY="https://appassets.androidplatform.net/movie-runner.html";
    private static final String CANCELLED="Video export cancelled.";
    private static final String TIMED_OUT="Android’s background processing time ended. Start the video export again.";
    private final Handler main=new Handler(Looper.getMainLooper());
    // All lifecycle transitions run on main. Late bridge calls, WebView callbacks
    // and posted work must still match by identity if Android reuses this service.
    private volatile MovieJob active;
    private MovieRenderPolicy policy;
    private long startedWall,lastNotice;
    private Thread preparation;
    private PowerManager.WakeLock wake;
    private ImageReader surface;
    private VirtualDisplay display;
    private Presentation window;
    private WebView engine;
    private MovieRenderOutput output;
    private boolean saving;

    static void start(Context context,String id){
        if(Build.VERSION.SDK_INT<29)throw new IllegalStateException("Background video needs Android 10 or newer.");
        Intent intent=new Intent(context,MovieRenderService.class).setAction(START).putExtra("jobId",id);
        if(context.startForegroundService(intent)==null)throw new IllegalStateException("Could not start the video export.");
    }
    @Override public IBinder onBind(Intent intent){return null;}

    @Override public int onStartCommand(Intent intent,int flags,int startId){
        String id=intent==null?null:intent.getStringExtra("jobId");
        if(active!=null){
            if(policy.cancels(id,intent==null?null:intent.getAction())){
                active.cancel();
                stopJob(active,"cancelled",CANCELLED);
            }
            return START_NOT_STICKY;
        }
        MovieJob job=id!=null&&START.equals(intent.getAction())?MovieJob.current(id):null;
        if(job==null){stopSelf(startId);return START_NOT_STICKY;}
        active=job;
        lastNotice=SystemClock.elapsedRealtime();
        policy=new MovieRenderPolicy(job.id,lastNotice);
        startedWall=System.currentTimeMillis();
        saving=false;
        try {
            NotificationChannel channel=new NotificationChannel(CHANNEL,"Video exports",NotificationManager.IMPORTANCE_LOW);
            channel.setShowBadge(false);
            getSystemService(NotificationManager.class).createNotificationChannel(channel);
            Notification notification=notice(job,"Preparing your video",0,"Saving a private copy of the show…",false);
            int type=Build.VERSION.SDK_INT>=35?ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROCESSING:
                ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC;
            startForeground(NOTICE,notification,type);
            wake=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"LightForge:Movie");
            wake.setReferenceCounted(false);
            wake.acquire(MovieRenderPolicy.MAX_RUNTIME+10000);
            main.postDelayed(()->watch(job),500);
            preparation=new Thread(()->{
                try{
                    job.prepare();
                    main.post(()->render(job));
                }catch(Exception error){
                    main.post(()->stopJob(job,"failed",bounded(error.getMessage(),"Could not prepare this show for export.")));
                }
            },"LightForge movie snapshot");
            preparation.start();
        }catch(RuntimeException error){
            AppDiagnostics.record(this,"movie-start",error);
            stopJob(job,"failed","Could not start background video export. Open LightForge and try again.");
        }
        return START_NOT_STICKY;
    }

    private void watch(MovieJob job){
        if(active!=job)return;
        long now=SystemClock.elapsedRealtime();
        if(policy.expired(now)){interrupt(TIMED_OUT);return;}
        if(policy.stalled(now)){
            interrupt(saving?"Could not confirm the saved video. Check Downloads/LightForge.":
                "The video renderer stopped responding. Close other demanding apps and try again.");
            return;
        }
        if(job.cancelled())stopJob(job,"cancelled",CANCELLED);
        if(active==job)main.postDelayed(()->watch(job),500);
    }

    private void render(MovieJob job){
        if(active!=job)return;
        preparation=null;
        if(job.cancelled()){stopJob(job,"cancelled",CANCELLED);return;}
        try{
            report(job,0,"Loading the saved show and video renderer…");
            // A detached WebView lacks a hardware-accelerated window. Give this
            // one a small PRIVATE display with no mirroring. Drain and discard
            // these buffers. WebCodecs reads the full-size WebGL canvas directly.
            surface=ImageReader.newInstance(160,90,PixelFormat.RGBA_8888,3);
            surface.setOnImageAvailableListener(reader->{
                if(reader!=surface)return;
                try(Image ignored=reader.acquireLatestImage()){}
                catch(RuntimeException error){rendererError(job,"The video rendering surface stopped responding.");}
            },main);
            display=getSystemService(DisplayManager.class).createVirtualDisplay("LightForge video",160,90,160,
                surface.getSurface(),DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY|DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION);
            if(display==null||display.getDisplay()==null)throw new IOException("No private video display.");
            window=new Presentation(this,display.getDisplay());
            window.getWindow().addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
            window.setOnDismissListener(dialog->rendererError(job,"Android closed the video rendering surface."));
            engine=new WebView(window.getContext());
            WebSettings settings=engine.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(false);
            settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            engine.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT,false);
            engine.setWebViewClient(client(job));
            output=new MovieRenderOutput(this,new MovieRenderOutput.Listener(){
                @Override public void saving(){main.post(()->{
                    if(active!=job)return;
                    saving=true;
                    report(job,.99,"Saving and checking the video in Downloads/LightForge…");
                    // From here the native writer owns verification and publication.
                    releaseRenderer();
                });}
                @Override public void savingProgress(double fraction){main.post(()->{
                    if(active!=job||!saving)return;
                    String step=fraction<.5?"Writing video":"Checking saved video";
                    report(job,.99+.009*fraction,step+" · "+(int)(fraction*100)+"% of save complete");
                });}
                @Override public void saved(String name,long bytes){
                    main.post(()->finish(job,"done","Saved to Downloads/LightForge",name,bytes));
                }
                @Override public void failed(String message){main.post(()->stopJob(job,"failed",message));}
            });
            engine.addJavascriptInterface(output,"AndroidMovie");
            engine.addJavascriptInterface(new FilmWorker(job),"AndroidFilmWorker");
            window.setContentView(engine);
            window.show();
            engine.loadUrl(ENTRY);
        }catch(Exception error){
            AppDiagnostics.record(this,"movie-renderer",error);
            stopJob(job,"failed","This device could not open a background video renderer. Try exporting with LightForge open.");
        }
    }

    public final class FilmWorker {
        private final MovieJob job;
        private long previous=-1;
        FilmWorker(MovieJob job){this.job=job;}
        @JavascriptInterface public String config(){return active==job?job.config:"{}";}
        @JavascriptInterface public boolean cancelled(){return active!=job||job.cancelled();}
        @JavascriptInterface public void fail(String detail){
            main.post(()->rendererError(job,bounded(detail,"Could not render the video.")));
        }
        @JavascriptInterface public void progress(double fraction,String detail){
            if(cancelled()||!Double.isFinite(fraction))return;
            long now=SystemClock.elapsedRealtime();
            if(previous>=0&&now-previous<350&&fraction<.98)return;
            previous=now;
            main.post(()->{
                if(active==job&&!saving)report(job,Math.min(.98,Math.max(0,fraction)),bounded(detail,"Rendering video…"));
            });
        }
    }

    private WebViewClient client(MovieJob job){
        AppResources resources=new AppResources(this,"");
        return new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                Uri uri=request.getUrl();
                if(active!=job||!AppResources.trustedOrigin(uri)||!"GET".equals(request.getMethod()))return missing();
                String path=uri.getEncodedPath();
                if(MovieRenderPolicy.asset(path,request.isForMainFrame()))return resources.resource(uri,request.getRequestHeaders());
                String name=MovieRenderPolicy.snapshotName(path);
                if(name==null||request.isForMainFrame())return missing();
                try{
                    String range=null;
                    for(Map.Entry<String,String> entry:request.getRequestHeaders().entrySet())
                        if("Range".equalsIgnoreCase(entry.getKey()))range=entry.getValue();
                    WebViewFileTransport.Response data=WebViewFileTransport.open(new File(job.dir,name),range);
                    return AppResources.response(data.status,data.reason,AppResources.mime(path),data.body,data.length,data.contentRange);
                }catch(IOException error){return missing();}
            }
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){
                if(request.isForMainFrame())rendererError(job,"Could not load the offline video renderer.");
            }
            @Override public void onReceivedHttpError(WebView view,WebResourceRequest request,WebResourceResponse error){
                // An intercepted 404 can leave an empty page with no JavaScript
                // able to report its own startup failure.
                if(request.isForMainFrame()||"/movie-runner.js".equals(request.getUrl().getEncodedPath()))
                    rendererError(job,"The background video renderer could not load. Try exporting with LightForge open.");
            }
            @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
                rendererError(job,"Android stopped the video renderer. Close other demanding apps and try again.");
                return true;
            }
        };
    }
    private static WebResourceResponse missing(){
        return AppResources.response(404,"Not Found","text/plain",new ByteArrayInputStream(new byte[0]),0,null);
    }
    private static String bounded(String message,String fallback){
        return message==null||message.isEmpty()?fallback:message.substring(0,Math.min(360,message.length()));
    }

    private Notification notice(MovieJob job,String title,double progress,String detail,boolean terminal){
        Intent open=new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent content=PendingIntent.getActivity(this,NOTICE,open,PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder builder=new Notification.Builder(this,CHANNEL).setSmallIcon(R.drawable.ic_analysis)
            .setContentTitle(title).setContentText(detail).setStyle(new Notification.BigTextStyle().bigText(detail))
            .setContentIntent(content).setOnlyAlertOnce(true).setOngoing(!terminal).setAutoCancel(terminal)
            .setCategory(Notification.CATEGORY_PROGRESS).setVisibility(Notification.VISIBILITY_PRIVATE);
        if(!terminal){
            builder.setWhen(startedWall).setUsesChronometer(true).setShowWhen(true);
            builder.setProgress(1000,(int)(progress*1000),progress<=0);
            // PendingIntent matching ignores extras. Use job-specific data so
            // tapping a stale notification can never cancel a later movie.
            Intent cancel=new Intent(this,MovieRenderService.class).setAction(MovieRenderPolicy.CANCEL)
                .setData(Uri.fromParts("lightforge",job.id,null)).putExtra("jobId",job.id);
            PendingIntent action=PendingIntent.getService(this,NOTICE,cancel,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_ONE_SHOT);
            builder.addAction(new Notification.Action.Builder(null,"Cancel",action).build());
            if(Build.VERSION.SDK_INT>=31)builder.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        }
        return builder.build();
    }
    private void report(MovieJob job,double progress,String detail){
        long now=SystemClock.elapsedRealtime();
        policy.heartbeat(now);
        job.update(saving?"saving":"rendering",progress,detail);
        if(!saving&&now-lastNotice<1000)return;
        lastNotice=now;
        notifyJob(job,saving?"Saving your video":"Rendering your video",progress,detail,false);
    }
    private void notifyJob(MovieJob job,String title,double progress,String detail,boolean terminal){
        try{getSystemService(NotificationManager.class).notify(NOTICE,notice(job,title,progress,detail,terminal));}
        catch(RuntimeException ignored){/* Notification permission is optional. The app still observes the job. */}
    }

    private void rendererError(MovieJob job,String detail){
        if(!saving)stopJob(job,"failed",detail);
    }
    private void stopJob(MovieJob job,String stage,String detail){
        if(active!=job)return;
        // An already verified file may be in the act of being made visible.
        // Let the writer report the definitive result if cancellation lost.
        if(output!=null&&!output.cancel())return;
        if(job.cancelled())finish(job,"cancelled",CANCELLED,"",0);
        else finish(job,stage,detail,"",0);
    }
    private void interrupt(String detail){
        if(active==null)return;
        if(output!=null&&!output.cancel())detail="Android ended the export during publication. Check Downloads/LightForge.";
        finish(active,"failed",detail,"",0);
    }
    private void finish(MovieJob job,String stage,String detail,String name,long bytes){
        if(active!=job)return;
        active=null;policy=null;
        main.removeCallbacksAndMessages(null);
        if(preparation!=null){preparation.interrupt();preparation=null;}
        output=null;
        releaseRenderer();
        if(wake!=null){safely(()->{if(wake.isHeld())wake.release();});wake=null;}
        stopForeground(STOP_FOREGROUND_REMOVE);
        stopSelf();
        job.finish(stage,detail,name,bytes);
        if("done".equals(stage))notifyJob(job,"Video saved",1,"Downloads/LightForge/"+name,true);
        if("failed".equals(stage))notifyJob(job,"Video export stopped",0,detail,true);
    }
    private void safely(Runnable action){
        try{action.run();}catch(RuntimeException error){AppDiagnostics.record(this,"movie-release",error);}
    }
    private void releaseRenderer(){
        WebView view=engine;engine=null;
        if(view!=null){
            safely(()->{if(view.getParent() instanceof ViewGroup)((ViewGroup)view.getParent()).removeView(view);});
            safely(view::destroy);
        }
        if(window!=null){safely(window::dismiss);window=null;}
        if(display!=null){safely(display::release);display=null;}
        if(surface!=null){safely(surface::close);surface=null;}
    }
    @Override public void onTimeout(int startId,int fgsType){interrupt(TIMED_OUT);}
    @Override public void onDestroy(){
        interrupt("Android stopped the video export. Your saved show is intact.");
        super.onDestroy();
    }
}
