package com.cyberbasslord.lightforge;

import android.content.*;
import android.os.*;
import java.io.*;
import java.nio.file.Files;
import java.util.*;
import java.util.concurrent.*;

/** Production client and file validation. Messages stay in memory and no model is loaded. */
public final class StudioLookaheadClientTest {
    private static final String JOB="12345678-1234-1234-1234-123456789abc";
    private static final long STRIDE=220500, FIRST=2*STRIDE-66150, NEXT=FIRST+STRIDE;
    private static final String[] RECORDS=new NativeInferenceProfile().finish("completed").records();
    private static File root;
    private static void require(boolean condition,String message){if(!condition)throw new AssertionError(message);}

    static final class Host extends Context {
        final File cache,output;
        final StudioLookahead client=new StudioLookahead(this,JOB);
        final Queue<Message> inbox=new ArrayDeque<>();
        final Messenger service=new Messenger(new Handler(Looper.getMainLooper(),inbox::add));
        boolean eligible=true,canBind=true;
        int binds,unbinds;
        Host()throws Exception{this(8);}
        Host(int remaining)throws Exception{
            cache=Files.createTempDirectory(root.toPath(),"job").toFile();
            output=new File(cache,"published.bin");
            // The faster of these controls sets a 17s throughput limit and 20s timeout.
            single(0,remaining,13000);single(1,remaining-1,10000);
            require(binds==0,"no worker until two solo controls complete");
        }
        @Override public File getCacheDir(){return cache;}
        @Override public boolean bindService(Intent intent,ServiceConnection connection,int flags){
            require(intent.target==StudioLookaheadService.class&&connection==client&&flags==BIND_AUTO_CREATE,"wrong service binding");
            binds++;return canBind;
        }
        @Override public void unbindService(ServiceConnection connection){
            require(connection==client&&++unbinds==1,"unexpected unbind");
        }
        void single(int ordinal,int count,long elapsed){
            client.begin(ordinal*STRIDE-66150,count,true);
            SystemClock.now+=elapsed;
            client.primaryFinished();
        }
        void connect(){client.onServiceConnected(null,service.getBinder());}
        Message next(int what){
            Message m=inbox.remove();
            require(m.what==what&&m.replyTo!=null&&JOB.equals(m.getData().getString("job")),"unexpected IPC request");
            return m;
        }
        Message start() {
            client.begin(FIRST,6,true);
            connect();
            Message m=next(StudioLookaheadService.RUN);
            require(m.getData().getLong("start",-1)==NEXT&&m.getData().getInt("remaining",-1)==5,"advance one useful window");
            return m;
        }
        File source(Message run)throws Exception{
            return new File(new StudioLookaheadFiles(cache).directory,run.getData().getString("token")+".bin");
        }
        Message result(Message run)throws Exception{
            File file=source(run);
            try(RandomAccessFile out=new RandomAccessFile(file,"rw")){
                out.setLength(StudioLookaheadFiles.OUTPUT_BYTES);
                out.seek(out.length()-1);out.write(42);
            }
            Message ok=reply(run,StudioLookaheadService.DONE);
            ok.getData().putByteArray("digest",StudioLookaheadFiles.digest(file));
            ok.getData().putStringArray("records",RECORDS.clone());
            return ok;
        }
        void fallback()throws Exception{
            require(client.take(NEXT,5,output)==null&&!output.exists(),"invalid speculative result was published");
        }
        void stopped(){
            require(client.retired()&&unbinds==1&&inbox.isEmpty(),"binding did not retire cleanly");
            client.begin(NEXT+STRIDE,4,true);
            require(binds==1&&inbox.isEmpty(),"disabled client restarted");
        }
    }

    private static Message reply(Message request,int what){
        Message reply=Message.obtain(null,what);
        Bundle in=request.getData(),out=reply.getData();
        out.putString("token",in.getString("token"));out.putString("job",in.getString("job"));
        out.putLong("start",in.getLong("start",-1));
        return reply;
    }

    private static void roundTrip(int duration,boolean pressure)throws Exception{
        Host h=new Host();Message run=h.start();
        // A foreign or stale failure must not discard the current request.
        for(String mismatch:new String[]{"uid","token","job","start"}){
            Message failed=reply(run,StudioLookaheadService.FAILED);
            if(mismatch.equals("uid"))failed.sendingUid++;
            else if(mismatch.equals("start"))failed.getData().putLong("start",FIRST);
            else failed.getData().putString(mismatch,UUID.randomUUID().toString());
            run.replyTo.send(failed);
        }
        Message done=h.result(run);
        run.replyTo.send(done);
        SystemClock.now+=duration;h.client.primaryFinished();
        NativeInferenceProfile.Snapshot profile=h.client.take(NEXT,5,h.output);
        require(profile!=null&&Arrays.equals(profile.records(),RECORDS),"completed profile missing");
        require(!h.source(run).exists()&&Arrays.equals(StudioLookaheadFiles.digest(h.output),done.getData().getByteArray("digest")),
                "verified output was not moved intact");
        if(duration<=17000){
            require(!h.client.retired(),"fast pair failed to retain the service");
            h.eligible=!pressure;
            h.client.begin(NEXT+STRIDE,4,true);
            if(pressure){h.stopped();return;}
            Message second=h.next(StudioLookaheadService.RUN);
            require(!second.getData().getString("token").equals(run.getData().getString("token")),"token reused");
            run.replyTo.send(done);
            second.replyTo.send(reply(second,StudioLookaheadService.FAILED));
            require(h.client.take(NEXT+2*STRIDE,3,new File(h.cache,"second"))==null,"old result crossed into next window");
        }
        h.stopped();
    }

    private static void invalidResult(String cause)throws Exception{
        Host h=new Host();Message run=h.start(),done=h.result(run);
        switch(cause){
            case "changed":try(RandomAccessFile file=new RandomAccessFile(h.source(run),"rw")){file.write(1);}break;
            case "truncated":try(RandomAccessFile file=new RandomAccessFile(h.source(run),"rw")){file.setLength(4);}break;
            case "missing":Files.delete(h.source(run).toPath());break;
            case "records":done.getData().putStringArray("records",null);break;
            case "empty":done.getData().putStringArray("records",new String[]{null});break;
            case "digest":done.getData().putByteArray("digest",new byte[31]);break;
            default:throw new AssertionError(cause);
        }
        run.replyTo.send(done);
        h.fallback();h.stopped();
    }

    private static void cancel(String cause)throws Exception{
        Host h=new Host();Message run=h.start();
        if(cause.equals("timeout")){SystemClock.now+=20000;h.fallback();}
        else if(cause.equals("order"))require(h.client.take(FIRST,5,h.output)==null,"wrong window accepted");
        else if(cause.equals("budget"))require(h.client.take(NEXT,4,h.output)==null,"stale work count accepted");
        else{
            FutureTask<NativeInferenceProfile.Snapshot> take=new FutureTask<>(()->h.client.take(NEXT,5,h.output));
            Thread waiting=new Thread(take);waiting.setDaemon(true);waiting.start();
            long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(3);
            while(waiting.getState()!=Thread.State.TIMED_WAITING&&System.nanoTime()<deadline)Thread.sleep(1);
            require(waiting.getState()==Thread.State.TIMED_WAITING,"client did not wait for worker");
            h.client.close();
            require(take.get(1,TimeUnit.SECONDS)==null,"cancel did not wake pending take");
        }
        h.client.close();
        Message stop=h.next(StudioLookaheadService.CANCEL);
        require(!h.client.retired()&&stop.getData().getString("token").equals(run.getData().getString("token")),"lost cancellation owner");
        if(cause.equals("timeout"))Handler.expire();
        else run.replyTo.send(reply(run,StudioLookaheadService.FAILED));
        Handler.expire();h.fallback();h.stopped();
    }

    private static void admission()throws Exception{
        Host h=new Host(40);
        for(int i=2;i<6;i++)h.single(i,40-i,10000);
        require(h.binds==0,"helper interfered with initial scheduler controls");
        h.client.begin(6*STRIDE-66150,34,true);h.connect();
        require(h.next(StudioLookaheadService.RUN).getData().getInt("remaining",-1)==33,"long job lost remaining count");
        h.client.onServiceDisconnected(null);h.stopped();
        h=new Host();
        h.client.begin(FIRST,6,false);h.client.begin(FIRST,1,true);h.client.begin(FIRST,2881,true);
        require(h.binds==0,"nonadjacent or invalid work reached helper");
        h.eligible=false;h.client.begin(FIRST,6,true);h.eligible=true;h.client.begin(FIRST,6,true);
        require(h.binds==0,"pressure must latch serial processing");
        h=new Host();h.canBind=false;h.client.begin(FIRST,6,true);h.fallback();
        require(h.client.retired()&&h.inbox.isEmpty(),"unsuccessful bind leaked a client");
        h=new Host();h.client.begin(FIRST,6,true);SystemClock.now+=5001;h.connect();h.fallback();h.stopped();
        h=new Host();h.start();h.client.onServiceDisconnected(null);h.fallback();h.stopped();
        h=new Host();h.start();h.client.onBindingDied(null);h.fallback();h.stopped();
        h=new Host();h.client.begin(FIRST,6,true);h.client.onNullBinding(null);h.fallback();h.stopped();
        h=new Host();h.service.disconnect();h.client.begin(FIRST,6,true);h.connect();h.fallback();h.stopped();
    }

    public static void main(String[] args)throws Exception{
        root=new File(args[0]);
        admission();roundTrip(17000,false);roundTrip(17001,false);roundTrip(14000,true);
        for(String cause:new String[]{"changed","truncated","missing","records","empty","digest"})invalidResult(cause);
        for(String cause:new String[]{"timeout","order","budget","waiting"})cancel(cause);
        System.out.println("Studio client checks passed");
    }
}

// Surrounding app boundaries are covered by the task and service lifecycle suites.
final class StudioLookaheadService {
    static final int RUN=1,CANCEL=2,DONE=3,FAILED=4;
    static boolean eligible(Context context){return ((StudioLookaheadClientTest.Host)context).eligible;}
}
final class AppDiagnostics {static void log(Context context,String level,String tag,String message){}}
final class NativePassageTask {
    interface Lookahead {
        NativeInferenceProfile.Snapshot take(long start,int remaining,File destination)throws InterruptedException;
        void begin(long start,int remaining,boolean adjacent);
        void primaryFinished();
        void close();
        boolean retired();
    }
}
