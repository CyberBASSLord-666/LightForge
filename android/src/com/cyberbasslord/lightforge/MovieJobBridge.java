package com.cyberbasslord.lightforge;

import android.app.Activity;
import android.os.Build;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import org.json.JSONObject;
import java.io.*;
import java.util.Base64;
import java.util.UUID;
import java.util.function.BooleanSupplier;

/** A WebView can request and observe a render but never owns the running job. */
public final class MovieJobBridge {
    private final Activity activity;
    private final WebView owner;
    private final BooleanSupplier current,foreground;
    private boolean retired;
    private String token;
    private File wrap;
    private int expected;

    MovieJobBridge(Activity activity,WebView owner,BooleanSupplier current,BooleanSupplier foreground){
        this.activity=activity;
        this.owner=owner;
        this.current=current;
        this.foreground=foreground;
    }
    boolean owns(WebView view){return owner==view;}
    synchronized void dispose(){retired=true;clearWrap();}
    private void clearWrap(){
        if(wrap!=null)wrap.delete();
        wrap=null;
        token=null;
    }
    @JavascriptInterface public synchronized boolean enabled(){
        return Build.VERSION.SDK_INT>=29&&!retired&&current.getAsBoolean();
    }
    @JavascriptInterface public synchronized String beginWrap(int bytes){
        if(!enabled()||!foreground.getAsBoolean())return "!Open LightForge to prepare your wrap.";
        if(bytes<1||bytes>16*1024*1024)return "!Choose a wrap up to 16 MB.";
        clearWrap();
        try{
            token=UUID.randomUUID().toString();
            wrap=MovieJob.newWrap(activity.getFilesDir(),token);
            expected=bytes;
            return token;
        }catch(Exception error){
            clearWrap();
            return "!Could not prepare your wrap. Check available storage.";
        }
    }
    @JavascriptInterface public synchronized boolean appendWrap(String id,String encoded){
        if(!enabled()||token==null||!token.equals(id))return false;
        try{
            if(encoded==null||encoded.isEmpty()||encoded.length()>256*1024)throw new IOException();
            byte[] bytes=Base64.getDecoder().decode(encoded);
            if(wrap.length()+bytes.length>expected)throw new IOException();
            try(OutputStream out=new FileOutputStream(wrap,true)){out.write(bytes);}
            return true;
        }catch(Exception error){
            clearWrap();
            return false;
        }
    }
    @JavascriptInterface public synchronized void abandonWrap(String id){
        if(token!=null&&token.equals(id))clearWrap();
    }
    @JavascriptInterface public synchronized String status(){
        if(!enabled())return "{}";
        try{return MovieJob.status(activity.getFilesDir());}
        catch(IOException error){return "{}";}
    }
    @JavascriptInterface public synchronized void cancel(String id){
        if(!enabled())return;
        MovieJob job=MovieJob.current(id);
        if(job!=null)job.cancel();
    }

    @JavascriptInterface public synchronized String start(String projectId,String frameSHA256,String optionsJSON){
        if(!enabled()||!foreground.getAsBoolean())return "!Return to LightForge to start your video.";
        if(frameSHA256==null||!frameSHA256.matches("[a-f0-9]{64}")||optionsJSON==null||optionsJSON.length()>1024)
            return "!Save the show and check your video settings.";
        JSONObject config;
        try{
            config=new JSONObject(optionsJSON);
            if(!(config.opt("height") instanceof Number)||!(config.opt("fps") instanceof Number))
                return "!Choose a supported video format.";
            double height=config.getDouble("height"),fps=config.getDouble("fps");
            if((height!=1080&&height!=2160)||(fps!=30&&fps!=60)||!config.getString("profile").matches("efficient|master"))
                return "!Choose a supported video format.";
            // Retain fractional seconds until the renderer resolves the clip
            // against the verified soundtrack and its exact sample count.
            if((config.has("clipSeconds")&&!(config.opt("clipSeconds") instanceof Number))||
               (config.has("startSeconds")&&!(config.opt("startSeconds") instanceof Number)))
                return "!Check your clip length and start time.";
            double clip=config.optDouble("clipSeconds",0),start=config.optDouble("startSeconds",0);
            if((clip!=0&&clip!=10&&clip!=30)||!Double.isFinite(start)||start<0||start>14400)
                return "!Check your clip length and start time.";
            if(config.has("endSeconds")){
                Object endpoint=config.opt("endSeconds");
                if(clip!=0||!config.has("startSeconds")||!(endpoint instanceof Number))
                    return "!Check your rehearsal loop times.";
                double end=((Number)endpoint).doubleValue();
                // Match the editor tolerance for an exact 100 ms loop, e.g. 0.2 to 0.3.
                if(!Double.isFinite(end)||end>14401||end-start<.1-1e-9)
                    return "!Choose a rehearsal loop at least 0.1 seconds long within the track.";
            }
            if(config.has("wrapId")&&(token==null||!token.equals(config.getString("wrapId"))||wrap.length()!=expected))
                return "!The wrap did not finish loading. Try applying it again.";
            config.put("projectId",projectId).put("frameSHA256",frameSHA256);
        }catch(Exception invalid){return "!Check your video settings.";}

        MovieJob job;
        try{
            File files=activity.getFilesDir();
            synchronized(AnalysisJobStore.class){
                if(!enabled()||!foreground.getAsBoolean())return "!Return to LightForge to start your video.";
                if(MovieJob.busy())return "!Finish or cancel the current video first.";
                if(AnalysisJobStore.active(AnalysisJobStore.status(files)))return "!Finish or cancel audio analysis first.";
                job=MovieJob.create(files,projectId,config,config.has("wrapId")?wrap:null);
            }
            clearWrap();
        }catch(Exception failure){return "!Could not prepare the video. Save the project and check available storage.";}
        try{
            if(!enabled()||!foreground.getAsBoolean())throw new IllegalStateException();
            MovieRenderService.start(activity.getApplicationContext(),job.id);
        }catch(RuntimeException failure){
            String message="Could not start background rendering. Return to LightForge and try again.";
            job.finish("failed",message,"",0);
            return "!"+message;
        }
        if(Build.VERSION.SDK_INT>=33)activity.runOnUiThread(()->{
            try{
                if(enabled()&&foreground.getAsBoolean()&&activity.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                        !=android.content.pm.PackageManager.PERMISSION_GRANTED)
                    activity.requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},2201);
            }catch(RuntimeException unavailable){/* In-app progress still works without notification permission. */}
        });
        return job.id;
    }
}
