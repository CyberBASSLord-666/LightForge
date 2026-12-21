package com.cyberbasslord.lightforge;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.MediaStore;
import java.io.*;
import java.util.Base64;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;

public final class MovieRenderOutputTest extends Context implements ContentResolver, MovieRenderOutput.Listener {
    static final int SIZE=192*1024;
    static final String NAME="LightForge-Song.webm", ACTUAL="LightForge-Song (1).webm";
    static File cache;
    final Uri row=new Uri();
    final ByteArrayOutputStream bytes=new ByteArrayOutputStream();
    final MovieRenderOutput bridge=new MovieRenderOutput(this,this);
    final CountDownLatch finished=new CountDownLatch(1),deleted=new CountDownLatch(1);
    final String scenario;
    boolean saving,published,checked;
    double progress;
    String name,failure,id;
    long length;

    MovieRenderOutputTest(String scenario){this.scenario=scenario;}
    static void require(boolean value){if(!value)throw new AssertionError();}
    static String encoded(byte[] bytes){return Base64.getEncoder().encodeToString(bytes);}

    public File getCacheDir(){return cache;}
    public ContentResolver getContentResolver(){return this;}
    public void saving(){require(!saving);saving=true;}
    public void savingProgress(double fraction){
        require(saving&&!published&&fraction>progress&&fraction<1);
        progress=fraction;
    }
    public void saved(String actual,long size){name=actual;length=size;finished.countDown();}
    public void failed(String message){failure=message;finished.countDown();}

    public Uri insert(Uri collection,ContentValues values){
        require(saving&&collection==MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY));
        require("Download/LightForge".equals(values.get("path"))&&NAME.equals(values.get("name")));
        require("video/webm".equals(values.get("mime"))&&Integer.valueOf(1).equals(values.get("pending")));
        return row;
    }
    public OutputStream openOutputStream(Uri uri,String mode){
        require(uri==row&&"wt".equals(mode));
        return bytes;
    }
    public InputStream openInputStream(Uri uri){
        require(uri==row&&!published&&bytes.size()==SIZE&&progress==.5);
        byte[] result=bytes.toByteArray();
        require(result[0]==26&&result[3]==(byte)163&&result[SIZE-1]==42);
        if("corrupt".equals(scenario))result[SIZE-1]^=1;
        if("cancel".equals(scenario))require(bridge.cancel());
        checked=true;
        return new ByteArrayInputStream(result);
    }
    public int update(Uri uri,ContentValues values,String selection,String[] args){
        require(uri==row&&checked&&Integer.valueOf(0).equals(values.get("pending")));
        require(!published&&"saving".equals(bridge.status(id)));
        if("update-error".equals(scenario))return 0;
        // Cancellation cannot undo a commit in flight.
        require(!bridge.cancel());
        published=true;
        return 1;
    }
    public int delete(Uri uri,String selection,String[] args){
        require(uri==row&&!published);
        deleted.countDown();
        return 1;
    }
    public Cursor query(Uri uri,String[] columns,String selection,String[] args,String order){
        require(uri==row&&published);
        return new Cursor(){
            public boolean moveToFirst(){return true;}
            public String getString(int index){return ACTUAL;}
            public void close(){}
        };
    }

    void render()throws Exception{
        id=bridge.begin(NAME,SIZE);
        require(!id.startsWith("!")&&bridge.begin(NAME,SIZE).startsWith("!"));
        require(!bridge.append("stale","AA=="));
        bridge.abort("stale");
        require("writing".equals(bridge.status(id)));
        byte[] data=new byte[SIZE];
        data[SIZE-1]=42;
        require(bridge.append(id,encoded(data)));
        byte[] header=new byte[80];
        header[0]=26;header[1]=69;header[2]=(byte)223;header[3]=(byte)163;
        require(bridge.patch(id,encoded(header)));
        require(bridge.save(id,SIZE));
        require(!bridge.save(id,SIZE));
        if("cancel".equals(scenario)){
            require(deleted.await(5,TimeUnit.SECONDS)&&"cancelled".equals(bridge.status(id)));
            require(!published&&name==null&&failure==null);
            return;
        }
        require(finished.await(5,TimeUnit.SECONDS));
        if("ok".equals(scenario)){
            require("done".equals(bridge.status(id))&&ACTUAL.equals(name)&&length==SIZE&&failure==null);
            bridge.abort(id);
            require(!bridge.cancel()&&published&&deleted.getCount()==1);
        }else{
            require(!published&&failure!=null&&name==null&&deleted.getCount()==0);
            require(bridge.status(id).equals("!"+failure));
        }
    }

    public static void main(String[] args)throws Exception{
        cache=new File(args[0]);
        for(String scenario:new String[]{"ok","corrupt","update-error","cancel"})
            new MovieRenderOutputTest(scenario).render();
        MovieRenderOutputTest invalid=new MovieRenderOutputTest("invalid");
        require(invalid.bridge.begin(MovieFile.CALIBRATION,SIZE).startsWith("!"));
        MovieRenderOutputTest oversized=new MovieRenderOutputTest("oversized");
        String token=oversized.bridge.begin(NAME,SIZE);
        require(!oversized.bridge.append(token,encoded(new byte[SIZE+1]))&&oversized.failure!=null);
        MovieRenderOutputTest early=new MovieRenderOutputTest("early");
        require(early.bridge.cancel()&&early.bridge.begin(NAME,SIZE).startsWith("!"));
        cache=new File(args[0]){
            public long getUsableSpace(){return 2L*SIZE+16L*1024*1024-1;}
        };
        require(new MovieRenderOutputTest("low-space").bridge.begin(NAME,SIZE).startsWith("!"));
        require(cache.list().length==0);
    }
}
