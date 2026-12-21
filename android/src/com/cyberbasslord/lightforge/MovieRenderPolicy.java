package com.cyberbasslord.lightforge;

/** Identity, monotonic deadlines and local resource boundaries for one render. */
final class MovieRenderPolicy {
    static final String CANCEL="lightforge.movie.CANCEL";
    static final long MAX_RUNTIME=6*60*60*1000L, STALLED=5*60*1000L;
    private final String id;
    private final long started;
    private long heartbeat;

    MovieRenderPolicy(String id,long now){
        this.id=id;
        started=heartbeat=now;
    }
    boolean cancels(String token,String action){return id.equals(token)&&CANCEL.equals(action);}
    boolean expired(long now){return now-started>=MAX_RUNTIME;}
    boolean stalled(long now){return now-heartbeat>=STALLED;}
    void heartbeat(long now){heartbeat=now;}

    // Only the renderer document, its offline dependencies and this immutable
    // snapshot are reachable. Never resolve a request inside live /project/.
    static boolean asset(String path,boolean document){
        if(document)return "/movie-runner.html".equals(path);
        if(path==null||path.contains("..")||path.contains("\\")||path.contains("%"))return false;
        return "/movie-runner.js".equals(path)||"/movie-export.js".equals(path)||"/version.js".equals(path)
            ||"/preview/vehicle-preview.js".equals(path)||"/preview/models/highland.glb".equals(path)
            ||"/preview/models/studio-environment.rgba16f.gz".equals(path)
            ||((path.startsWith("/analysis/")||path.startsWith("/engine/"))&&path.endsWith(".js"));
    }
    static String snapshotName(String path){
        if("/film/project.json".equals(path))return "project.json";
        if("/film/audio.wav".equals(path))return "audio.wav";
        if("/film/wrap".equals(path))return "wrap";
        return null;
    }
}
