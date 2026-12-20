package com.cyberbasslord.lightforge;

import android.content.Context;
import android.os.*;
import org.json.JSONObject;
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;

/** Real bound-worker state machine and lease, controllable JNI and IPC boundaries. */
public final class StudioLookaheadServiceTest {
    static final String JOB=UUID.randomUUID().toString();
    static File audio,cache,marker;
    private static final long START=3*220500L-66150;
    private static final BlockingQueue<Message> results=new LinkedBlockingQueue<>();
    private static final Messenger receiver=new Messenger(new Handler(Looper.getMainLooper(),m->results.offer(m)));
    static void require(boolean condition,String message){if(!condition)throw new AssertionError(message);}
    private static Message request(int kind,String token,int count){
        Message m=Message.obtain(null,kind);
        Bundle data=new Bundle();
        data.putString("job",JOB);data.putString("token",token);data.putLong("start",START);data.putInt("remaining",count);
        m.setData(data);m.replyTo=receiver;
        return m;
    }
    private static Bundle expect(String token,int code)throws Exception{
        Message reply=results.poll(5,TimeUnit.SECONDS);
        require(reply!=null&&reply.what==code,"Missing or unexpected IPC reply");
        Bundle data=reply.getData();
        require(JOB.equals(data.getString("job"))&&token.equals(data.getString("token"))&&data.getLong("start",-1)==START,
                "Wrong owner, request or passage");
        return data;
    }
    public static void main(String[] args)throws Exception{
        Context.root=new File(args[0]);
        StudioLookaheadService service=new StudioLookaheadService();
        cache=service.getCacheDir();audio=new File(service.getFilesDir(),"project/audio.wav");
        marker=new File(service.getFilesDir(),"diagnostics-studio/native-runtime-guard.bin");
        Build.VERSION.SDK_INT=28;
        require(service.onBind(null)==null&&!StudioLookaheadService.eligible(service),"API below 29");
        Build.VERSION.SDK_INT=35;
        LightForgeApplication.studio=false;
        require(service.onBind(null)==null,"wrong process");
        LightForgeApplication.studio=true;
        ExecutorService queue=(ExecutorService)Class.forName(StudioLookaheadService.class.getName()+"$Worker").getDeclaredField("queue").get(null);
        try {
            Messenger endpoint=new Messenger(service.onBind(null));
            String token=UUID.randomUUID().toString();
            endpoint.send(request(1,token,2880));expect(token,4);
            endpoint.send(request(1,token,0));expect(token,4);
            NativeGame.threads=4;
            endpoint.send(request(1,token,2));expect(token,4);
            NativeGame.threads=8;
            require(NativeDeux.starts==0,"Ran an invalid or ineligible request");
            for(int i=0;i<2;i++){
                token=UUID.randomUUID().toString();
                endpoint.send(request(1,token,i==0?2879:2));
                Bundle data=expect(token,3);
                File output=new File(cache,"native-lookahead/"+token+".bin");
                require(Arrays.equals(data.getByteArray("digest"),StudioLookaheadFiles.digest(output)),"Incorrect completion hash");
                require(data.getStringArray("records").length>0&&!marker.exists(),"Lease or profile not finalized");
                Files.delete(output.toPath());
            }
            require(NativeDeux.starts==1,"Rebuilt the engine on a successful binding");
            token=UUID.randomUUID().toString();
            NativeDeux.block=true;
            endpoint.send(request(1,token,2));
            require(NativeDeux.entered.tryAcquire(5,TimeUnit.SECONDS),"JNI never entered");
            String extra=UUID.randomUUID().toString();
            endpoint.send(request(1,extra,1));expect(extra,4);
            endpoint.send(request(2,token,2));
            require(NativeDeux.cancelled.tryAcquire(5,TimeUnit.SECONDS),"Run was not cancelled");
            require(results.isEmpty()&&marker.isFile(),"Published before retirement");
            NativeDeux.release.release();
            expect(token,4);
            require(!marker.exists()&&NativeDeux.closes==1,"Did not retire before failure");
            service.onUnbind(null);
            endpoint=new Messenger(service.onBind(null));
            token=UUID.randomUUID().toString();
            endpoint.send(request(1,token,1));
            require(NativeDeux.entered.tryAcquire(5,TimeUnit.SECONDS),"Second binding never entered");
            service.onUnbind(null);
            require(NativeDeux.cancelled.tryAcquire(5,TimeUnit.SECONDS),"Unbind did not cancel");
            NativeDeux.release.release();
            queue.submit(()->{}).get(5,TimeUnit.SECONDS);
            require(results.isEmpty()&&!marker.exists()&&NativeDeux.closes==2,"Retired binding leaked");
            NativeDeux.block=false;
            endpoint=new Messenger(service.onBind(null));
            AnalysisJobStore.current=false;
            endpoint.send(request(1,token,1));expect(token,4);
            AnalysisJobStore.current=true;
            NativeRuntimeGuard guard=new NativeRuntimeGuard(marker.getParentFile(),"1-1.25.1");
            String stale=guard.begin(12345,System.currentTimeMillis());
            endpoint.send(request(1,token,1));expect(token,4);
            require(guard.state()!=null&&NativeDeux.starts==2,"Lost crash protection or ran under stale owner");
            guard.end(stale);
            NativeDeux.block=true;
            for(int i=0;i<2;i++){
                token=UUID.randomUUID().toString();
                endpoint.send(request(1,token,1));
                require(NativeDeux.entered.tryAcquire(5,TimeUnit.SECONDS),"Guard trial never entered");
                if(i==0)NativeGame.threads=4;
                else AnalysisJobStore.current=false;
                SystemClock.now+=1500;
                NativeDeux.release.release();
                expect(token,4);
                NativeGame.threads=8;
                AnalysisJobStore.current=true;
                require(!marker.exists()&&NativeDeux.closes==3+i,"Runtime guard did not retire worker");
            }
            endpoint.send(request(1,token,1));
            require(NativeDeux.entered.tryAcquire(5,TimeUnit.SECONDS),"Final binding never entered");
            receiver.disconnect();
            require(NativeDeux.cancelled.tryAcquire(5,TimeUnit.SECONDS),"Binder death did not cancel");
            NativeDeux.release.release();
            queue.submit(()->{}).get(5,TimeUnit.SECONDS);
            require(!marker.exists()&&NativeDeux.closes==5,"Binder death leaked engine or lease");
            System.out.println("PASS: Studio worker lifecycle");
        }finally{service.onDestroy();queue.shutdown();}
    }
}

final class NativeDeux {
    static final String RUNTIME_VERSION="1.25.1";
    static int starts,closes;
    static volatile boolean block;
    static final Semaphore entered=new Semaphore(0),release=new Semaphore(0),cancelled=new Semaphore(0);
    private volatile boolean stopped;
    NativeDeux(Context context){
        starts++;
        StudioLookaheadServiceTest.require(context.getApplicationContext().getCacheDir().equals(
                new File(StudioLookaheadServiceTest.cache,"native-lookahead/engine")),"Shared model policy");
    }
    interface Cancellation { boolean cancelled(); }
    void predict(File audio,long start,File output,Object listener,Cancellation signal,Object scope,NativeInferenceProfile profile)throws Exception{
        StudioLookaheadServiceTest.require(audio.equals(StudioLookaheadServiceTest.audio)&&StudioLookaheadServiceTest.marker.isFile(),"Foreign source or missing lease");
        if(block){entered.release();release.acquire();}
        if(stopped||signal.cancelled())throw new IOException("Cancelled");
        try(RandomAccessFile stream=new RandomAccessFile(output,"rw")){stream.setLength(StudioLookaheadFiles.OUTPUT_BYTES);}
    }
    void cancel(){stopped=true;cancelled.release();}
    void close(){closes++;}
}
final class NativeGame {
    static int threads=8;
    static int deviceThreads(Context context){return threads;}
}
final class AppDiagnostics { static void log(Context context,String level,String source,String message){} }
final class AnalysisJobStore {
    static boolean current=true;
    static JSONObject matching(File files,String job,boolean running)throws Exception{
        if(!current||!running||!StudioLookaheadServiceTest.JOB.equals(job))throw new IOException("Stale");
        return new JSONObject().put("analysisQuality","precision").put("projectId","project").put("durationSeconds",55);
    }
    static File project(File files,String id){return new File(files,id);}
}
final class LightForgeApplication {
    static boolean studio=true;
    static boolean studioProcess(String packageName){return studio;}
}
