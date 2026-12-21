package com.cyberbasslord.lightforge;

import org.json.JSONObject;
import java.io.*;
import java.nio.file.Files;
import java.nio.file.StandardOpenOption;
import java.util.UUID;

/**
 * One process-owned render. Only the bounded status survives process death.
 * No Activity, project data, wrap content or options go into the service intent.
 */
final class MovieJob {
    private static final int STATUS_LIMIT=8192;
    private static MovieJob active;
    private static JSONObject status;
    final String id=UUID.randomUUID().toString();
    final String projectId,config;
    final File dir;
    private final File files;
    private volatile boolean cancelled,finished;

    private MovieJob(File files,File root,String projectId,String config){
        this.files=files;
        this.dir=new File(root,"job-"+id);
        this.projectId=projectId;
        this.config=config;
    }

    private static File root(File files)throws IOException{
        File root=new File(files.getCanonicalFile(),"movie-work");
        if(!root.equals(root.getCanonicalFile())||!root.isDirectory()&&!root.mkdir())
            throw new IOException("Could not open temporary video storage.");
        return root;
    }

    // Only remove the three private files we created. Never recurse through a
    // link or interpret stored/configured project IDs as cleanup paths.
    private static void removeSnapshot(File dir){
        if(!Files.isSymbolicLink(dir.toPath())){
            for(String name:new String[]{"project.json","audio.wav","wrap"})new File(dir,name).delete();
        }
        dir.delete();
    }

    static synchronized void recover(File files)throws IOException{
        if(status!=null)return;
        File root=root(files);
        File[] entries=root.listFiles();
        if(entries!=null)for(File entry:entries){
            String name=entry.getName();
            if(name.matches("job-[a-f0-9-]{36}"))removeSnapshot(entry);
            if(name.matches("wrap-[a-f0-9-]{36}")||name.equals("status.json.tmp"))entry.delete();
        }
        File receipt=new File(root,"status.json");
        try{
            JSONObject last=AnalysisJobStore.read(receipt,STATUS_LIMIT);
            String stage=last.getString("stage");
            if("preparing".equals(stage)||"rendering".equals(stage)||"saving".equals(stage)){
                last.put("stage","failed").put("detail","Video export was interrupted. Check Downloads/LightForge before trying again.");
                status=last;
                AnalysisJobStore.write(receipt,last,STATUS_LIMIT);
            }
            status=last;
        }catch(Exception missingOrInvalid){
            if(status==null)status=new JSONObject();
        }
    }

    static synchronized String status(File files)throws IOException{
        recover(files);
        return status.toString();
    }
    static synchronized boolean busy(){return active!=null;}
    static synchronized MovieJob current(String id){return active!=null&&active.id.equals(id)?active:null;}

    static synchronized File newWrap(File files,String token)throws IOException{
        recover(files);
        File wrap=new File(root(files),"wrap-"+token);
        if(!wrap.createNewFile())throw new IOException("Could not stage your wrap.");
        return wrap;
    }

    static synchronized MovieJob create(File files,String projectId,JSONObject config,File wrap)throws Exception{
        recover(files);
        if(busy())throw new IOException("Finish or cancel the current video first.");
        AnalysisJobStore.project(files,projectId);
        File root=root(files);
        MovieJob job=new MovieJob(files,root,projectId,config.toString());
        if(!job.dir.mkdir())throw new IOException("Could not create temporary video storage.");
        try{
            if(wrap!=null)Files.move(wrap.toPath(),new File(job.dir,"wrap").toPath());
            JSONObject next=new JSONObject().put("id",job.id).put("projectId",projectId)
                .put("startedAt",System.currentTimeMillis()).put("stage","preparing")
                .put("progress",0).put("detail","Preparing a copy of your show…").put("name","").put("bytes",0);
            AnalysisJobStore.write(new File(root,"status.json"),next,STATUS_LIMIT);
            status=next;
            active=job;
            return job;
        }catch(Exception failure){
            removeSnapshot(job.dir);
            throw failure;
        }
    }

    boolean cancelled(){return cancelled;}
    void cancel(){cancelled=true;}
    private void check()throws InterruptedIOException{
        if(cancelled||finished||Thread.currentThread().isInterrupted())throw new InterruptedIOException("Video export cancelled.");
    }

    /**
     * ProjectStore replaces project.json by atomic rename and never mutates the
     * published WAV. Link both under its lock. If the filesystem forbids hard
     * links, pin open descriptors there and copy outside the editor lock.
     */
    void prepare()throws Exception{
        FileInputStream project=null,audio=null;
        try{
            synchronized(ProjectStore.class){
                check();
                File source=AnalysisJobStore.project(files,projectId);
                project=pin(source,"project.json",ProjectStore.MAX_PROJECT_BYTES);
                audio=pin(source,"audio.wav",ProjectStore.MAX_AUDIO_BYTES);
            }
            copy(project,"project.json");
            copy(audio,"audio.wav");
            check();
        }catch(InterruptedIOException interruption){
            throw interruption;
        }catch(IOException error){
            throw new IOException("Could not prepare the saved show. Check your storage and try again.",error);
        }finally{
            if(project!=null)try{project.close();}catch(IOException ignored){}
            if(audio!=null)try{audio.close();}catch(IOException ignored){}
            // finish() may interrupt preparation between the check and link.
            if(finished)removeSnapshot(dir);
        }
    }

    private FileInputStream pin(File source,String name,long limit)throws IOException{
        check();
        File file=new File(source,name);
        if(!file.equals(file.getCanonicalFile())||!file.isFile()||file.length()<=0||file.length()>limit)
            throw new IOException("Missing or invalid show file.");
        try{
            Files.createLink(new File(dir,name).toPath(),file.toPath());
            return null;
        }catch(UnsupportedOperationException|IOException unsupported){
            return new FileInputStream(file);
        }
    }
    private void copy(FileInputStream input,String name)throws IOException{
        if(input==null)return;
        check();
        try(OutputStream output=Files.newOutputStream(new File(dir,name).toPath(),StandardOpenOption.CREATE_NEW)){
            byte[] chunk=new byte[128*1024];
            int count;
            while((count=input.read(chunk))!=-1){check();output.write(chunk,0,count);}
        }
    }

    void update(String stage,double progress,String detail){
        synchronized(MovieJob.class){
            if(active!=this||cancelled||!Double.isFinite(progress))return;
            try{
                status.put("stage",stage).put("detail",detail).put("progress",Math.max(status.optDouble("progress",0),Math.min(1,progress)));
            }catch(org.json.JSONException impossible){throw new IllegalStateException(impossible);}
        }
    }

    void finish(String stage,String detail,String name,long bytes){
        synchronized(MovieJob.class){
            if(active!=this)return;
            finished=true;
            active=null;
            try{
                status.put("stage",stage).put("detail",detail).put("name",name).put("bytes",bytes);
                if("done".equals(stage))status.put("progress",1);
                AnalysisJobStore.write(new File(dir.getParentFile(),"status.json"),status,STATUS_LIMIT);
            }catch(Exception ignored){/* The current process still has the final result. */}
        }
        removeSnapshot(dir);
    }
}
