package com.cyberbasslord.lightforge;

/**
 * Times useful work only. Never nominates a different graph runner or authorizes
 * a calibration. Two ordinary controls must precede the first overlapping pair.
 */
final class StudioPairPolicy {
    private int completed,controls;
    private boolean longJob,disabled;
    private long referenceMs=Long.MAX_VALUE;

    void single(int remaining,long elapsedMs){
        if(remaining>=24)longJob=true;
        completed++;
        // Leave the full initial and alternate nomination intervals alone.
        if(remaining<1||(longJob&&completed<=4))return;
        if(elapsedMs<1||elapsedMs>3600000){disabled=true;return;}
        controls++;
        referenceMs=Math.min(referenceMs,elapsedMs);
    }
    boolean allow(int remaining,boolean adjacent){
        return !disabled&&controls>=2&&adjacent&&remaining>=2&&remaining<=2880;
    }
    long timeoutMs(){return controls>=2?Math.min(300000L,2*referenceMs):0;}
    boolean pair(long elapsedMs){
        // This is a throughput guard, not a controlled measurement. Include
        // process binding and use the faster solo control as the reference.
        if(controls<2||elapsedMs<=0||elapsedMs>referenceMs*17/10)disabled=true;
        return !disabled;
    }
}
