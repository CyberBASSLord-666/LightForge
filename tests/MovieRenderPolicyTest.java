package com.cyberbasslord.lightforge;

/** Exercise the exact policy used by MovieRenderService, without Android. */
public final class MovieRenderPolicyTest {
    private static void check(boolean result,String detail){
        if(!result)throw new AssertionError(detail);
    }
    public static void main(String[] scripts){
        MovieRenderPolicy job=new MovieRenderPolicy("new",1234L);
        check(job.cancels("new",MovieRenderPolicy.CANCEL),"active cancellation rejected");
        check(!job.cancels("old",MovieRenderPolicy.CANCEL),"stale notification");
        check(!job.cancels(null,MovieRenderPolicy.CANCEL),"missing id");
        check(!job.cancels("new",null),"missing action");
        check(!job.cancels("new","start"),"start interpreted as cancel");
        long stall=1234L+MovieRenderPolicy.STALLED;
        check(!job.stalled(stall-1)&&job.stalled(stall),"initial stall window");
        job.heartbeat(stall-1);
        check(!job.stalled(stall),"fresh progress stalled");
        check(job.stalled(stall-1+MovieRenderPolicy.STALLED),"lost renderer not detected");
        long deadline=1234L+MovieRenderPolicy.MAX_RUNTIME;
        job.heartbeat(deadline-1);
        check(!job.expired(deadline-1)&&job.expired(deadline),"progress extended service budget");

        check(MovieRenderPolicy.asset("/movie-runner.html",true),"entry point missing");
        check("audio.wav".equals(MovieRenderPolicy.snapshotName("/film/audio.wav")),"audio missing");
        check("project.json".equals(MovieRenderPolicy.snapshotName("/film/project.json")),"frames missing");
        check("wrap".equals(MovieRenderPolicy.snapshotName("/film/wrap")),"wrap missing");
        for(String path:new String[]{"/film/audio.wav","/film/project.json","/film/wrap"}){
            check(!MovieRenderPolicy.asset(path,true)&&!MovieRenderPolicy.asset(path,false),"asset leak "+path);
        }
        check(scripts.length>0,"renderer dependencies missing");
        for(String path:scripts){
            check(MovieRenderPolicy.asset(path,false),"runner dependency blocked "+path);
            check(!MovieRenderPolicy.asset(path,true),"unexpected navigation "+path);
            check(MovieRenderPolicy.snapshotName(path)==null,"asset mapped to snapshot "+path);
        }
        for(String path:new String[]{null,"/","/index.html","/app.js","/background/runner.html",
            "/project/another/audio.wav","/analysis/model.onnx","/film/../audio.wav","/film/%61udio.wav",
            "/film/wrap/extra","/engine/../app.js","/engine/%2e%2e/app.js","/preview/src/vehicle-preview.js",
            "/analysis/..\\version.js","/film//project.json","/film/analysis.wav"}){
            check(!MovieRenderPolicy.asset(path,true)&&!MovieRenderPolicy.asset(path,false)
                &&MovieRenderPolicy.snapshotName(path)==null,"unexpected route "+path);
        }
    }
}
