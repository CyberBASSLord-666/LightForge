package com.cyberbasslord.lightforge;

import android.app.Activity;
import org.json.JSONObject;
import java.io.*;
import java.nio.file.*;
import java.util.Arrays;
import java.util.Base64;
import java.util.concurrent.FutureTask;

public final class MovieJobTest {
    private static final String HASH=String.format("%064d",12);
    private static final String OPTIONS="{\"profile\":\"efficient\",\"height\":1080,\"fps\":30,\"view\":\"front\"}";
    private static void require(boolean value){if(!value)throw new AssertionError();}
    private static JSONObject status(MovieJobBridge bridge)throws Exception{return new JSONObject(bridge.status());}
    private static MovieJob start(MovieJobBridge bridge,String options){
        String id=bridge.start("p",HASH,options);
        MovieJob job=MovieJob.current(id);
        if(job==null)throw new AssertionError(id);
        return job;
    }
    private static void testClipOptions(MovieJobBridge bridge)throws Exception{
        for(Object invalid:new Object[]{-1,1,9.5,10.5,20,31,"10",true,JSONObject.NULL}){
            String options=new JSONObject(OPTIONS).put("clipSeconds",invalid).toString();
            require(bridge.start("p",HASH,options).startsWith("!")&&!MovieJob.busy());
        }
        for(Object invalid:new Object[]{-.001,14400.001,"1.25",false,JSONObject.NULL}){
            String options=new JSONObject(OPTIONS).put("clipSeconds",30).put("startSeconds",invalid).toString();
            require(bridge.start("p",HASH,options).startsWith("!")&&!MovieJob.busy());
        }
        for(int seconds:new int[]{0,10,30}){
            JSONObject options=new JSONObject(OPTIONS).put("clipSeconds",seconds);
            if(seconds==10)options.put("startSeconds",211.4375);
            if(seconds==30)options.put("startSeconds",14400);
            MovieJob job=start(bridge,options.toString());
            JSONObject staged=new JSONObject(job.config);
            require(staged.getInt("clipSeconds")==seconds);
            require(staged.optDouble("startSeconds",0)==options.optDouble("startSeconds",0));
            require(!staged.has("endSeconds"));
            job.finish("cancelled","Cancelled","",0);
            require(!MovieJob.busy()&&!job.dir.exists());
        }
        JSONObject loop=new JSONObject(OPTIONS).put("clipSeconds",0).put("endSeconds",12);
        require(bridge.start("p",HASH,loop.toString()).startsWith("!")&&!MovieJob.busy());
        loop.put("startSeconds",.2);
        for(Object invalid:new Object[]{-1,0,.1,.2,.299999,14401.001,"1.5",false,JSONObject.NULL}){
            String options=loop.put("endSeconds",invalid).toString();
            require(bridge.start("p",HASH,options).startsWith("!")&&!MovieJob.busy());
        }
        for(String invalid:new String[]{"1e400","-1e400","NaN","Infinity"}){
            String options=loop.put("endSeconds","BAD").toString().replace("\"BAD\"",invalid);
            require(bridge.start("p",HASH,options).startsWith("!")&&!MovieJob.busy());
        }
        for(int seconds:new int[]{10,30}){
            String options=loop.put("clipSeconds",seconds).put("endSeconds",15).toString();
            require(bridge.start("p",HASH,options).startsWith("!")&&!MovieJob.busy());
        }
        for(double[] range:new double[][]{{0,.1},{.2,.3},{211.4375,217.8125},{14400,14401}}){
            loop.put("clipSeconds",0).put("startSeconds",range[0]).put("endSeconds",range[1]);
            MovieJob job=start(bridge,loop.toString());
            JSONObject staged=new JSONObject(job.config);
            require(staged.getInt("clipSeconds")==0&&staged.getDouble("startSeconds")==range[0]
                &&staged.getDouble("endSeconds")==range[1]);
            job.finish("cancelled","Cancelled","",0);
            require(!MovieJob.busy()&&!job.dir.exists());
        }
    }
    public static void main(String[] args)throws Exception{
        Activity activity=new Activity();
        activity.files=new File(args[0]);
        Path project=activity.files.toPath().resolve("projects/p");
        Path work=activity.files.toPath().resolve("movie-work");
        Path json=project.resolve("project.json"),audio=project.resolve("audio.wav");
        boolean[] current={true},foreground={true};
        MovieJobBridge bridge=new MovieJobBridge(activity,null,()->current[0],()->foreground[0]);
        if("receipt".equals(args[1])){
            JSONObject last=status(bridge);
            require("done".equals(last.getString("stage"))&&last.getLong("bytes")==12345L);
            require(!MovieJob.busy());
            return;
        }
        if("interrupt".equals(args[1])){
            Files.createDirectories(project);
            Files.write(json,new byte[]{1});Files.write(audio,new byte[]{2});
            require("{}".equals(bridge.status()));
            MovieJob lost=start(bridge,OPTIONS);
            lost.prepare();lost.update("rendering",.25,"Rendering");
            require(lost.dir.isDirectory()&&!bridge.beginWrap(10).startsWith("!"));
            Files.write(work.resolve("unrelated"),new byte[]{3});
            return;
        }
        require("failed".equals(status(bridge).getString("stage"))&&!MovieJob.busy());
        require(work.toFile().list((dir,name)->name.startsWith("job-")||name.startsWith("wrap-")).length==0);
        require(Files.exists(work.resolve("unrelated")));
        android.os.Build.VERSION.SDK_INT=28;require(!bridge.enabled());
        android.os.Build.VERSION.SDK_INT=35;require(bridge.enabled());
        foreground[0]=false;
        require(bridge.start("p",HASH,OPTIONS).startsWith("!")&&bridge.beginWrap(1).startsWith("!"));
        foreground[0]=true;
        require(bridge.start("../p",HASH,OPTIONS).startsWith("!"));
        require(bridge.start("p","invalid",OPTIONS).startsWith("!"));
        require(bridge.start("p",HASH,OPTIONS.replace("1080","512")).startsWith("!"));
        require(bridge.start("p",HASH,OPTIONS.replace("1080","1080.5")).startsWith("!"));
        testClipOptions(bridge);
        File analysis=new File(AnalysisJobStore.directory(activity.files),"job.json");
        AnalysisJobStore.write(analysis,new JSONObject().put("state","running"),1024);
        require(bridge.start("p",HASH,OPTIONS).startsWith("!")&&!MovieJob.busy());
        require(analysis.delete());
        require(bridge.beginWrap(16777217).startsWith("!"));
        String wrap=bridge.beginWrap(2);
        require(!bridge.appendWrap(wrap,"AAAA")&&!bridge.appendWrap(wrap,"AA=="));
        wrap=bridge.beginWrap(192*1024);
        String options=new JSONObject(OPTIONS).put("wrapId",wrap).toString();
        require(bridge.start("p",HASH,options).startsWith("!"));
        byte[] bytes=new byte[192*1024];Arrays.fill(bytes,(byte)4);
        require(!bridge.appendWrap("old","AA=="));
        require(bridge.appendWrap(wrap,Base64.getEncoder().encodeToString(bytes)));
        MovieJob job=start(bridge,options);
        JSONObject config=new JSONObject(job.config);
        require(HASH.equals(config.getString("frameSHA256"))&&"p".equals(config.getString("projectId")));
        require(wrap.equals(config.getString("wrapId")));
        require(bridge.start("p",HASH,OPTIONS).startsWith("!")&&MovieJob.current("wrong")==null);
        job.prepare();
        // The editor can replace the saved show and delete the source audio.
        Files.move(Files.write(project.resolve("edited"),new byte[]{9}),json,StandardCopyOption.REPLACE_EXISTING);
        Files.delete(audio);
        require(Files.readAllBytes(job.dir.toPath().resolve("project.json"))[0]==1);
        require(Files.readAllBytes(job.dir.toPath().resolve("audio.wav"))[0]==2);
        require(Arrays.equals(Files.readAllBytes(job.dir.toPath().resolve("wrap")),bytes));
        Files.write(audio,new byte[]{2});
        job.update("rendering",.7,"rendering");job.update("rendering",.6,"delayed");
        require(status(bridge).getDouble("progress")==.7);
        current[0]=false;bridge.cancel(job.id);require(!job.cancelled());
        bridge.dispose();current[0]=true;require(!bridge.enabled()&&job.dir.isDirectory());
        bridge=new MovieJobBridge(activity,null,()->true,()->true);
        MovieJob.recover(activity.files);
        require(job.id.equals(status(bridge).getString("id"))&&job.dir.isDirectory());
        bridge.cancel(job.id);require(job.cancelled());
        job.finish("cancelled","Cancelled","",0);
        require(!job.dir.exists()&&!MovieJob.busy());
        MovieRenderService.refuse=true;
        require(bridge.start("p",HASH,OPTIONS).startsWith("!")&&!MovieJob.busy());
        MovieRenderService.refuse=false;
        MovieJob race=start(bridge,OPTIONS);
        FutureTask<Boolean> preparation=new FutureTask<>(()->{
            try{race.prepare();return false;}catch(InterruptedIOException expected){return true;}
        });
        synchronized(ProjectStore.class){
            new Thread(preparation).start();
            race.finish("failed","Interrupted","",0);
        }
        require(preparation.get()&&!race.dir.exists());
        Files.delete(audio);Files.createSymbolicLink(audio,json);
        MovieJob unsafe=start(bridge,OPTIONS);
        try{unsafe.prepare();throw new AssertionError("Symlink was accepted");}catch(IOException expected){}
        unsafe.finish("failed","Invalid source","",0);
        Files.delete(audio);Files.write(audio,new byte[]{2});
        MovieJob done=start(bridge,OPTIONS);
        done.prepare();
        bridge.cancel(job.id);job.finish("failed","Late callback","",0);
        require(!done.cancelled()&&MovieJob.current(done.id)==done);
        done.update("saving",.99,"Checking");
        done.finish("done","Saved","Show.webm",12345L);
        require(!done.dir.exists()&&status(bridge).getDouble("progress")==1);
    }
}
