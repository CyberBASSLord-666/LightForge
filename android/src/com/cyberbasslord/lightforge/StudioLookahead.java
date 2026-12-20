package com.cyberbasslord.lightforge;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import android.os.SystemClock;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.MessageDigest;
import java.util.UUID;

/**
 * One speculative result per service generation. The main task still publishes
 * in source order and owns every WebView URL. No audio or file path crosses IPC.
 */
final class StudioLookahead implements NativePassageTask.Lookahead, ServiceConnection {
    private final Context context;
    private final String job;
    private final StudioPairPolicy policy=new StudioPairPolicy();
    private final Handler handler=new Handler(Looper.getMainLooper(),this::receive);
    private final Messenger replies=new Messenger(handler);
    private Messenger helper;
    private boolean bound,closed,sent;
    private long started;
    private int budget;
    private Pending pending;

    private static final class Pending {
        final String token=UUID.randomUUID().toString();
        final long start;
        final int remaining;
        byte[] digest;
        String[] records;
        Pending(long start,int remaining){this.start=start;this.remaining=remaining;}
    }

    StudioLookahead(Context context,String job){
        this.context=context.getApplicationContext();
        this.job=job;
    }

    @Override public void begin(long start,int remaining,boolean adjacent){
        // Device and filesystem checks run on the passage executor. Do not
        // block the main thread while waiting for the service to bind.
        started=SystemClock.elapsedRealtime();
        budget=remaining;
        if(!policy.allow(remaining,adjacent))return;
        try{
            synchronized(this){if(closed||pending!=null)return;}
            if(!StudioLookaheadService.eligible(context)){close();return;}
            synchronized(this){
                if(closed)return;
                pending=new Pending(start+220500L,remaining-1);
                if(helper!=null)dispatch();
                else{
                    bound=true;
                    if(!context.bindService(new Intent(context,StudioLookaheadService.class),this,Context.BIND_AUTO_CREATE))
                        retire();
                }
            }
        }catch(RuntimeException|LinkageError unavailable){close();}
    }
    @Override public synchronized void primaryFinished(){
        if(!closed&&pending==null)policy.single(budget,SystemClock.elapsedRealtime()-started);
    }

    private Message request(int what){
        Message message=Message.obtain(null,what);
        Bundle data=new Bundle();
        data.putString("job",job);
        data.putString("token",pending.token);
        data.putLong("start",pending.start);
        data.putInt("remaining",pending.remaining);
        message.setData(data);
        message.replyTo=replies;
        return message;
    }
    private void dispatch(){
        try{
            if(closed||pending==null||SystemClock.elapsedRealtime()-started>5000){retire();return;}
            helper.send(request(StudioLookaheadService.RUN));
            sent=true;
        }catch(RemoteException|RuntimeException e){retire();}
    }
    @Override public synchronized void onServiceConnected(ComponentName name,IBinder service){
        if(!bound||closed)return;
        helper=new Messenger(service);
        dispatch();
    }
    @Override public synchronized void onServiceDisconnected(ComponentName name){retire();}
    @Override public synchronized void onBindingDied(ComponentName name){retire();}
    @Override public synchronized void onNullBinding(ComponentName name){retire();}

    private synchronized boolean receive(Message message){
        if(!sent||pending==null||message.sendingUid!=android.os.Process.myUid())return true;
        Bundle data=message.getData();
        if(!job.equals(data.getString("job"))||!pending.token.equals(data.getString("token"))||
                pending.start!=data.getLong("start",Long.MIN_VALUE))return true;
        sent=false;
        if(closed||message.what!=StudioLookaheadService.DONE){retire();return true;}
        pending.digest=data.getByteArray("digest");
        pending.records=data.getStringArray("records");
        if(pending.digest==null||pending.digest.length!=32||pending.records==null||
                pending.records.length<1||pending.records.length>NativeInferenceProfile.MAX_RECORDS){
            retire();
            return true;
        }
        for(String record:pending.records)if(record==null||record.isEmpty()){retire();return true;}
        notifyAll();
        return true;
    }

    @Override public NativeInferenceProfile.Snapshot take(long start,int remaining,File destination) throws InterruptedException {
        Pending item;
        synchronized(this){
            item=pending;
            if(closed||item==null)return null;
            if(item.start!=start||item.remaining!=remaining){close();return null;}
            while(!closed&&item.records==null){
                long left=policy.timeoutMs()-(SystemClock.elapsedRealtime()-started);
                if(left<=0||(!sent&&helper==null)){close();return null;}
                wait(left);
            }
            if(closed)return null;
        }
        try{
            // The coordinator may be cancelled at any time during this read.
            // Never trust a path or a hash supplied by the page.
            File source=new File(context.getCacheDir(),"native-lookahead/"+item.token+".bin");
            if(!MessageDigest.isEqual(item.digest,StudioLookaheadFiles.digest(source))){close();return null;}
            NativeInferenceProfile.Snapshot profile=new NativeInferenceProfile.Snapshot(item.records);
            synchronized(this){
                if(closed||pending!=item)return null;
                Files.move(source.toPath(),destination.toPath(),StandardCopyOption.ATOMIC_MOVE);
                pending=null;
                long time=SystemClock.elapsedRealtime()-started;
                boolean keep=policy.pair(time);
                AppDiagnostics.log(context,"INFO","studio-pair","twoPassagesMs="+time+"; continuing="+keep);
                if(!keep||remaining==1)close();
            }
            return profile;
        }catch(Exception unavailable){close();return null;}
    }
    // The helper replies only after the active Run has retired. Keep its
    // binding through cancellation, even when the renderer is being replaced.
    @Override public synchronized void close(){
        if(closed)return;
        closed=true;
        notifyAll();
        if(sent){
            try{
                helper.send(request(StudioLookaheadService.CANCEL));
                handler.postDelayed(this::expire,30000);
                return;
            }catch(RemoteException|RuntimeException ignored){/* Disconnected. */}
        }
        retire();
    }
    private synchronized void expire(){if(sent)retire();}
    private void retire(){
        closed=true;
        sent=false;
        pending=null;
        helper=null;
        if(bound){
            bound=false;
            try{context.unbindService(this);}catch(RuntimeException ignored){/* Already disconnected. */}
        }
        notifyAll();
    }
    @Override public synchronized boolean retired(){return !bound;}
}
