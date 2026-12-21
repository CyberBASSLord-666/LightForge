package com.cyberbasslord.lightforge;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Base64;
import java.util.UUID;

/**
 * One private movie writer per service WebView on Android 10+. The renderer
 * never chooses a URI. A pending Downloads entry exists only for the verified
 * copy, so an interrupted render cannot leave a visible or playable fragment.
 */
public final class MovieRenderOutput {
    interface Listener {
        void saving();
        default void savingProgress(double fraction){}
        void saved(String filename,long bytes);
        void failed(String message);
    }

    private final Context context;
    private final Listener listener;
    private final String token=UUID.randomUUID().toString();
    private volatile String state="idle";
    private volatile MovieFile file;

    MovieRenderOutput(Context context,Listener listener){
        this.context=context.getApplicationContext();
        this.listener=listener;
    }

    // WebView serializes the JavaScript calls. Service cancellation races
    // those calls and the copy thread. Never hold a lock across provider I/O.
    private synchronized boolean transition(String from,String to){
        if(!from.equals(state))return false;
        state=to;
        return true;
    }

    /** False once publication has won the race. The listener owns its result. */
    boolean cancel(){
        synchronized(this){
            if("committing".equals(state)||"done".equals(state))return false;
            if("cancelled".equals(state)||state.startsWith("!"))return true;
            state="cancelled";
        }
        MovieFile current=file;
        if(current!=null)current.close();
        return true;
    }

    private boolean fail(String message){
        synchronized(this){
            if("cancelled".equals(state)||"done".equals(state)||state.startsWith("!"))return false;
            state="!"+message;
        }
        if(file!=null)file.close();
        listener.failed(message);
        return false;
    }

    @JavascriptInterface public String begin(String name,long estimate){
        if(!transition("idle","opening"))return "!This video export has already started or ended.";
        try{
            file=MovieFile.forDownloads(context.getCacheDir(),name,estimate);
            if(transition("opening","writing"))return token;
            file.close();
            return "!Export cancelled.";
        }catch(IOException|RuntimeException error){
            String message="Check free storage for the video and its temporary copy.";
            fail(message);
            return "!"+message;
        }
    }

    @JavascriptInterface public boolean append(String id,String encoded){
        if(!token.equals(id)||!"writing".equals(state))return false;
        try{
            if(encoded==null||encoded.length()>MovieFile.SERVICE_CHUNK/3*4)
                return fail("Invalid video data.");
            file.append(Base64.getDecoder().decode(encoded));
            return true;
        }catch(IOException|RuntimeException error){
            return fail("Could not write the video. Check free storage and try again.");
        }
    }

    @JavascriptInterface public boolean patch(String id,String encoded){
        if(!token.equals(id)||!"writing".equals(state))return false;
        try{
            if(encoded==null||encoded.length()>344)return fail("Invalid video index.");
            file.patch(Base64.getDecoder().decode(encoded));
            return true;
        }catch(IOException|RuntimeException error){
            return fail("Could not write the video index.");
        }
    }

    @JavascriptInterface public boolean save(String id,long bytes){
        if(!token.equals(id)||!"writing".equals(state))return false;
        try{
            file.seal(bytes);
            if(!transition("writing","saving"))return false;
            listener.saving();
            new Thread(()->publish(bytes),"LightForge movie writer").start();
            return true;
        }catch(IOException|RuntimeException error){
            return fail("Could not finalize the video.");
        }
    }

    @JavascriptInterface public String status(String id){
        if(!token.equals(id))return "cancelled";
        String result=state;
        return "committing".equals(result)?"saving":result;
    }

    @JavascriptInterface public void abort(String id){
        if(token.equals(id))cancel();
    }

    private void publish(long bytes){
        if(!"saving".equals(state))return;
        try{
            String name=writeDownload(context.getContentResolver());
            if(name!=null&&transition("committing","done"))listener.saved(name,bytes);
        }catch(IOException|RuntimeException error){
            fail("Could not save and verify the video in Downloads/LightForge. Check free storage and try again.");
        }
    }

    private String writeDownload(ContentResolver resolver)throws IOException{
        ContentValues values=new ContentValues();
        values.put(MediaStore.MediaColumns.DISPLAY_NAME,file.name);
        values.put(MediaStore.MediaColumns.MIME_TYPE,file.mime);
        values.put(MediaStore.MediaColumns.RELATIVE_PATH,Environment.DIRECTORY_DOWNLOADS+"/LightForge");
        values.put(MediaStore.MediaColumns.IS_PENDING,1);
        Uri collection=MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
        Uri uri=resolver.insert(collection,values);
        if(uri==null)throw new IOException("Could not create the download.");
        boolean committed=false;
        try{
            file.copyAndCheck(new MovieFile.Destination(){
                public OutputStream create()throws IOException{return resolver.openOutputStream(uri,"wt");}
                public InputStream reopen()throws IOException{return resolver.openInputStream(uri);}
            },listener::savingProgress);
            if(!transition("saving","committing"))return null;
            ContentValues ready=new ContentValues();
            ready.put(MediaStore.MediaColumns.IS_PENDING,0);
            if(resolver.update(uri,ready,null,null)!=1)throw new IOException("Could not publish video.");
            committed=true;
        }finally{
            file.close();
            // Delete only this job's newly inserted pending row. Android also
            // expires stale pending entries if the process dies during copy.
            if(!committed)try{resolver.delete(uri,null,null);}catch(RuntimeException ignored){}
        }
        // MediaStore may have added a suffix to avoid replacing an older film.
        try(Cursor cursor=resolver.query(uri,new String[]{MediaStore.MediaColumns.DISPLAY_NAME},null,null,null)){
            if(cursor!=null&&cursor.moveToFirst()){
                String actual=cursor.getString(0);
                if(actual!=null&&!actual.trim().isEmpty())return actual;
            }
        }catch(RuntimeException ignored){} // The verified movie is already public.
        return file.name;
    }
}
