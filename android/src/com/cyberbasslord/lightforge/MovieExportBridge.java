package com.cyberbasslord.lightforge;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicInteger;

/** Per-WebView handoff for locally encoded movies and calibration packages.
 * Names and sizes are bounded, only the platform picker chooses a URI, and no
 * URI, private path or long-lived storage permission is given to JavaScript. */
public final class MovieExportBridge {
    private static final AtomicInteger requests=new AtomicInteger();
    private final Activity activity;
    private final WebView owner;
    private MovieFile file;
    private String token,status;
    private boolean destroyed;
    private int request=-1;

    MovieExportBridge(Activity activity,WebView owner){
        this.activity=activity;this.owner=owner;
    }
    boolean owns(WebView view){return owner==view;}
    private void keepAwake(){
        activity.runOnUiThread(()->{
            synchronized(MovieExportBridge.this){owner.setKeepScreenOn(!destroyed&&file!=null);}
        });
    }
    private boolean current(String id){
        return !destroyed&&id!=null&&id.equals(token)&&file!=null;
    }
    private void release(String message){
        if(file!=null){file.close();file=null;}
        status=message;
        request=-1;
        keepAwake();
    }
    synchronized void dispose(){
        destroyed=true;
        release("cancelled");
    }
    @JavascriptInterface public synchronized String begin(String name,long estimate){
        if(destroyed||file!=null)return "!Finish the current export first.";
        try {
            file=new MovieFile(activity.getCacheDir(),name,estimate);
            token=UUID.randomUUID().toString();
            status="writing";
            keepAwake();
            return token;
        } catch(Exception error){
            release("cancelled");
            return "!Check available storage for the export and its temporary copy.";
        }
    }
    @JavascriptInterface public synchronized boolean append(String id,String encoded){
        if(!current(id)||!"writing".equals(status))return false;
        try {
            if(encoded==null||encoded.length()>65536)throw new IOException("Invalid chunk.");
            file.append(Base64.decode(encoded,Base64.NO_WRAP));
            return true;
        } catch(Exception error){release("cancelled");return false;}
    }
    @JavascriptInterface public synchronized boolean patch(String id,String encoded){
        if(!current(id)||!"writing".equals(status))return false;
        try{
            if(encoded==null||encoded.length()>344)throw new IOException("Invalid index.");
            file.patch(Base64.decode(encoded,Base64.NO_WRAP));
            return true;
        } catch(Exception error){release("cancelled");return false;}
    }
    @JavascriptInterface public synchronized boolean save(String id,long bytes){
        if(!current(id)||!"writing".equals(status))return false;
        try{
            file.seal(bytes);
            status="picker";
            activity.runOnUiThread(()->choose(id));
            return true;
        } catch(Exception error){release("cancelled");return false;}
    }
    private synchronized void choose(String id){
        if(!current(id)||!"picker".equals(status))return;
        request=1000+(requests.getAndIncrement()&0x7fff);
        try{
            Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(file.mime)
                .putExtra(Intent.EXTRA_TITLE,file.name)
                .putExtra(Intent.EXTRA_LOCAL_ONLY,true);
            activity.startActivityForResult(intent,request);
        }catch(RuntimeException failure){release("!Could not open the system save dialog.");}
    }
    synchronized boolean onResult(int code,int result,Intent intent){
        if(request<0||request!=code||file==null||!"picker".equals(status))return false;
        request=-1;
        Uri uri=intent==null?null:intent.getData();
        if(result!=Activity.RESULT_OK||uri==null){release("cancelled");return true;}
        if(!ContentResolver.SCHEME_CONTENT.equals(uri.getScheme())){
            release("!Choose a local folder such as Downloads.");return true;
        }
        String id=token;
        MovieFile copy=file;
        status="saving";
        new Thread(()->publish(id,copy,uri),"LightForge local file writer").start();
        return true;
    }
    private void publish(String id,MovieFile copy,Uri uri){
        String outcome="done";
        try{
            ContentResolver resolver=activity.getApplicationContext().getContentResolver();
            copy.copyAndCheck(new MovieFile.Destination(){
                public OutputStream create()throws IOException{return resolver.openOutputStream(uri,"wt");}
                public InputStream reopen()throws IOException{return resolver.openInputStream(uri);}
            });
        }catch(Exception error){
            outcome="!Could not verify the saved file. A partial copy may remain. Retry in Downloads.";
        }finally{
            synchronized(this){if(current(id))release(outcome);}
        }
    }
    @JavascriptInterface public synchronized String status(String id){
        return !destroyed&&id!=null&&id.equals(token)?status:"cancelled";
    }
    @JavascriptInterface public synchronized void abort(String id){
        if(current(id))release("cancelled");
    }
}
