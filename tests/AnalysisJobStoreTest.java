package com.cyberbasslord.lightforge;

import org.json.JSONObject;
import org.json.JSONArray;
import java.io.*;
import java.nio.file.Files;

/** Executes durable job transactions against real project files on the host JVM. */
public final class AnalysisJobStoreTest {
    interface Operation{void run()throws Exception;}
    static void check(boolean ok,String label){if(!ok)throw new AssertionError(label);}
    static void reject(Operation op)throws Exception{try{op.run();}catch(Exception expected){return;}throw new AssertionError("Invalid transaction accepted");}
    static JSONObject read(File file)throws Exception{return AnalysisJobStore.read(file,ProjectStore.MAX_PROJECT_BYTES);}
    static JSONObject canonicalV8(JSONObject legacy)throws Exception{
        JSONObject music=new JSONObject(legacy.toString()).put("analysisVersion",8),timelineEvent=new JSONObject().put("id","m000000").put("type","section").put("time",0).put("duration",2).put("source","structure").put("confidence",1).put("intensity",.3).put("salience",.75).put("tier","phrase"),tierCounts=new JSONObject().put("micro",0).put("secondary",0).put("primary",0).put("phrase",1).put("structural",0).put("climax",0);
        JSONObject timeline=new JSONObject().put("schemaVersion",2).put("clock","original-decoded-audio").put("duration",2).put("events",new JSONArray().put(timelineEvent)).put("summary",new JSONObject().put("eventCount",1).put("countByTier",tierCounts)),evidence=new JSONObject().put("vocal",0).put("bass",0).put("rhythm",0).put("percussion",0).put("structural",.5),priorities=new JSONObject().put("vocals",.75).put("bass",.75).put("rhythm",.80).put("drums",.80).put("mix",.76).put("structure",.82),weights=new JSONObject().put("baseline",.14).put("confidence",.13).put("intensity",.12).put("structural",.15).put("rhythmic",.14).put("transition",.09).put("crossStem",.10).put("recurrence",.04).put("sourcePriority",.09);
        JSONObject ranked=new JSONObject().put("id","m000000").put("score",.65).put("tier","phrase").put("rank",1),highlight=new JSONObject().put("id","m000000").put("score",.65).put("tier","phrase").put("rank",1).put("drivers",new JSONArray().put("structural"));
        JSONObject salience=new JSONObject().put("schemaVersion",1).put("engineVersion","1.0.0").put("timelineSchemaVersion",2).put("timelineFingerprint","0123abcd").put("clock","original-decoded-audio").put("duration",2).put("events",new JSONArray().put(ranked)).put("summary",new JSONObject().put("eventCount",1).put("countByTier",tierCounts).put("context",new JSONObject().put("profile","balanced").put("evidence",evidence).put("eventDensity",.5).put("sourcePriorities",priorities).put("weights",weights)).put("topEventIds",new JSONArray().put("m000000")).put("highlights",new JSONArray().put(highlight)));
        return music.put("semanticTimeline",timeline).put("musicSalience",salience);
    }
    static JSONObject salienceEntry(JSONObject music,String id)throws Exception{
        JSONArray events=music.getJSONObject("musicSalience").getJSONArray("events");
        for(int index=0;index<events.length();index++){JSONObject entry=events.getJSONObject(index);if(id.equals(entry.getString("id")))return entry;}
        throw new AssertionError("Missing salience fixture entry: "+id);
    }
    static void rebuildHighlights(JSONObject music,String... ids)throws Exception{
        JSONObject summary=music.getJSONObject("musicSalience").getJSONObject("summary"),entry;
        JSONArray top=new JSONArray(),highlights=new JSONArray();
        for(String id:ids){
            entry=salienceEntry(music,id);top.put(id);
            highlights.put(new JSONObject().put("id",id).put("score",entry.getDouble("score")).put("tier",entry.getString("tier")).put("rank",entry.getInt("rank")).put("drivers",new JSONArray().put("structural")));
        }
        summary.put("topEventIds",top).put("highlights",highlights);
    }
    static JSONObject rankedCanonicalV8(JSONObject legacy)throws Exception{
        JSONObject music=canonicalV8(legacy),timeline=music.getJSONObject("semanticTimeline"),salience=music.getJSONObject("musicSalience");
        JSONArray timelineEvents=timeline.getJSONArray("events");timelineEvents.getJSONObject(0).put("duration",.5);
        timelineEvents.put(new JSONObject(timelineEvents.getJSONObject(0).toString()).put("id","m000001").put("time",.5));
        timelineEvents.put(new JSONObject(timelineEvents.getJSONObject(0).toString()).put("id","m000002").put("time",1));
        timeline.getJSONObject("summary").put("eventCount",3).put("countByTier",new JSONObject().put("micro",0).put("secondary",0).put("primary",0).put("phrase",3).put("structural",0).put("climax",0));
        salience.put("events",new JSONArray()
            .put(new JSONObject().put("id","m000000").put("score",.80).put("tier","structural").put("rank",1))
            .put(new JSONObject().put("id","m000001").put("score",.65).put("tier","phrase").put("rank",2))
            .put(new JSONObject().put("id","m000002").put("score",.65).put("tier","phrase").put("rank",3)));
        salience.getJSONObject("summary").put("eventCount",3).put("countByTier",new JSONObject().put("micro",0).put("secondary",0).put("primary",0).put("phrase",2).put("structural",1).put("climax",0));
        rebuildHighlights(music,"m000000","m000001","m000002");return music;
    }
    public static void main(String[] args)throws Exception{
        File files=new File(args[0]);files.mkdirs();File projects=new File(files,"projects");projects.mkdirs();
        File audio=new File(files,"input.wav"),mono=new File(files,"input-mono.wav");
        float[] pcm=new float[2*44100*2];
        for(int i=0;i<pcm.length;i++)pcm[i]=(float)(.2*Math.sin(2*Math.PI*220*(i/2)/44100));
        try(WavConverter writer=new WavConverter(audio,mono,44100)){writer.accept(pcm,pcm.length/2);writer.finish();}
        JSONObject meta;
        try(InputStream in=new FileInputStream(audio)){meta=ProjectStore.importAudio(projects,in,"Background fixture",new AudioImporter.Progress(){public void update(double p,String s){}public void check(){}});}
        String projectId=meta.getString("id");File saved=new File(new File(projects,projectId),"project.json");
        String original=AnalysisJobStore.hash(saved);
        reject(()->AnalysisJobStore.prepare(files,"../escape","2.2.1"));
        JSONObject first=AnalysisJobStore.prepare(files,projectId,"2.2.1");String id=first.getString("id");
        reject(()->AnalysisJobStore.prepare(files,projectId,"2.2.1"));
        AnalysisJobStore.progress(files,id,.6,"Separating");AnalysisJobStore.progress(files,id,.2,"Late progress");
        check(AnalysisJobStore.status(files).getDouble("progress")==.6,"Progress went backwards");
        reject(()->AnalysisJobStore.progress(files,id,Double.NaN,"Invalid"));
        JSONObject music=new JSONObject().put("duration",2).put("analysisVersion",6).put("bpm",120)
            .put("beats",new JSONArray("[0,0.5,1,1.5]")).put("downbeats",new JSONArray("[0]"))
            .put("waveform",new JSONArray("[0.2,0.3]")).put("energy",new JSONArray("[0.2,0.3]"))
            .put("sections",new JSONArray().put(new JSONObject().put("start",0).put("end",2).put("energy",.3)))
            .put("onsets",new JSONArray()).put("bassNotes",new JSONArray()).put("warnings",new JSONArray())
            .put("vocals",new JSONObject().put("phrases",new JSONArray()).put("accents",new JSONArray()).put("notes",new JSONArray()).put("envelope",new JSONArray("[0,0]"))
                .put("transcription",new JSONObject().put("model","fixture-game").put("notes",new JSONArray())))
            .put("bassAnalysis",new JSONObject().put("phrases",new JSONArray()).put("envelope",new JSONArray("[0,0]")))
            .put("engine",new JSONObject().put("name","Complete fixture analysis").put("neural",true)
                .put("separationModel",new JSONObject().put("modelId","fixture-separator").put("sourceSeparated",true)))
            .put("roleAnalysis",new JSONObject().put("sourceSeparated",true));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject().put("duration",2).put("analysisVersion",6).toString()));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject(music.toString()).put("duration",2.001).toString()));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject(music.toString()).put("analysisVersion",7).toString()));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject(music.toString()).put("beats",new JSONObject()).toString()));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject(music.toString()).put("engine",new JSONObject()).toString()));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject(music.toString()).put("energy",new JSONArray("[null]")).toString()));
        JSONObject legacy=new JSONObject(music.toString()).put("analysisVersion",5);legacy.remove("roleAnalysis");legacy.getJSONObject("vocals").remove("transcription");legacy.getJSONObject("engine").remove("separationModel");
        AnalysisJobStore.validateCheckpoint(legacy,2);
        for(String file:new String[]{"actual-music-nightowl-mix-analysis.json","actual-music-falcon-mix-analysis.json","actual-music-user-glass-prefix64-analysis.json"}){
            JSONObject historical=read(new File("qa/release-1.6.0",file));AnalysisJobStore.validateCheckpoint(historical,historical.getDouble("duration"));
        }
        JSONObject canonical=canonicalV8(music);AnalysisJobStore.validateCheckpoint(canonical,2);
        JSONObject rankedCanonical=rankedCanonicalV8(music);AnalysisJobStore.validateCheckpoint(rankedCanonical,2);
        JSONObject invertedSalienceRank=new JSONObject(rankedCanonical.toString());salienceEntry(invertedSalienceRank,"m000000").put("rank",2);salienceEntry(invertedSalienceRank,"m000001").put("rank",1);rebuildHighlights(invertedSalienceRank,"m000001","m000000","m000002");reject(()->AnalysisJobStore.validateCheckpoint(invertedSalienceRank,2));
        JSONObject invertedTieBreak=new JSONObject(rankedCanonical.toString());salienceEntry(invertedTieBreak,"m000001").put("rank",3);salienceEntry(invertedTieBreak,"m000002").put("rank",2);rebuildHighlights(invertedTieBreak,"m000000","m000002","m000001");reject(()->AnalysisJobStore.validateCheckpoint(invertedTieBreak,2));
        JSONObject outOfRankHighlights=new JSONObject(rankedCanonical.toString());rebuildHighlights(outOfRankHighlights,"m000001","m000000","m000002");reject(()->AnalysisJobStore.validateCheckpoint(outOfRankHighlights,2));
        JSONObject incompleteHighlights=new JSONObject(rankedCanonical.toString());rebuildHighlights(incompleteHighlights,"m000000","m000001");reject(()->AnalysisJobStore.validateCheckpoint(incompleteHighlights,2));
        JSONObject missingTimeline=new JSONObject(canonical.toString());missingTimeline.remove("semanticTimeline");reject(()->AnalysisJobStore.validateCheckpoint(missingTimeline,2));
        JSONObject wrongClock=new JSONObject(canonical.toString());wrongClock.getJSONObject("semanticTimeline").put("clock","resampled-stem");reject(()->AnalysisJobStore.validateCheckpoint(wrongClock,2));
        JSONObject outOfBounds=new JSONObject(canonical.toString());outOfBounds.getJSONObject("semanticTimeline").getJSONArray("events").getJSONObject(0).put("duration",2.001);reject(()->AnalysisJobStore.validateCheckpoint(outOfBounds,2));
        JSONObject wrongOrder=new JSONObject(canonical.toString());wrongOrder.getJSONObject("musicSalience").getJSONArray("events").getJSONObject(0).put("id","m999999");reject(()->AnalysisJobStore.validateCheckpoint(wrongOrder,2));
        JSONObject wrongTier=new JSONObject(canonical.toString());wrongTier.getJSONObject("musicSalience").getJSONArray("events").getJSONObject(0).put("tier","micro");reject(()->AnalysisJobStore.validateCheckpoint(wrongTier,2));
        JSONObject wrongRank=new JSONObject(canonical.toString());wrongRank.getJSONObject("musicSalience").getJSONArray("events").getJSONObject(0).put("rank",2);reject(()->AnalysisJobStore.validateCheckpoint(wrongRank,2));
        JSONObject wrongWeights=new JSONObject(canonical.toString());wrongWeights.getJSONObject("musicSalience").getJSONObject("summary").getJSONObject("context").getJSONObject("weights").put("baseline",.20);reject(()->AnalysisJobStore.validateCheckpoint(wrongWeights,2));
        reject(()->AnalysisJobStore.checkpoint(files,id,new JSONObject().put("analysisVersion",6).toString()));
        AnalysisJobStore.checkpoint(files,id,canonical.toString());AnalysisJobStore.recover(files);
        check("interrupted".equals(AnalysisJobStore.status(files).getString("state")),"Canonical checkpoint did not survive an interrupted process");
        JSONObject v8Resume=AnalysisJobStore.prepare(files,projectId,"2.2.1");final String v8ResumeId=v8Resume.getString("id");
        check(v8Resume.getBoolean("hasCheckpoint")&&AnalysisJobStore.request(files,v8ResumeId).getJSONObject("music").getInt("analysisVersion")==8,"Canonical schema checkpoint was not reused");
        AnalysisJobStore.progress(files,v8ResumeId,.61,"Passage 2 of 12",new JSONObject().put("stage","separation").put("passageIndex",2).put("passageCount",12).put("passagesCompleted",1).put("checkpointSaved",true).put("state","completed"));
        JSONObject display=AnalysisJobStore.status(files);
        check("running".equals(display.getString("state")),"Display metadata changed job ownership");
        check(display.getInt("passageIndex")==2&&display.getBoolean("resumeAvailable"),"Passage recovery progress missing");
        AnalysisJobStore.progress(files,v8ResumeId,.61,"Separating voice and instruments",new JSONObject().put("stage","Human substage").put("analysisStage","separation"));
        display=AnalysisJobStore.status(files);
        check("Separating voice and instruments".equals(display.getString("stage")),"Canonical phase replaced human UI text");
        check("separation".equals(display.getString("analysisStage"))&&display.getInt("passageCount")==12,"Human substage discarded canonical phase or passage counts");
        String stageSummary=DiagnosticJobSummary.forFiles(files).snapshot();
        check(stageSummary.contains("jobRef="+DiagnosticJobSummary.reference(v8ResumeId)+" state=running stage=separation"),"Durable summary did not attribute separation to its canonical phase");
        AnalysisJobStore.progress(files,v8ResumeId,.61,"Another display label",new JSONObject().put("stage","Unknown substage").put("analysisStage","invalid"));
        display=AnalysisJobStore.status(files);
        check("separation".equals(display.getString("analysisStage"))&&display.getInt("passageCount")==12,"Unknown metadata overwrote phase or reset passage counts");
        reject(()->AnalysisJobStore.progress(files,v8ResumeId,.7,"Bad count",new JSONObject().put("passageIndex",-1)));
        check(AnalysisJobStore.status(files).getDouble("progress")==.61,"Invalid progress partially persisted");
        AnalysisJobStore.progress(files,v8ResumeId,.62,"Reading voice",new JSONObject().put("stage","separation").put("analysisStage","voice"));
        display=AnalysisJobStore.status(files);
        check("voice".equals(display.getString("analysisStage"))&&!display.has("passageCount"),"Canonical phase precedence or passage counter reset failed");
        stageSummary=DiagnosticJobSummary.forFiles(files).snapshot();
        check(stageSummary.contains("jobRef="+DiagnosticJobSummary.reference(v8ResumeId)+" state=running stage=voice")&&!stageSummary.contains(" stage=other"),"Durable summary misattributed human progress labels to other");
        AnalysisJobStore.progress(files,v8ResumeId,.62,"Reading bass",new JSONObject().put("stage","bass"));
        check("bass".equals(AnalysisJobStore.status(files).getString("analysisStage")),"Legacy canonical stage metadata was not retained");
        AnalysisJobStore.checkpoint(files,v8ResumeId,music.toString());
        AnalysisJobStore.recover(files);
        check("interrupted".equals(AnalysisJobStore.status(files).getString("state")),"Dead process left running status");
        JSONObject retry=AnalysisJobStore.prepare(files,projectId,"2.2.1");String retryId=retry.getString("id");
        check(retry.getBoolean("hasCheckpoint"),"Matching checkpoint was lost");
        check(AnalysisJobStore.request(files,retryId).getJSONObject("music").getInt("analysisVersion")==6,"Checkpoint not reused");
        reject(()->AnalysisJobStore.progress(files,v8ResumeId,.9,"Stale owner"));
        AnalysisJobStore.finish(files,retryId,"cancelling","Cancelling");
        JSONObject result=read(saved).put("projectId",projectId).put("music",music).put("needAnalysis",false).put("compiled",new JSONObject().put("sha256","host-transaction-fixture"));
        reject(()->AnalysisJobStore.complete(files,retryId,result.toString()));
        check(original.equals(AnalysisJobStore.hash(saved)),"Cancelled work overwrote the saved show");
        AnalysisJobStore.finish(files,retryId,"cancelled","Cancelled");
        JSONObject conflict=AnalysisJobStore.prepare(files,projectId,"2.2.1");String conflictId=conflict.getString("id");
        ProjectStore.save(projects,projectId,read(saved).put("name","Newer edit"));String newer=AnalysisJobStore.hash(saved);
        reject(()->AnalysisJobStore.complete(files,conflictId,result.toString()));
        check(newer.equals(AnalysisJobStore.hash(saved)),"Newer edit was overwritten");
        AnalysisJobStore.finish(files,conflictId,"failed","Conflict");
        JSONObject finalJob=AnalysisJobStore.prepare(files,projectId,"2.2.1");String finalId=finalJob.getString("id");
        check(finalJob.getBoolean("hasCheckpoint"),"Renaming invalidated completed analysis");
        reject(()->AnalysisJobStore.complete(files,finalId,new JSONObject(result.toString()).put("projectId","other").toString()));
        // The last progress elapsed excludes saving; completing must recompute from creation.
        finalJob.put("createdAt",System.currentTimeMillis()-5000).put("elapsedMs",1);AnalysisJobStore.persist(files,finalJob);
        result.put("name","Newer edit");AnalysisJobStore.complete(files,finalId,result.toString());
        check(AnalysisJobStore.status(files).getLong("elapsedMs")>=5000,"Completion retained pre-save progress time");
        String compact=DiagnosticJobSummary.forFiles(files).snapshot();
        check(compact.contains("jobRef="+DiagnosticJobSummary.reference(finalId)+" state=completed"),"Committed result missing from durable diagnostics");
        check(compact.contains("durationMs=2000 analysisQuality=precision"),"Durable workload metadata missing");
        check(finalId.equals(read(saved).getString("backgroundJobId")),"Completion not durable");
        check("completed".equals(AnalysisJobStore.status(files).getString("state")),"Completion not terminal");
        reject(()->AnalysisJobStore.complete(files,finalId,result.toString()));
        // Reproduce process death after project commit but before the job terminal write.
        JSONObject pending=AnalysisJobStore.status(files).put("state","running");AnalysisJobStore.persist(files,pending);
        check("completed".equals(AnalysisJobStore.recover(files).getString("state")),"Committed result misclassified after crash");
        check(!new File(AnalysisJobStore.directory(files),"checkpoint.json").exists(),"Completed checkpoint leaked");
        // Version, analysis settings and actual audio invalidate completed checkpoints;
        // cosmetic/choreography-only saves preserve them.
        JSONObject retryBase=read(saved).put("needAnalysis",true).put("provenance",new JSONObject().put("frameSHA256","previous-show"));
        ProjectStore.save(projects,projectId,retryBase);
        JSONObject identityJob=AnalysisJobStore.prepare(files,projectId,"2.2.1");String identity=identityJob.getString("analysisIdentity");
        JSONObject frozen=AnalysisJobStore.request(files,identityJob.getString("id"));
        String studioDigest=AnalysisJobStore.hash(new File(AnalysisJobStore.project(files,projectId),"audio.wav"));
        File rhythmFile=new File(AnalysisJobStore.project(files,projectId),"analysis.wav");
        String rhythmDigest=AnalysisJobStore.hash(rhythmFile);
        check(studioDigest.equals(identityJob.getString("studioPcmSha256"))&&studioDigest.equals(frozen.getString("studioPcmSha256")),"Studio audio digest was not bound to the original WAV");
        check(rhythmDigest.equals(identityJob.getString("studioRhythmSha256"))&&rhythmDigest.equals(frozen.getString("studioRhythmSha256")),"Studio rhythm digest was not bound to the analysis WAV");
        check(!frozen.has("compiled")&&!frozen.has("provenance")&&!frozen.has("music"),"The new analysis request copied obsolete output or stale music");
        check(read(saved).has("compiled")&&read(saved).has("music")&&AnalysisJobStore.hash(saved).equals(identityJob.getString("sourceSHA256")),"Preparing analysis altered the saved arrangement or its integrity binding");
        AnalysisJobStore.checkpoint(files,identityJob.getString("id"),music.toString());AnalysisJobStore.finish(files,identityJob.getString("id"),"failed","Interrupted");
        JSONObject settings=read(saved).optJSONObject("settings");if(settings==null)settings=new JSONObject();
        settings.put("style","cinematic").put("vocalFocus",.99);
        ProjectStore.save(projects,projectId,read(saved).put("settings",settings).put("updatedAt",1));
        JSONObject cosmetic=AnalysisJobStore.prepare(files,projectId,"2.2.1");
        check(cosmetic.getBoolean("hasCheckpoint")&&identity.equals(cosmetic.getString("analysisIdentity")),"Choreography edits discarded valid analysis");
        frozen=AnalysisJobStore.request(files,cosmetic.getString("id"));
        check(!frozen.has("compiled")&&!frozen.getBoolean("needAnalysis")&&frozen.getJSONObject("music").getInt("analysisVersion")==6,"A verified checkpoint must provide music without copying old lighting frames");
        AnalysisJobStore.finish(files,cosmetic.getString("id"),"cancelled","Cancelled");
        settings.put("sensitivity",.61);ProjectStore.save(projects,projectId,read(saved).put("settings",settings));
        JSONObject changed=AnalysisJobStore.prepare(files,projectId,"2.2.1");
        check(!changed.getBoolean("hasCheckpoint")&&!identity.equals(changed.getString("analysisIdentity")),"Analysis setting change reused stale work");
        check(studioDigest.equals(changed.getString("studioPcmSha256"))&&rhythmDigest.equals(changed.getString("studioRhythmSha256")),"Sensitivity changed a Studio audio digest");
        AnalysisJobStore.checkpoint(files,changed.getString("id"),music.toString());AnalysisJobStore.finish(files,changed.getString("id"),"failed","Interrupted");
        JSONObject upgraded=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        check(!upgraded.getBoolean("hasCheckpoint"),"App upgrade reused old completed analysis");
        AnalysisJobStore.checkpoint(files,upgraded.getString("id"),music.toString());AnalysisJobStore.finish(files,upgraded.getString("id"),"failed","Interrupted");
        File checkpoint=new File(AnalysisJobStore.directory(files),"checkpoint.json");Files.write(checkpoint.toPath(),"{broken".getBytes("UTF-8"));
        JSONObject repaired=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        check(!repaired.getBoolean("hasCheckpoint")&&!checkpoint.exists(),"Damaged checkpoint caused a retry loop");
        AnalysisJobStore.finish(files,repaired.getString("id"),"failed","Repeat recovery fixture");
        // Reproduce old, syntactically valid but incomplete checkpoints on repeated retries.
        for(String bad:new String[]{"{\"analysisVersion\":6,\"duration\":2}",new JSONObject(music.toString()).put("duration",1).toString()}){
            Files.write(checkpoint.toPath(),bad.getBytes("UTF-8"));
            JSONObject record=AnalysisJobStore.status(files).put("checkpointSHA256",AnalysisJobStore.hash(checkpoint));AnalysisJobStore.persist(files,record);
            JSONObject recovered=AnalysisJobStore.prepare(files,projectId,"2.2.2");
            check(!recovered.getBoolean("hasCheckpoint")&&AnalysisJobStore.request(files,recovered.getString("id")).getBoolean("needAnalysis"),"Incomplete checkpoint caused a repeated retry loop");
            check(!checkpoint.exists(),"Invalid completed checkpoint was not removed");
            AnalysisJobStore.finish(files,recovered.getString("id"),"failed","Repeat recovery fixture");
        }
        ProjectStore.save(projects,projectId,read(saved).put("needAnalysis",false).put("music",new JSONObject().put("analysisVersion",6).put("duration",2)));
        JSONObject incompleteSaved=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        check(AnalysisJobStore.request(files,incompleteSaved.getString("id")).getBoolean("needAnalysis"),"Incomplete saved music was sent straight to choreography");
        AnalysisJobStore.finish(files,incompleteSaved.getString("id"),"cancelled","Recovered incomplete music");
        repaired=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        String beforeAudio=repaired.getString("analysisIdentity");AnalysisJobStore.finish(files,repaired.getString("id"),"cancelling","Cancelling");
        check("cancelled".equals(AnalysisJobStore.recover(files).getString("state")),"Process death reversed a requested cancellation");
        File originalAudio=new File(AnalysisJobStore.project(files,projectId),"audio.wav");
        try(RandomAccessFile edit=new RandomAccessFile(originalAudio,"rw")){edit.seek(edit.length()-1);int sample=edit.read();edit.seek(edit.length()-1);edit.write(sample^1);}
        JSONObject audioChanged=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        check(!beforeAudio.equals(audioChanged.getString("analysisIdentity")),"Changed audio reused prior passage identity");
        check(!studioDigest.equals(audioChanged.getString("studioPcmSha256"))&&AnalysisJobStore.hash(originalAudio).equals(audioChanged.getString("studioPcmSha256")),"Changed audio reused a Studio digest");
        AnalysisJobStore.finish(files,audioChanged.getString("id"),"cancelled","Finished tests");
        // App-run observations are supplementary: they do not affect analysis
        // identity, and a fresh run removes any prior one before doing work.
        JSONObject observation=new JSONObject().put("schemaVersion",1).put("kind","lightforge.completed-analysis-run")
            .put("runKind","fresh-completed").put("privateText","must be removed");
        ProjectStore.save(projects,projectId,read(saved).put("needAnalysis",true).put("analysisRunObservation",observation));
        JSONObject observationJob=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        File frozenRequestFile=new File(AnalysisJobStore.directory(files),"request.json");
        JSONObject frozenRequest=read(frozenRequestFile);
        check(!frozenRequest.has("analysisRunObservation"),"Frozen request.json leaked a stale run observation");
        JSONObject requestWithObservation=new JSONObject(frozenRequest.toString()).put("analysisRunObservation",observation);
        String withObservationIdentity=AnalysisJobStore.analysisIdentity(AnalysisJobStore.project(files,projectId),projectId,requestWithObservation);
        String withoutObservationIdentity=AnalysisJobStore.analysisIdentity(AnalysisJobStore.project(files,projectId),projectId,frozenRequest);
        check(withObservationIdentity.equals(withoutObservationIdentity),"Supplementary observation changed analysis identity");
        // Repair an in-flight request created by an older build.  The bridge
        // must rewrite this copy before it clears the durable project evidence.
        AnalysisJobStore.write(frozenRequestFile,requestWithObservation,ProjectStore.MAX_PROJECT_BYTES);
        check(AnalysisJobStore.request(files,observationJob.getString("id")).has("analysisRunObservation"),"Legacy frozen request fixture missing observation");
        AnalysisJobStore.clearRunObservation(files,observationJob.getString("id"));
        check(!read(frozenRequestFile).has("analysisRunObservation"),"Observation cleanup left stale evidence in request.json");
        check(!read(saved).has("analysisRunObservation"),"Fresh analysis left a stale run observation");
        File priorRevision=new File(AnalysisJobStore.project(files,projectId),".previous-revision.json");
        check(!AnalysisJobStore.read(priorRevision,ProjectStore.MAX_PROJECT_BYTES).getJSONObject("project").has("analysisRunObservation"),"Undo revision retained a stale run observation");
        check(AnalysisJobStore.status(files).getString("sourceSHA256").equals(AnalysisJobStore.hash(saved)),"Observation cleanup did not refresh the job source hash");
        JSONObject observationResult=read(saved).put("projectId",projectId).put("music",music).put("needAnalysis",false)
            .put("compiled",new JSONObject().put("sha256","observation-fixture"));
        AnalysisJobStore.complete(files,observationJob.getString("id"),observationResult.toString());
        check(!read(saved).has("analysisRunObservation"),"Completion restored a stale run observation");
        ProjectStore.save(projects,projectId,read(saved).put("needAnalysis",true).put("analysisRunObservation",observation));
        JSONObject changedBeforeClear=AnalysisJobStore.prepare(files,projectId,"2.2.2");
        ProjectStore.save(projects,projectId,read(saved).put("name","Changed before observation cleanup"));
        reject(()->AnalysisJobStore.clearRunObservation(files,changedBeforeClear.getString("id")));
        check(read(saved).has("analysisRunObservation"),"Observation cleanup overwrote a newer project edit");
        AnalysisJobStore.finish(files,changedBeforeClear.getString("id"),"cancelled","Finished observation cleanup tests");
        // Fresh analysis is a distinct cache lineage and its exact epoch must
        // survive an interrupted native-to-WASM recovery without trusting
        // project.json-provided execution fields.
        ProjectStore.save(projects,projectId,read(saved).put("needAnalysis","false").put("analysisExecutionMode","fresh").put("studioPcmSha256",studioDigest).put("studioRhythmSha256",studioDigest)
            .put("analysisRefreshEpoch","aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa").put("analysisEffectiveExecution","native-deux-v1"));
        JSONObject strictFresh=AnalysisJobStore.prepare(files,projectId,"2.2.5",true);
        JSONObject strictRequest=AnalysisJobStore.request(files,strictFresh.getString("id"));
        check(strictRequest.optBoolean("needAnalysis"),"Only a boolean false may skip analysis");
        check("fresh".equals(strictRequest.optString("analysisExecutionMode"))&&strictRequest.optString("analysisRefreshEpoch").matches("[a-f0-9-]{36}"),"Fresh request did not receive a trusted epoch");
        check(!strictRequest.has("analysisEffectiveExecution")&&!strictRequest.has("analysisNativeFallbackReason"),"Project data selected an untrusted native execution path");
        check(AnalysisJobStore.hash(originalAudio).equals(strictRequest.getString("studioPcmSha256"))&&rhythmDigest.equals(strictRequest.getString("studioRhythmSha256")),"Project selected a stale Studio digest");
        for(String key:new String[]{"studioPcmSha256","studioRhythmSha256"})studioDigestBinding(files,projectId,strictFresh,strictRequest,key,studioDigest);
        String strictEpoch=strictRequest.getString("analysisRefreshEpoch");
        check(AnalysisJobStore.markAnalysisWasmFallback(files,strictFresh.getString("id"),"native-deux-fallback"),"Native fallback marker was not persisted");
        JSONObject strictMarked=AnalysisJobStore.request(files,strictFresh.getString("id"));
        check("wasm-v1".equals(strictMarked.optString("analysisEffectiveExecution"))&&"native-deux-fallback".equals(strictMarked.optString("analysisNativeFallbackReason")),"Frozen WASM fallback lineage was incomplete");
        AnalysisJobStore.finish(files,strictFresh.getString("id"),"interrupted","Restart test");
        JSONObject strictResume=AnalysisJobStore.prepare(files,projectId,"2.2.5");
        JSONObject resumedRequest=AnalysisJobStore.request(files,strictResume.getString("id"));
        check("fresh".equals(resumedRequest.optString("analysisExecutionMode"))&&strictEpoch.equals(resumedRequest.optString("analysisRefreshEpoch")),"Interrupted fresh epoch was not resumed exactly");
        check("wasm-v1".equals(resumedRequest.optString("analysisEffectiveExecution"))&&"native-deux-fallback".equals(resumedRequest.optString("analysisNativeFallbackReason")),"Interrupted native fallback did not remain fenced to WASM");
        JSONObject tamperedRequest=read(new File(AnalysisJobStore.directory(files),"request.json")).put("analysisRefreshEpoch","bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb");
        AnalysisJobStore.write(new File(AnalysisJobStore.directory(files),"request.json"),tamperedRequest,ProjectStore.MAX_PROJECT_BYTES);
        reject(()->AnalysisJobStore.request(files,strictResume.getString("id")));
        AnalysisJobStore.finish(files,strictResume.getString("id"),"cancelled","Finished execution-lineage tests");
        nativeGameFallbackLineage(files,projects,projectId,saved);
        Files.delete(rhythmFile.toPath());
        JSONObject missing=AnalysisJobStore.prepare(files,projectId,"2.2.5"),missingRequest=AnalysisJobStore.request(files,missing.getString("id"));
        check(!missing.has("studioRhythmSha256")&&!missingRequest.has("studioRhythmSha256")&&missingRequest.has("studioPcmSha256"),"Missing rhythm WAV retained a digest or disabled the original audio digest");
        AnalysisJobStore.finish(files,missing.getString("id"),"cancelled","Finished optional rhythm tests");
        System.out.println("PASS: job ownership, monotonic progress, checkpoint reuse, cancellation, conflict preservation, durable completion, damaged checkpoint recovery, version/audio/settings identity, structured progress, crash recovery and stale observation cleanup");
    }

    static void studioDigestBinding(File files,String projectId,JSONObject job,JSONObject request,String key,String stale)throws Exception{
        String id=job.getString("id");
        File frozen=new File(AnalysisJobStore.directory(files),"request.json"),dir=AnalysisJobStore.project(files,projectId);
        JSONObject edited=new JSONObject(request.toString()).put(key,stale);
        AnalysisJobStore.write(frozen,edited,ProjectStore.MAX_PROJECT_BYTES);
        reject(()->AnalysisJobStore.request(files,id));
        reject(()->AnalysisJobStore.analysisIdentity(dir,projectId,edited));
        edited.remove(key);
        AnalysisJobStore.write(frozen,edited,ProjectStore.MAX_PROJECT_BYTES);
        reject(()->AnalysisJobStore.request(files,id));
        JSONObject legacy=new JSONObject(job.toString());legacy.remove(key);
        AnalysisJobStore.persist(files,legacy);
        check(!AnalysisJobStore.request(files,id).has(key)&&job.getString("analysisIdentity").equals(AnalysisJobStore.analysisIdentity(dir,projectId,edited)),"Legacy jobs must preserve their analysis identity without Studio reuse");
        AnalysisJobStore.write(frozen,request,ProjectStore.MAX_PROJECT_BYTES);
        reject(()->AnalysisJobStore.request(files,id));
        for(Object invalid:new Object[]{stale.toUpperCase(java.util.Locale.ROOT),stale.substring(1),JSONObject.NULL,42}){
            AnalysisJobStore.persist(files,legacy.put(key,invalid));
            AnalysisJobStore.write(frozen,edited.put(key,invalid),ProjectStore.MAX_PROJECT_BYTES);
            reject(()->AnalysisJobStore.request(files,id));
        }
        AnalysisJobStore.persist(files,job);
        AnalysisJobStore.write(frozen,request,ProjectStore.MAX_PROJECT_BYTES);
    }

    static void nativeGameFallbackLineage(File files,File projects,String projectId,File saved)throws Exception{
        final String version="native-game-lineage-test";
        File frozen=new File(AnalysisJobStore.directory(files),"request.json");
        String[][] valid={
            {"precision","native-deux-fallback","native-deux-v1"},
            {"balanced","native-mdx-fallback","native-mdx-v1"},
            {"precision","native-game-fallback","native-game-v1"},
            {"balanced","native-game-fallback","native-game-v1"},
            {"precision","native-game-fallback","native-deux-v1+native-game-v1"},
            {"precision","native-deux-fallback","native-deux-v1+native-game-v1"},
            {"balanced","native-game-fallback","native-mdx-v1+native-game-v1"},
            {"balanced","native-mdx-fallback","native-mdx-v1+native-game-v1"}
        };
        for(String[] row:valid){
            JSONObject project=read(saved),settings=project.optJSONObject("settings");if(settings==null)settings=new JSONObject();
            settings.put("analysisQuality",row[0]);
            ProjectStore.save(projects,projectId,project.put("settings",settings).put("needAnalysis",true)
                .put("analysisNativeAttemptedExecution","untrusted-project-value"));
            JSONObject job=AnalysisJobStore.prepare(files,projectId,version,true);String id=job.getString("id");
            check(!AnalysisJobStore.request(files,id).has("analysisNativeAttemptedExecution"),"Project selected native attempt identity");
            check(AnalysisJobStore.markAnalysisWasmFallback(files,id,row[1],row[2]),"Exact native fallback was not persisted");
            JSONObject request=AnalysisJobStore.request(files,id);
            check(row[2].equals(request.getString("analysisNativeAttemptedExecution"))
                &&row[2].equals(AnalysisJobStore.status(files).getString("analysisNativeAttemptedExecution")),"Exact native attempt not bound to both records");
            check(AnalysisJobStore.markAnalysisWasmFallback(files,id,row[1],row[2]),"Exact native fallback retry was not idempotent");
            final String different="native-game-v1".equals(row[2])?("balanced".equals(row[0])?"native-mdx-v1+native-game-v1":"native-deux-v1+native-game-v1"):"native-game-v1";
            reject(()->AnalysisJobStore.markAnalysisWasmFallback(files,id,"native-game-fallback",different));
            AnalysisJobStore.finish(files,id,"interrupted","Exact fallback resume test");
            JSONObject resume=AnalysisJobStore.prepare(files,projectId,version);String resumedId=resume.getString("id");
            check(row[2].equals(AnalysisJobStore.request(files,resumedId).getString("analysisNativeAttemptedExecution")),"Resume lost exact native attempt identity");
            AnalysisJobStore.finish(files,resumedId,"cancelled","Exact fallback fresh test");
            JSONObject fresh=AnalysisJobStore.prepare(files,projectId,version,true);String freshId=fresh.getString("id");
            check(!fresh.has("analysisEffectiveExecution")&&!fresh.has("analysisNativeFallbackReason")&&!fresh.has("analysisNativeAttemptedExecution"),"Fresh job kept a prior fallback");
            JSONObject clean=AnalysisJobStore.request(files,freshId);
            check(!clean.has("analysisEffectiveExecution")&&!clean.has("analysisNativeFallbackReason")&&!clean.has("analysisNativeAttemptedExecution"),"Fresh request kept a prior fallback");
            AnalysisJobStore.finish(files,freshId,"cancelled","Finished native attempt fixture");
        }
        JSONObject project=read(saved);project.getJSONObject("settings").put("analysisQuality","precision");
        ProjectStore.save(projects,projectId,project);
        JSONObject job=AnalysisJobStore.prepare(files,projectId,version,true);final String id=job.getString("id");
        for(String[] invalid:new String[][]{
            {"native-game-fallback","wasm-v1"},{"native-game-fallback","native-deux-v1"},
            {"native-deux-fallback","native-game-v1"},{"native-mdx-fallback","native-deux-v1+native-game-v1"},
            {"native-game-fallback","native-mdx-v1+native-game-v1"},{"native-mdx-fallback","native-mdx-v1"},
            {"unknown","native-game-v1"},{"native-game-fallback","native-game-v1+native-deux-v1"}
        })reject(()->AnalysisJobStore.markAnalysisWasmFallback(files,id,invalid[0],invalid[1]));
        reject(()->AnalysisJobStore.markAnalysisWasmFallback(files,id,"native-game-fallback"));
        reject(()->AnalysisJobStore.markAnalysisWasmFallback(files,id,"native-game-fallback",null));
        JSONObject pristine=AnalysisJobStore.request(files,id);
        AnalysisJobStore.write(frozen,new JSONObject(pristine.toString()).put("analysisNativeAttemptedExecution","native-game-v1"),ProjectStore.MAX_PROJECT_BYTES);
        reject(()->AnalysisJobStore.request(files,id));
        AnalysisJobStore.write(frozen,pristine,ProjectStore.MAX_PROJECT_BYTES);
        AnalysisJobStore.markAnalysisWasmFallback(files,id,"native-game-fallback","native-deux-v1+native-game-v1");
        JSONObject bound=AnalysisJobStore.request(files,id);
        JSONObject partial=new JSONObject(bound.toString());partial.remove("analysisNativeAttemptedExecution");
        AnalysisJobStore.write(frozen,partial,ProjectStore.MAX_PROJECT_BYTES);reject(()->AnalysisJobStore.request(files,id));
        AnalysisJobStore.write(frozen,new JSONObject(bound.toString()).put("analysisNativeAttemptedExecution","native-game-v1"),ProjectStore.MAX_PROJECT_BYTES);reject(()->AnalysisJobStore.request(files,id));
        AnalysisJobStore.write(frozen,new JSONObject(bound.toString()).put("analysisNativeFallbackReason","native-deux-fallback"),ProjectStore.MAX_PROJECT_BYTES);reject(()->AnalysisJobStore.request(files,id));
        // A job-first crash must not run with a partial request, but prepare can
        // reconstruct the exact trusted job marker after interruption.
        AnalysisJobStore.write(frozen,pristine,ProjectStore.MAX_PROJECT_BYTES);reject(()->AnalysisJobStore.request(files,id));
        AnalysisJobStore.finish(files,id,"interrupted","Native fallback publication boundary");
        JSONObject restored=AnalysisJobStore.prepare(files,projectId,version);String restoredId=restored.getString("id");
        check("native-deux-v1+native-game-v1".equals(AnalysisJobStore.request(files,restoredId).getString("analysisNativeAttemptedExecution")),"Partial-write recovery changed native execution");
        AnalysisJobStore.finish(files,restoredId,"cancelled","Legacy fallback test");
        JSONObject legacy=AnalysisJobStore.prepare(files,projectId,version,true);String legacyId=legacy.getString("id");
        AnalysisJobStore.markAnalysisWasmFallback(files,legacyId,"native-deux-fallback");
        JSONObject legacyJob=AnalysisJobStore.status(files),legacyRequest=read(frozen);
        legacyJob.remove("analysisNativeAttemptedExecution");legacyRequest.remove("analysisNativeAttemptedExecution");
        AnalysisJobStore.persist(files,legacyJob);AnalysisJobStore.write(frozen,legacyRequest,ProjectStore.MAX_PROJECT_BYTES);
        check(!AnalysisJobStore.request(files,legacyId).has("analysisNativeAttemptedExecution"),"Legacy separator fallback stopped being readable");
        AnalysisJobStore.finish(files,legacyId,"interrupted","Legacy fallback normalization");
        JSONObject normalized=AnalysisJobStore.prepare(files,projectId,version);String normalizedId=normalized.getString("id");
        check("native-deux-v1".equals(AnalysisJobStore.request(files,normalizedId).getString("analysisNativeAttemptedExecution")),"Legacy separator fallback did not normalize correctly");
        AnalysisJobStore.finish(files,normalizedId,"cancelled","Completed native GAME fallback lineage tests");
    }
}
