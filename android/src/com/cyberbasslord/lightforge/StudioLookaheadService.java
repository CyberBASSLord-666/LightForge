package com.cyberbasslord.lightforge;

import android.app.ActivityManager;
import android.app.Service;
import android.content.Context;
import android.content.ContextWrapper;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.Process;
import android.os.RemoteException;
import android.os.SystemClock;
import org.json.JSONObject;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Bound, private second process. Its only input is an already scheduled Studio window. */
public final class StudioLookaheadService extends Service {
    static final int RUN=1,CANCEL=2,DONE=3,FAILED=4;
    private static final long GIB=1L<<30;
    private Binding binding;

    // Called on the primary worker before binding and on the helper at admission.
    static boolean eligible(Context context){
        try{
            if(Build.VERSION.SDK_INT<29||NativeGame.deviceThreads(context)!=8)return false;
            ActivityManager manager=context.getSystemService(ActivityManager.class);
            ActivityManager.MemoryInfo memory=new ActivityManager.MemoryInfo();
            manager.getMemoryInfo(memory);
            return !memory.lowMemory&&memory.totalMem>=7*GIB&&memory.threshold>0&&memory.availMem<=memory.totalMem
                &&memory.availMem-memory.threshold>=3*GIB&&StudioLookaheadFiles.policyFree(context.getCacheDir());
        }catch(RuntimeException|LinkageError unavailable){return false;}
    }

    @Override public IBinder onBind(Intent intent){
        if(Build.VERSION.SDK_INT<29||!LightForgeApplication.studioProcess(getPackageName()))return null;
        if(binding!=null)binding.close();
        binding=new Binding();
        return binding.inbox.getBinder();
    }
    @Override public boolean onUnbind(Intent intent){detach();return false;}
    @Override public void onDestroy(){detach();super.onDestroy();}
    private void detach(){if(binding!=null){binding.close();binding=null;}}
    @Override public void onLowMemory(){super.onLowMemory();if(binding!=null)binding.stop();}
    @Override public void onTrimMemory(int level){
        super.onTrimMemory(level);
        if(binding!=null&&level>=TRIM_MEMORY_RUNNING_LOW&&level!=TRIM_MEMORY_UI_HIDDEN)binding.stop();
    }

    // A retiring binding and its replacement may coexist. Serialize all disk
    // operations, crash markers and model allocation across service instances.
    private static final class Worker {
        static final ExecutorService queue=Executors.newSingleThreadExecutor();
    }

    private static final class Request {
        final String job,token;
        final long start;
        final int remaining;
        final Messenger receiver;
        volatile boolean cancelled;
        Request(Message message){
            Bundle data=message.getData();
            job=data.getString("job");token=data.getString("token");start=data.getLong("start",-1);
            remaining=data.getInt("remaining",0);receiver=message.replyTo;
        }
        boolean valid(){
            return StudioLookaheadFiles.validId(job)&&StudioLookaheadFiles.validId(token)
                &&start>=220500L-66150&&start<=44100L*14400&&(start+66150)%220500==0
                &&remaining>=1&&remaining<=2879;
        }
        boolean reply(byte[] digest,String[] records){
            try{
                Message message=Message.obtain(null,digest==null?FAILED:DONE);
                Bundle data=new Bundle();
                data.putString("job",job);data.putString("token",token);data.putLong("start",start);
                if(digest!=null){data.putByteArray("digest",digest);data.putStringArray("records",records);}
                message.setData(data);
                receiver.send(message);
                return true;
            }catch(RemoteException|RuntimeException lost){return false;}
        }
    }

    private final class Binding implements IBinder.DeathRecipient {
        final Messenger inbox=new Messenger(new Handler(Looper.getMainLooper(),this::receive));
        private IBinder owner;
        private String job;
        private Request active;
        private boolean closed;
        private volatile NativeDeux engine;
        // Only touched on Worker.queue.
        private StudioLookaheadFiles files;
        private File lastOutput;
        private long nextCheck;

        private synchronized boolean receive(Message message){
            if(message.sendingUid!=Process.myUid())return true;
            Request request=new Request(message);
            if(message.what==CANCEL){
                if(active!=null&&active.token.equals(request.token)&&active.job.equals(request.job))stop();
                return true;
            }
            if(message.what!=RUN||request.receiver==null)return true;
            IBinder binder=request.receiver.getBinder();
            if(closed||active!=null||!request.valid()||(owner!=null&&(!owner.equals(binder)||!job.equals(request.job)))){
                request.reply(null,null);return true;
            }
            if(owner==null){
                try{binder.linkToDeath(this,0);}catch(RemoteException dead){close();return true;}
                owner=binder;job=request.job;
            }
            active=request;
            Worker.queue.execute(()->run(request));
            return true;
        }

        @Override public void binderDied(){close();}
        synchronized void stop(){
            if(active!=null)active.cancelled=true;
            NativeDeux current=engine;
            if(current!=null)current.cancel();
        }
        synchronized void close(){
            if(closed)return;
            closed=true;stop();
            if(owner!=null)try{owner.unlinkToDeath(this,0);}catch(java.util.NoSuchElementException ignored){}
            Worker.queue.execute(this::retire);
        }
        private void retire(){
            NativeDeux current=engine;engine=null;
            if(current!=null)current.close();
            if(files!=null){
                try{files.cleanup();}catch(IOException|SecurityException ignored){/* Recover on next bind. */}
                files=null;lastOutput=null;
            }
        }

        private File source(Request request)throws Exception {
            if(request.cancelled)throw new IOException("Worker cancelled.");
            JSONObject status=AnalysisJobStore.matching(getFilesDir(),request.job,true);
            if(!"precision".equals(status.optString("analysisQuality"))||status.has("analysisEffectiveExecution")
                    ||!(request.start+66150<status.optDouble("durationSeconds",0)*44100))
                throw new IOException("Studio request changed.");
            File project=AnalysisJobStore.project(getFilesDir(),status.getString("projectId"));
            File audio=new File(project,"audio.wav");
            if(!audio.isFile()||!audio.equals(audio.getCanonicalFile()))throw new IOException("Studio input unavailable.");
            return audio;
        }

        private boolean cancelled(Request request){
            if(request.cancelled)return true;
            long now=SystemClock.elapsedRealtime();
            if(now<nextCheck)return false;
            nextCheck=now+1000;
            try{
                // The running pair already holds its buffers. Preserve the
                // normal two GiB reserve, battery and thermal guards in flight.
                source(request);
                if(NativeGame.deviceThreads(StudioLookaheadService.this)==8&&StudioLookaheadFiles.policyFree(getCacheDir()))return false;
            }catch(Exception|LinkageError unavailable){/* Stop at the current native boundary. */}
            request.cancelled=true;
            return true;
        }

        private void prepare(NativeInferenceProfile profile)throws Exception {
            if(engine!=null){files.verifyLinks();return;}
            NativeInferenceProfile.Timing started=NativeInferenceProfile.started();
            try{
                try(InputStream manifest=getAssets().open("analysis/models/deux/manifest.json")){
                    files.linkModels(getCacheDir(),manifest);
                }
                Context context=new ContextWrapper(getApplicationContext()){
                    @Override public Context getApplicationContext(){return this;}
                    @Override public File getCacheDir(){return files.engineCache;}
                };
                engine=new NativeDeux(context);
            }finally{profile.addEngineInit(NativeInferenceProfile.elapsed(started));}
        }

        private void run(Request request){
            byte[] digest=null;
            String[] records=null;
            try{
                NativeInferenceProfile profile=new NativeInferenceProfile();
                profile.captureStartMemory();
                if(files==null){files=new StudioLookaheadFiles(getCacheDir());files.cleanup();}
                if(lastOutput!=null)Files.deleteIfExists(lastOutput.toPath());
                File audio=source(request);
                if(!eligible(StudioLookaheadService.this))throw new IOException("No capacity for parallel Studio.");
                lastOutput=files.output(request.token);
                // Any unretired lease blocks this optional process until an
                // app/runtime update. Never touch the primary process's lease.
                String version=getPackageManager().getPackageInfo(getPackageName(),0).versionCode+"-"+NativeDeux.RUNTIME_VERSION;
                NativeRuntimeGuard guard=new NativeRuntimeGuard(new File(getFilesDir(),"diagnostics-studio"),version);
                if(guard.state()!=null)throw new IOException("Worker retirement unconfirmed.");
                String lease=guard.begin(Process.myPid(),System.currentTimeMillis());
                try{
                    prepare(profile);
                    nextCheck=0;
                    if(cancelled(request))throw new IOException("Studio worker stopped.");
                    // Only the primary owns the verified song budget. The
                    // helper owns exactly this window, with no assurance of
                    // future work to pay for another scheduler qualification.
                    engine.predict(audio,request.start,lastOutput,null,()->cancelled(request),null,profile);
                }finally{guard.end(lease);}
                files.verifyLinks();
                records=profile.finish("completed").records();
                byte[] hash=StudioLookaheadFiles.digest(lastOutput);
                nextCheck=0;
                if(!cancelled(request))digest=hash;
            }catch(Exception|LinkageError|OutOfMemoryError failure){
                AppDiagnostics.log(StudioLookaheadService.this,"WARN","studio-helper","Worker stopped before result delivery");
            }
            synchronized(this){
                if(!closed&&!request.cancelled&&digest!=null&&request.reply(digest,records)){
                    active=null;return;
                }
            }
            // A failed/cancelled run cannot donate an engine to a later call.
            // Retire it before the primary process receives the failure reply.
            retire();
            synchronized(this){
                if(!closed)request.reply(null,null);
                active=null;
            }
        }
    }
}
