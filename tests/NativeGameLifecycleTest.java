package com.cyberbasslord.lightforge;

import android.content.Context;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.lang.reflect.Field;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Base64;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

/** Production task/guard/executor tests with a controlled model boundary, not inference evidence. */
public final class NativeGameLifecycleTest {
    private static final String JOB="12345678-1234-1234-1234-123456789abc",OTHER="22345678-1234-1234-1234-123456789abc";
    private static int checks;
    private static File root;
    private interface Checked {void run()throws Exception;}
    public static void main(String[] args)throws Exception {
        root=new File(args[0]);root.mkdirs();
        if(args.length==2){fatalRetirement(args[1].endsWith("throw"),args[1].startsWith("batch-"));System.out.println("PASS: native retirement failure blocks fallback until process restart");return;}
        ownershipAndBounds();invalidPcm();invalidNotes();successfulFreshPassages();stalledConstruction();failedConstruction();
        batchMetadata();successfulBatch();invalidBatchPcm();failedSecondPassage();invalidSecondPassage();cancelSecondPassage();batchWaitsForRetirement();
        quadAdmission();groupedUploads();successfulQuad();invalidFourthPassage();cancelFourthPassage();
        cancelRunning();terminalWaitsForRetirement();cancelDuringRetirement();sharedGate();closeQueued();queueRejection();closeUploading();symlinkStorage();
        System.out.println("PASS: "+checks+" production NativeGameTask lifecycle checks");
    }
    private static NativeGameTask task(String name)throws Exception {return new NativeGameTask(new Context(new File(root,name),new File(root,"assets")),JOB);}
    private static Object field(Object target,String name)throws Exception {Field value=target.getClass().getDeclaredField(name);value.setAccessible(true);return value.get(target);}
    private static NativeRuntimeGuard guard(NativeGameTask task)throws Exception {return (NativeRuntimeGuard)field(task,"runtimeGuard");}
    private static ExecutorService executor(NativeGameTask task)throws Exception {return (ExecutorService)field(task,"executor");}
    private static void require(boolean value,String message){if(!value)throw new AssertionError(message);checks++;}
    private static void rejected(Checked action,String message)throws Exception {try{action.run();throw new AssertionError(message);}catch(IOException expected){checks++;}}
    private static void prompt(Checked action,String message)throws Exception {
        ExecutorService executor=Executors.newSingleThreadExecutor();
        try{executor.submit(()->{try{action.run();}catch(Exception error){throw new RuntimeException(error);}}).get(1,TimeUnit.SECONDS);checks++;}
        catch(TimeoutException error){throw new AssertionError(message,error);}finally{executor.shutdownNow();}
    }
    private static void leaseBoundaries(NativeGameTask task){
        NativeGame.beforeConstruct=()->{try{require(guard(task).state()!=null,"durable lease precedes engine/library construction");require(NativeDeux.INFERENCE_GATE.availablePermits()==0,"engine construction owns shared gate");}catch(Exception error){throw new AssertionError(error);}};
        NativeGame.beforeClose=()->{try{require(guard(task).state()!=null,"native destruction retains crash lease");require(NativeDeux.INFERENCE_GATE.availablePermits()==0,"native destruction retains shared gate");}catch(Exception error){throw new AssertionError(error);}};
    }
    private static String upload(NativeGameTask task,int samples)throws Exception {
        String token=new JSONObject(task.begin(JOB,samples*4L,0,0xffffffffL)).getString("token");
        byte[] bytes=new byte[samples*4];
        for(int first=0;first<bytes.length;first+=65536){int size=Math.min(65536,bytes.length-first);task.append(JOB,token,Base64.getEncoder().encodeToString(java.util.Arrays.copyOfRange(bytes,first,first+size)));}
        return token;
    }
    private static String start(NativeGameTask task)throws Exception {String token=upload(task,4410);task.run(JOB,token);return token;}
    private static String descriptors()throws Exception {
        return new JSONArray().put(new JSONObject().put("samples",4410).put("language",4).put("seed",0xffffffffL))
            .put(new JSONObject().put("samples",4411).put("language",1).put("seed",2025)).toString();
    }
    private static String uploadBatch(NativeGameTask task,boolean invalidSecond)throws Exception {
        String token=new JSONObject(task.beginBatch(JOB,descriptors())).getString("token");
        ByteBuffer bytes=ByteBuffer.allocate((4410+4411)*4).order(ByteOrder.LITTLE_ENDIAN);
        for(int i=0;i<4410;i++)bytes.putFloat(.25f);
        for(int i=0;i<4411;i++)bytes.putFloat(invalidSecond&&i==4410?Float.NaN:-.75f);
        task.append(JOB,token,Base64.getEncoder().encodeToString(bytes.array()));return token;
    }
    private static String startBatch(NativeGameTask task)throws Exception {String token=uploadBatch(task,false);task.run(JOB,token);return token;}
    private static JSONObject terminal(NativeGameTask task,String token,String expected)throws Exception {
        long deadline=System.nanoTime()+TimeUnit.SECONDS.toNanos(10);
        while(System.nanoTime()<deadline){JSONObject state=new JSONObject(task.status(JOB,token));if(!"running".equals(state.getString("state"))){require(expected.equals(state.getString("state")),"expected "+expected+", got "+state);return state;}require(!state.has("notes"),"running status never exposes partial notes");Thread.sleep(5);}
        throw new AssertionError("Task did not publish terminal status");
    }
    private static void stopped(NativeGameTask task)throws Exception {
        task.close();require(executor(task).awaitTermination(10,TimeUnit.SECONDS),"executor retires");require(task.isRetired(),"retirement includes executor cleanup");
        require(guard(task).state()==null,"retired task has no crash lease");require(field(task,"engine")==null,"retired task has no engine");
        require(!((File)field(task,"jobDirectory")).exists(),"retired task has no passage storage");
        require(NativeGame.live.get()==0&&!NativeGame.closedDuringRun,"native resources retire without closing an active run");
        require(NativeDeux.INFERENCE_GATE.availablePermits()==1,"exactly one process gate permit survives");
        require(NativeGameTask.runtimeRetirementConfirmed(),"ordinary retirement releases process-wide admission");
    }
    private static void ownershipAndBounds()throws Exception {
        NativeGame.reset();NativeGameTask task=task("bounds");
        try{
            require(new JSONObject(task.availability(JOB)).getBoolean("available"),"availability works without model loading");
            require(NativeGame.constructed.get()==0,"availability does not construct native engine");
            rejected(()->task.availability(OTHER),"another owner obtained availability");
            for(long bytes:new long[]{0,1,3,5,NativeGameTask.MAX_INPUT_BYTES+4})rejected(()->task.begin(JOB,bytes,0,2025),"invalid geometry accepted");
            rejected(()->task.begin(JOB,4,-1,2025),"invalid language accepted");rejected(()->task.begin(JOB,4,5,2025),"invalid language accepted");
            rejected(()->task.begin(JOB,4,0,-1),"negative seed accepted");rejected(()->task.begin(JOB,4,0,0x100000000L),"oversized seed accepted");
            String token=new JSONObject(task.begin(JOB,8,4,0xffffffffL)).getString("token");
            rejected(()->task.begin(JOB,4,0,0),"parallel upload accepted");
            rejected(()->task.append(OTHER,token,"AAAAAA=="),"another owner appended");rejected(()->task.append(JOB,"wrong","AAAAAA=="),"stale token appended");
            rejected(()->task.append(JOB,token,""),"empty chunk accepted");rejected(()->task.append(JOB,token,"not base64!"),"invalid chunk accepted");
            rejected(()->task.append(JOB,token,Base64.getEncoder().encodeToString(new byte[65537])),"oversized chunk accepted");
            rejected(()->task.run(JOB,token),"incomplete input ran");
            task.append(JOB,token,"AAAAAA==");rejected(()->task.run(JOB,token),"partial input ran");
            task.cancel(OTHER,token);task.cancel(JOB,"wrong");require("uploading".equals(new JSONObject(task.status(JOB,token)).getString("state")),"stale cancellation is fenced");
            task.cancel(JOB,token);require(!new JSONObject(task.status(JOB,token)).has("notes"),"cancelled upload has no notes");
            task.releaseIdle(JOB);rejected(()->task.status(JOB,token),"released token retained authority");
            String maximum=new JSONObject(task.begin(JOB,NativeGameTask.MAX_INPUT_BYTES,0,0)).getString("token");task.cancel(JOB,maximum);
        }finally{stopped(task);}
    }
    private static void invalidPcm()throws Exception {
        NativeGame.reset();NativeGameTask task=task("invalid-pcm");
        try{String token=new JSONObject(task.begin(JOB,4,0,2025)).getString("token");byte[] raw=ByteBuffer.allocate(4).order(ByteOrder.LITTLE_ENDIAN).putFloat(Float.NaN).array();task.append(JOB,token,Base64.getEncoder().encodeToString(raw));task.run(JOB,token);
            JSONObject state=terminal(task,token,"failed");require(!state.has("notes"),"nonfinite PCM never exposes notes");require(NativeGame.constructed.get()==0,"nonfinite PCM fails before native loading");require(field(task,"input")==null,"invalid PCM is removed");
        }finally{stopped(task);}
    }
    private static void invalidNotes()throws Exception {
        NativeGame.reset();NativeGame.invalidNotes=true;NativeGameTask task=task("invalid-notes");leaseBoundaries(task);
        try{String token=start(task);JSONObject state=terminal(task,token,"failed");require(!state.has("notes"),"invalid result never leaks notes");require(NativeGame.closed.get()==1,"invalid-result engine is retired");}
        finally{stopped(task);}
    }
    private static void batchMetadata()throws Exception {
        NativeGame.reset();NativeGameTask task=task("batch-bounds");
        try {
            JSONObject capability=new JSONObject(task.availability(JOB));
            require("native-game-pair-v1".equals(capability.getString("batchProtocol"))&&capability.getInt("maxBatchPassages")==2&&
                capability.getLong("maxBatchInputBytes")==5644800,"bounded pair capability is explicit");
            String object="{\"samples\":4410,\"language\":0,\"seed\":2025}";
            String good="["+object+","+object+"]";
            for(String invalid:new String[]{null,"",object,"[]","["+object+"]","["+object+","+object+","+object+"]",
                    good+" trailing",good.replace("4410","0"),good.replace("4410","705601"),good.replace("4410","1.5"),
                    good.replace("4410","\"4410\""),good.replace("4410","true"),good.replace("4410","null"),
                    good.replace("4410","1e3"),good.replace("2025","-1"),good.replace("2025","4294967296"),
                    good.replace("2025","999999999999999999999999"),good.replace("\"language\":0","\"language\":5"),
                    good.replace("\"seed\":2025","\"samples\":4410"),good.replace("2025}","2025,\"extra\":0}"),
                    good.replace('"','\''),good.replace("{\"samples\"","{samples"),good+String.join("",java.util.Collections.nCopies(1025," "))}) {
                rejected(()->task.beginBatch(JOB,invalid),"malformed batch metadata accepted");
            }
            rejected(()->task.beginBatch(OTHER,good),"another owner began a batch");
            String token=new JSONObject(task.beginBatch(JOB," \n[ {\"seed\":4294967295,\"samples\":1,\"language\":4}, "+object+"]\t")).getString("token");
            JSONObject status=new JSONObject(task.status(JOB,token));
            require(status.getJSONArray("passages").length()==2&&!status.has("samples")&&!status.has("notes"),"upload status binds two separate descriptors without notes");
            require(status.getJSONArray("passages").getJSONObject(0).getLong("seed")==0xffffffffL,"descriptor key ordering preserves uint32 seed");
            rejected(()->task.begin(JOB,4,0,0),"unary replacement overlapped batch upload");
            task.cancel(JOB,token);task.releaseIdle(JOB);
            String unary=new JSONObject(task.begin(JOB,4,0,2025)).getString("token");
            require(!new JSONObject(task.status(JOB,unary)).has("batchProtocol"),"unary status remains unchanged after a batch");task.cancel(JOB,unary);
            String maximum="[{\"samples\":705600,\"language\":0,\"seed\":0},{\"samples\":705600,\"language\":4,\"seed\":4294967295}]";
            task.releaseIdle(JOB);String limit=new JSONObject(task.beginBatch(JOB,maximum)).getString("token");
            require((Long)field(task,"expectedBytes")==5644800L,"pair accepts exactly the maximum concatenated input");task.cancel(JOB,limit);
        }finally{stopped(task);}
    }
    private static void successfulBatch()throws Exception {
        NativeGame.reset();NativeGameTask task=task("batch-success");leaseBoundaries(task);
        try {
            String token=startBatch(task);JSONObject state=terminal(task,token,"completed");
            require(state.getInt("completedPasses")==2,"one retired pair counts two completed passages");
            require("native-game-pair-v1".equals(state.getString("batchProtocol"))&&state.getJSONArray("passages").getJSONObject(1).getInt("samples")==4411,"pair identity and order survive completion");
            require(state.getJSONArray("notes").length()==2&&state.getJSONArray("notes").getJSONArray(0).getJSONObject(0).getDouble("midi")==60.123456789&&
                state.getJSONArray("notes").getJSONArray(1).getJSONObject(0).getDouble("midi")==61.123456789,"both unrounded note lists remain independent and ordered");
            require(NativeGame.constructed.get()==1&&NativeGame.closed.get()==1&&NativeGame.runs.get()==2,"pair shares one fresh engine while executing both independent passages");
            require(NativeGame.lastPcm[0].length==4410&&NativeGame.lastPcm[1].length==4411&&NativeGame.lastPcm[0][4409]==.25f&&NativeGame.lastPcm[1][0]==-.75f,"LE PCM is split at the exact declared sample boundary");
            require(NativeGame.lastLanguages[0]==4&&NativeGame.lastLanguages[1]==1&&NativeGame.lastSeeds[0]==0xffffffffL&&NativeGame.lastSeeds[1]==2025,"each original language/seed is independent");
            require(guard(task).state()==null&&NativeGame.live.get()==0&&NativeDeux.INFERENCE_GATE.availablePermits()==1,"pair publishes after complete JNI and lease/gate retirement");
        }finally{stopped(task);}
        require(AppDiagnostics.profileSummaries.size()==1&&AppDiagnostics.profileSummaries.get(0).contains("batchPassages=2"),"one pair produces one explicit bounded profile");
    }
    private static String quadDescriptors()throws Exception {
        JSONArray result=new JSONArray();
        for(int i=0;i<4;i++)result.put(new JSONObject().put("samples",705600).put("language",i+1).put("seed",0xffffffffL-i));
        return result.toString();
    }
    private static void quadAdmission()throws Exception {
        NativeGame.reset();NativeGameTask task=task("quad-admission");
        try{
            JSONObject limited=new JSONObject(task.availability(JOB));
            require(!limited.has("quadProtocol")&&!limited.has("maxQuadPassages")&&!limited.has("maxQuadInputBytes"),"four passages require headroom");
            String quad=quadDescriptors();
            NativeGame.budget=8;
            require(new JSONObject(task.beginBatch(JOB,quad)).getBoolean("retryPairs"),"unadvertised capability cannot be used");
            JSONObject capability=new JSONObject(task.availability(JOB));
            require("native-game-quad-v1".equals(capability.getString("quadProtocol"))&&capability.getInt("maxQuadPassages")==4&&
                    capability.getLong("maxQuadInputBytes")==11289600L,"full-size four-passage capability");
            require("native-game-pair-v1".equals(capability.getString("batchProtocol"))&&capability.getLong("maxBatchInputBytes")==5644800L,
                    "pair capability remains unchanged");
            NativeGame.budget=4;
            rejected(()->task.beginBatch(OTHER,quad),"stale owner received retry");
            rejected(()->task.beginBatch(JOB,quad.replaceFirst("705600","705599")),"short context accepted in four-passage request");
            rejected(()->task.beginBatch(JOB,quad.replace("4294967292","4294967296")),"invalid fourth seed accepted");
            rejected(()->task.beginBatch(JOB,quad.replace("4294967292","2.5")),"noninteger fourth seed accepted");
            JSONObject retry=new JSONObject(task.beginBatch(JOB,quad));
            require(retry.length()==1&&retry.getBoolean("retryPairs")&&field(task,"token")==null&&field(task,"input")==null&&
                    guard(task).state()==null&&NativeGame.constructed.get()==0,"recheck declines without a token, PCM or native lease");
            for(int i=1;i<=2;i++){
                String token=startBatch(task);
                require(terminal(task,token,"completed").getInt("completedPasses")==2*i,"pairs still run after a headroom change");
                task.releaseIdle(JOB);
            }
        }finally{stopped(task);}
    }
    private static void groupedUploads()throws Exception {
        NativeGame.reset();NativeGameTask task=task("grouped-input");
        try{
            require(!new JSONObject(task.availability(JOB)).has("maxPcmGroupBytes"),"low memory keeps the small transport");
            String denied=new JSONObject(task.begin(JOB,4,0,1)).getString("token");
            rejected(()->task.appendGroup(JOB,denied,"AAAAAA=="),"unadvertised group accepted");
            task.cancel(JOB,denied);task.releaseIdle(JOB);
            NativeGame.budget=8;
            int max=new JSONObject(task.availability(JOB)).getInt("maxPcmGroupBytes");
            require(max==262128,"bounded grouped transfer");
            String token=new JSONObject(task.beginBatch(JOB,quadDescriptors())).getString("token");
            rejected(()->task.appendGroup(OTHER,token,"AAAAAA=="),"other owner appended group");
            rejected(()->task.appendGroup(JOB,denied,"AAAAAA=="),"stale group accepted");
            rejected(()->task.appendGroup(JOB,token,"AAAA"),"partial float accepted");
            rejected(()->task.appendGroup(JOB,token,Base64.getEncoder().encodeToString(new byte[max+4])),"oversized group accepted");
            int groups=0;
            for(int passage=0;passage<4;passage++){
                ByteBuffer chunk=ByteBuffer.allocate(max).order(ByteOrder.LITTLE_ENDIAN);
                for(int first=0;first<705600;first+=max/4){
                    chunk.clear();
                    int end=Math.min(705600,first+max/4);
                    for(int i=first;i<end;i++)chunk.putFloat((passage*705600+i)*.000000125f);
                    task.appendGroup(JOB,token,Base64.getEncoder().encodeToString(java.util.Arrays.copyOf(chunk.array(),chunk.position())));
                    groups++;
                }
            }
            require(groups==44,"eleven uploads per complete context");
            rejected(()->task.appendGroup(JOB,token,"AAAAAA=="),"extra group accepted");
            task.run(JOB,token);terminal(task,token,"completed");
            for(int passage=0;passage<4;passage++)for(int i=0;i<705600;i++)
                if(NativeGame.lastPcm[passage][i]!=(passage*705600+i)*.000000125f)throw new AssertionError("grouped PCM changed");
            rejected(()->task.appendGroup(JOB,token,"AAAAAA=="),"retired group accepted");
        }finally{stopped(task);}
    }
    private static String startQuad(NativeGameTask task)throws Exception {
        NativeGame.budget=8;task.availability(JOB);
        JSONObject state=new JSONObject(task.beginBatch(JOB,quadDescriptors()));
        require("native-game-quad-v1".equals(state.getString("batchProtocol"))&&state.getJSONArray("passages").length()==4&&
                (Long)field(task,"expectedBytes")==11289600L,"four full contexts share one bounded upload");
        String token=state.getString("token");
        rejected(()->task.beginBatch(JOB,descriptors()),"pair overwrote four-passage upload");
        ByteBuffer chunk=ByteBuffer.allocate(44100).order(ByteOrder.LITTLE_ENDIAN);
        for(int passage=0;passage<4;passage++){
            chunk.clear();while(chunk.hasRemaining())chunk.putFloat((passage+1)*.125f);
            String encoded=Base64.getEncoder().encodeToString(chunk.array());
            for(int i=0;i<64;i++)task.append(JOB,token,encoded);
        }
        task.run(JOB,token);return token;
    }
    private static void successfulQuad()throws Exception {
        NativeGame.reset();NativeGameTask task=task("quad-success");leaseBoundaries(task);
        try{
            JSONObject result=terminal(task,startQuad(task),"completed");
            require(result.getInt("completedPasses")==4&&"native-game-quad-v1".equals(result.getString("batchProtocol"))&&
                    result.getJSONArray("notes").length()==4,"four complete ordered results");
            for(int i=0;i<4;i++){
                require(NativeGame.lastPcm[i].length==705600&&NativeGame.lastPcm[i][0]==(i+1)*.125f&&
                        NativeGame.lastPcm[i][705599]==(i+1)*.125f,"exact PCM split for context "+i);
                require(NativeGame.lastSeeds[i]==0xffffffffL-i&&NativeGame.lastLanguages[i]==i+1,"ordered seeds and languages");
                require(result.getJSONArray("notes").getJSONArray(i).getJSONObject(0).getDouble("midi")==60.123456789+i,"unrounded ordered notes");
            }
            require(NativeGame.constructed.get()==1&&NativeGame.runs.get()==4&&NativeGame.closed.get()==1&&guard(task).state()==null&&
                    NativeDeux.INFERENCE_GATE.availablePermits()==1&&field(task,"input")==null,"one engine and complete retirement before publication");
        }finally{stopped(task);}
        require(AppDiagnostics.profileSummaries.size()==1&&AppDiagnostics.profileSummaries.get(0).contains("batchPassages=4"),"single four-passage summary");
    }
    private static void invalidFourthPassage()throws Exception {
        NativeGame.reset();NativeGame.invalidFourthNotes=true;NativeGameTask task=task("quad-invalid");
        try{
            JSONObject result=terminal(task,startQuad(task),"failed");
            require(!result.has("notes")&&result.getInt("completedPasses")==0,"bad fourth result discards all notes");
        }finally{stopped(task);}
    }
    private static void cancelFourthPassage()throws Exception {
        NativeGame.reset();NativeGame.blockFourth=true;NativeGameTask task=task("quad-cancel");leaseBoundaries(task);
        try{
            String token=startQuad(task);require(NativeGame.fourthEntered.await(5,TimeUnit.SECONDS),"fourth context reached");
            require(NativeGame.runs.get()==3&&!new JSONObject(task.status(JOB,token)).has("notes"),"first three results stay private");
            prompt(()->task.cancel(JOB,token),"fourth passage cancellation blocked");
            JSONObject state=terminal(task,token,"cancelled");
            require(!state.has("notes")&&state.getInt("completedPasses")==0&&NativeGame.closed.get()==1,"cancelled batch publishes no results");
        }finally{stopped(task);}
    }
    private static void invalidBatchPcm()throws Exception {
        NativeGame.reset();NativeGameTask task=task("batch-invalid-pcm");
        try{String token=uploadBatch(task,true);task.run(JOB,token);JSONObject state=terminal(task,token,"failed");
            require(!state.has("notes")&&NativeGame.constructed.get()==0,"invalid second PCM is rejected before ANY native setup");}
        finally{stopped(task);}
    }
    private static void failedSecondPassage()throws Exception {
        NativeGame.reset();NativeGame.failSecond=true;NativeGameTask task=task("batch-second-failure");leaseBoundaries(task);
        try{String token=startBatch(task);JSONObject state=terminal(task,token,"failed");require(!state.has("notes")&&state.getInt("completedPasses")==0,"second inference failure publishes neither passage");require(NativeGame.closed.get()==1,"failed pair engine retires");}
        finally{stopped(task);}
    }
    private static void invalidSecondPassage()throws Exception {
        NativeGame.reset();NativeGame.invalidSecondNotes=true;NativeGameTask task=task("batch-second-invalid");
        try{String token=startBatch(task);JSONObject state=terminal(task,token,"failed");require(!state.has("notes")&&state.getInt("completedPasses")==0,"second invalid note list publishes neither passage");}
        finally{stopped(task);}
    }
    private static void cancelSecondPassage()throws Exception {
        NativeGame.reset();NativeGame.blockSecond=true;NativeGameTask task=task("batch-second-cancel");leaseBoundaries(task);String token=startBatch(task);
        try{require(NativeGame.secondEntered.await(5,TimeUnit.SECONDS),"second original passage entered");
            JSONObject running=new JSONObject(task.status(JOB,token));require("running".equals(running.getString("state"))&&!running.has("notes"),"first notes remain private during second inference");
            prompt(()->task.cancel(JOB,token),"pair cancellation blocks");JSONObject state=terminal(task,token,"cancelled");require(!state.has("notes")&&state.getInt("completedPasses")==0,"cancelled pair publishes neither passage");}
        finally{NativeGame.secondAllowed.countDown();stopped(task);}
    }
    private static void batchWaitsForRetirement()throws Exception {
        NativeGame.reset();NativeGame.blockClose=true;NativeGameTask task=task("batch-retirement");leaseBoundaries(task);String token=startBatch(task);
        try{require(NativeGame.closeEntered.await(5,TimeUnit.SECONDS),"pair destruction entered");
            JSONObject state=new JSONObject(task.status(JOB,token));require("running".equals(state.getString("state"))&&!state.has("notes"),"both prepared note lists remain private during retirement");
            require(NativeDeux.INFERENCE_GATE.availablePermits()==0&&guard(task).state()!=null,"pair retains gate and lease during destruction");
            rejected(()->task.beginBatch(JOB,descriptors()),"replacement pair overlapped retirement");
            NativeGame.closeAllowed.countDown();terminal(task,token,"completed");}
        finally{NativeGame.closeAllowed.countDown();stopped(task);}
    }
    private static void successfulFreshPassages()throws Exception {
        NativeGame.reset();NativeGameTask task=task("success");leaseBoundaries(task);
        try{
            String first=start(task);JSONObject state=terminal(task,first,"completed");
            require(state.getJSONArray("notes").length()==1,"complete unrounded notes are returned inline");require(state.getJSONArray("notes").getJSONObject(0).getDouble("midi")==60.123456789,"pitch is never rounded");
            require(state.getLong("seed")==0xffffffffL&&state.getLong("samples")==4410,"input settings are bound to completion");
            require(guard(task).state()==null&&NativeGame.live.get()==0&&NativeDeux.INFERENCE_GATE.availablePermits()==1,"completion follows native and lease/gate retirement");
            require(field(task,"input")==null,"successful PCM is removed before completion");
            task.cancel(JOB,first);require("completed".equals(new JSONObject(task.status(JOB,first)).getString("state")),"late cancellation cannot rewrite completed evidence");
            task.releaseIdle(JOB);String second=start(task);terminal(task,second,"completed");
            rejected(()->task.status(JOB,first),"old passage status survived replacement");
            require(NativeGame.constructed.get()==2&&NativeGame.closed.get()==2,"every passage owns a fresh retired engine");
            require(new JSONObject(task.status(JOB,second)).getInt("completedPasses")==2,"completed count survives idle release");
        }finally{stopped(task);}
        require(AppDiagnostics.profileSummaries.size()==2,"each retired passage emits one durable summary");
        for(String summary:AppDiagnostics.profileSummaries){
            require(summary.startsWith("native-game-v1 schema=native-game-profile-v1")&&summary.contains("outcome=completed"),"completed native route remains explicit");
            require(!summary.contains(JOB)&&!summary.contains("60.123")&&!summary.contains("seed="),"profile excludes owner identity, notes and seed");
        }
    }
    private static void stalledConstruction()throws Exception {
        NativeGame.reset();NativeGame.blockCreate=true;NativeGameTask task=task("construct");leaseBoundaries(task);String token=start(task);
        try{require(NativeGame.createEntered.await(5,TimeUnit.SECONDS),"engine construction entered");prompt(()->task.status(JOB,token),"status blocked on native construction");prompt(()->task.cancel(JOB,token),"cancel blocked on native construction");prompt(task::close,"shutdown blocked on native construction");require(!task.isRetired(),"constructing engine is not retired");}
        finally{NativeGame.createAllowed.countDown();stopped(task);}
        require(NativeGame.runs.get()==0&&NativeGame.closed.get()==1,"cancelled constructor is retired without inference");
    }
    private static void failedConstruction()throws Exception {
        NativeGame.reset();NativeGame.failCreate=true;NativeGameTask task=task("failed-construction");leaseBoundaries(task);
        try{String token=start(task);terminal(task,token,"failed");require(guard(task).state()==null,"failed constructor clears lease");}
        finally{stopped(task);}
    }
    private static void cancelRunning()throws Exception {
        NativeGame.reset();NativeGame.blockRun=true;NativeGameTask task=task("cancel-run");leaseBoundaries(task);String token=start(task);
        try{require(NativeGame.runEntered.await(5,TimeUnit.SECONDS),"native execution entered");prompt(()->task.cancel(JOB,token),"active cancellation blocked");JSONObject state=terminal(task,token,"cancelled");require(!state.has("notes")&&state.getInt("completedPasses")==0,"cancelled pass has no completed result");require(NativeGame.cancellations.get()>0,"active native execution is terminated");}
        finally{NativeGame.runAllowed.countDown();stopped(task);}
    }
    private static void terminalWaitsForRetirement()throws Exception {
        NativeGame.reset();NativeGame.blockClose=true;NativeGameTask task=task("retirement");leaseBoundaries(task);
        BlockingQueue<String> wakes=new LinkedBlockingQueue<>();
        task.onCompletion(value->{
            wakes.add(Thread.holdsLock(task)?"locked":value);
            throw new IllegalStateException("WebView unavailable");
        });
        String token=start(task);
        try{require(NativeGame.closeEntered.await(5,TimeUnit.SECONDS),"native destruction entered");JSONObject state=new JSONObject(task.status(JOB,token));require("running".equals(state.getString("state"))&&!state.has("notes"),"prepared notes stay private during retirement");
            require(guard(task).state()!=null&&NativeDeux.INFERENCE_GATE.availablePermits()==0,"blocked destructor retains lease and gate");
            require(!NativeGameTask.runtimeRetirementConfirmed(),"a replacement service cannot start WASM while native destruction is pending");
            rejected(()->task.releaseIdle(JOB),"release overlapped retirement");rejected(()->task.begin(JOB,4,0,0),"replacement overlapped retirement");
            require(wakes.isEmpty(),"GAME wake arrived before native destruction");
            NativeGame.closeAllowed.countDown();
            require(token.equals(wakes.poll(5,TimeUnit.SECONDS)),"GAME wake must be outside the bridge monitor");
            require(task.ownsToken(token)&&!task.ownsToken(OTHER),"only the current GAME token can wake");
            terminal(task,token,"completed");
            task.releaseIdle(JOB);require(!task.ownsToken(token),"released GAME token remained live");
        }finally{NativeGame.closeAllowed.countDown();stopped(task);}
    }
    private static void cancelDuringRetirement()throws Exception {
        NativeGame.reset();NativeGame.blockClose=true;NativeGameTask task=task("cancel-retirement");leaseBoundaries(task);
        BlockingQueue<String> wakes=new LinkedBlockingQueue<>();task.onCompletion(wakes::add);
        String token=start(task);
        try{require(NativeGame.closeEntered.await(5,TimeUnit.SECONDS),"cancel test reaches destruction");prompt(()->task.cancel(JOB,token),"cancellation blocks on destruction");NativeGame.closeAllowed.countDown();JSONObject state=terminal(task,token,"cancelled");require(!state.has("notes"),"late cancellation discards prepared notes");}
        finally{NativeGame.closeAllowed.countDown();stopped(task);}
        require(wakes.isEmpty()&&!task.ownsToken(token),"cancelled GAME worker sent a stale wake");
    }
    private static void sharedGate()throws Exception {
        NativeGame.reset();NativeDeux.INFERENCE_GATE.acquire();NativeGameTask task=task("gate");String token=start(task);
        try{require(!NativeGame.createEntered.await(350,TimeUnit.MILLISECONDS),"waiting GAME task cannot load an engine");require(guard(task).state()==null,"gate waiter cannot overwrite another native lease");prompt(()->task.cancel(JOB,token),"gate-wait cancellation blocks");}
        finally{NativeDeux.INFERENCE_GATE.release();}
        try{terminal(task,token,"cancelled");require(NativeGame.constructed.get()==0,"cancelled waiter never constructs native engine");}finally{stopped(task);}
    }
    private static void closeQueued()throws Exception {
        NativeGame.reset();NativeGameTask task=task("queued");CountDownLatch entered=new CountDownLatch(1),allowed=new CountDownLatch(1);
        executor(task).execute(()->{entered.countDown();NativeGame.await(allowed);});require(entered.await(5,TimeUnit.SECONDS),"queued-work barrier entered");start(task);
        try{require(!NativeGameTask.runtimeRetirementConfirmed(),"queued native worker fences replacement service admission");prompt(task::close,"queued shutdown blocks");require(!task.isRetired(),"queued cleanup is not already retired");}
        finally{allowed.countDown();stopped(task);}
        require(NativeGame.constructed.get()==0,"closed queued task never initializes native runtime");
    }
    private static void closeUploading()throws Exception {
        NativeGame.reset();NativeGameTask task=task("upload-close");task.begin(JOB,4,0,0);stopped(task);task.close();
        require(NativeGame.constructed.get()==0,"closing upload does not allocate native engine");
        rejected(()->task.begin(JOB,4,0,0),"closed task accepted input");
    }
    private static void queueRejection()throws Exception {
        NativeGame.reset();NativeGameTask task=task("rejected-queue");ExecutorService rejected=executor(task);rejected.shutdown();String token=upload(task,4410);
        try {
            try{task.run(JOB,token);throw new AssertionError("Rejected executor accepted work");}catch(RejectedExecutionException expected){checks++;}
            require(NativeGameTask.runtimeRetirementConfirmed(),"failed queue submission releases its process-wide reservation");
            require("failed".equals(new JSONObject(task.status(JOB,token)).getString("state")),"rejected queue exposes no active or completed work");
            require(!((Boolean)field(task,"workerActive"))&&field(task,"input")==null,"rejected queue drops only unowned PCM and worker state");
            require(NativeGame.constructed.get()==0&&guard(task).state()==null,"rejected queue never touches native resources");
        } finally {
            // Replace only the test-controlled stopped executor so ordinary
            // asynchronous close can exercise its normal storage cleanup path.
            Field slot=NativeGameTask.class.getDeclaredField("executor");slot.setAccessible(true);slot.set(task,Executors.newSingleThreadExecutor());stopped(task);
        }
    }
    private static void symlinkStorage()throws Exception {
        File outside=new File(root,"outside"),contextRoot=new File(root,"symlink-root");outside.mkdirs();
        Context context=new Context(contextRoot,new File(root,"assets"));
        java.nio.file.Files.createSymbolicLink(new File(context.getCacheDir(),"native-game-passages").toPath(),outside.toPath());
        rejected(()->new NativeGameTask(context,JOB),"symlinked passage root accepted");require(outside.list().length==0,"symlink target was not touched");
        Context jobContext=new Context(new File(root,"symlink-job"),new File(root,"assets"));File cacheRoot=new File(jobContext.getCacheDir(),"native-game-passages");cacheRoot.mkdir();
        java.nio.file.Files.createSymbolicLink(new File(cacheRoot,JOB).toPath(),outside.toPath());
        rejected(()->new NativeGameTask(jobContext,JOB),"symlinked job directory accepted");require(outside.list().length==0,"job symlink target was not touched");
        rejected(()->new NativeGameTask(new Context(new File(root,"invalid-owner"),outside),"------------------------------------"),"non-UUID owner accepted");
    }
    private static void fatalRetirement(boolean throwFromClose,boolean batch)throws Exception {
        NativeGame.reset();NativeGame.failClose=throwFromClose;NativeGame.unconfirmedClose=!throwFromClose;
        NativeGameTask task=task("fatal-retirement");leaseBoundaries(task);String token=batch?startBatch(task):start(task);
        JSONObject state=terminal(task,token,"retirement-failed");
        require(!state.has("notes")&&state.getInt("completedPasses")==0,"failed destructor never publishes completed notes");
        require(guard(task).state()!=null&&NativeDeux.INFERENCE_GATE.availablePermits()==0,"unknown native retirement retains durable lease and process gate");
        require(!NativeGameTask.runtimeRetirementConfirmed(),"unknown native handles poison process-wide admission");
        require(field(task,"engine")!=null&&NativeGame.live.get()==1,"unknown engine ownership is not discarded");
        rejected(()->task.releaseIdle(JOB),"unknown retirement allowed fallback release");
        rejected(()->task.begin(JOB,4,0,0),"unknown retirement allowed another passage");
        rejected(()->task.beginBatch(JOB,descriptors()),"unknown retirement allowed another pair");
        rejected(()->task.availability(JOB),"unknown retirement advertised availability");
        task.cancel(JOB,token);require("retirement-failed".equals(new JSONObject(task.status(JOB,token)).getString("state")),"late cancellation cannot hide unknown retirement");
        prompt(task::close,"closing an unconfirmed engine blocked");
        require(executor(task).awaitTermination(5,TimeUnit.SECONDS),"fatal worker executor finishes without losing native ownership fence");
        require(!task.isRetired(),"executor termination is not native retirement proof");
        require(guard(task).state()!=null&&NativeDeux.INFERENCE_GATE.availablePermits()==0,"shutdown cannot erase unknown native lease/gate");
        NativeGameTask replacement=task("replacement-after-fatal");
        try{rejected(()->replacement.begin(JOB,4,0,0),"replacement task bypassed process poison");rejected(()->replacement.availability(JOB),"replacement availability bypassed process poison");}
        finally{replacement.close();require(executor(replacement).awaitTermination(5,TimeUnit.SECONDS),"unused replacement executor retires");}
    }
}

/** Only the model boundary is replaced; task, guard, ownership and executor are production code. */
final class NativeGame implements AutoCloseable {
    static final String MODEL_ID="game-large-1.0.3-lightforge-1";
    interface Listener {void update(double progress,String message);}
    interface Cancellation {boolean cancelled();}
    static final AtomicInteger constructed=new AtomicInteger(),runs=new AtomicInteger(),closed=new AtomicInteger(),live=new AtomicInteger(),cancellations=new AtomicInteger();
    static volatile boolean blockCreate,failCreate,blockRun,blockClose,failClose,unconfirmedClose,invalidNotes,closedDuringRun,
        blockSecond,failSecond,invalidSecondNotes,blockFourth,invalidFourthNotes;
    static volatile float[][] lastPcm;static volatile int[] lastLanguages;static volatile long[] lastSeeds;
    static volatile Runnable beforeConstruct,beforeClose;
    static CountDownLatch createEntered,createAllowed,runEntered,runAllowed,closeEntered,closeAllowed,secondEntered,secondAllowed,fourthEntered;
    static volatile int budget;
    private volatile boolean cancelled,running;
    private boolean retired;
    static int inferenceThreads(){return 4;}
    static int deviceThreads(Context context){return budget;}
    NativeGame(Context context)throws Exception {
        if(beforeConstruct!=null)beforeConstruct.run();constructed.incrementAndGet();createEntered.countDown();
        if(blockCreate)await(createAllowed);if(failCreate)throw new IOException("Controlled creation failure");live.incrementAndGet();
    }
    static void reset(){
        if(live.get()!=0||NativeDeux.INFERENCE_GATE.availablePermits()!=1)throw new AssertionError("Previous native boundary leaked");
        constructed.set(0);runs.set(0);closed.set(0);cancellations.set(0);blockCreate=failCreate=blockRun=blockClose=failClose=unconfirmedClose=invalidNotes=closedDuringRun=false;
        blockSecond=failSecond=invalidSecondNotes=blockFourth=invalidFourthNotes=false;lastPcm=null;lastLanguages=null;lastSeeds=null;budget=4;
        AppDiagnostics.profileSummaries.clear();
        beforeConstruct=beforeClose=null;createEntered=new CountDownLatch(1);createAllowed=new CountDownLatch(1);runEntered=new CountDownLatch(1);runAllowed=new CountDownLatch(1);closeEntered=new CountDownLatch(1);closeAllowed=new CountDownLatch(1);
        secondEntered=new CountDownLatch(1);secondAllowed=new CountDownLatch(1);fourthEntered=new CountDownLatch(1);
    }
    static void await(CountDownLatch latch){try{if(!latch.await(10,TimeUnit.SECONDS))throw new AssertionError("Controlled native boundary timed out");}catch(InterruptedException error){Thread.currentThread().interrupt();throw new AssertionError(error);}}
    JSONArray predict(float[] pcm,int language,long seed,Listener listener,Cancellation cancellation,NativeGameProfile profile)throws Exception {
        running=true;runs.incrementAndGet();runEntered.countDown();
        try{while(blockRun&&!runAllowed.await(10,TimeUnit.MILLISECONDS)){if(cancelled||cancellation.cancelled())throw new InterruptedIOException("Controlled cancellation");}
            if(cancelled||cancellation.cancelled())throw new InterruptedIOException("Controlled cancellation");
            listener.update(.5,"Do not expose model text");
            return new JSONArray().put(new JSONObject().put("start",0).put("end",invalidNotes?17:.08).put("midi",60.123456789));
        }finally{running=false;}
    }
    JSONArray predictBatch(float[][] pcm,int[] languages,long[] seeds,Listener listener,Cancellation cancellation,NativeGameProfile profile)throws Exception {
        lastPcm=pcm;lastLanguages=languages.clone();lastSeeds=seeds.clone();JSONArray result=new JSONArray();
        for(int i=0;i<pcm.length;i++) {
            if(i==1) {
                secondEntered.countDown();
                while(blockSecond&&!secondAllowed.await(10,TimeUnit.MILLISECONDS))if(cancelled||cancellation.cancelled())throw new InterruptedIOException("Controlled pair cancellation");
                if(cancelled||cancellation.cancelled())throw new InterruptedIOException("Controlled pair cancellation");
                if(failSecond)throw new IOException("Controlled second-passage failure");
            }
            if(i==3&&blockFourth){
                fourthEntered.countDown();
                while(!cancelled&&!cancellation.cancelled())Thread.sleep(10);
                throw new InterruptedIOException("Controlled fourth passage cancellation");
            }
            final int passage=i;
            JSONArray notes=predict(pcm[i],languages[i],seeds[i],(value,detail)->listener.update((passage+value)/pcm.length,detail),cancellation,profile);
            notes.getJSONObject(0).put("midi",60.123456789+i);
            if((i==1&&invalidSecondNotes)||(i==3&&invalidFourthNotes))notes.getJSONObject(0).put("end",17);
            result.put(notes);
        }
        return result;
    }
    void cancel(){cancelled=true;cancellations.incrementAndGet();}
    @Override public void close(){
        if(running)closedDuringRun=true;if(beforeClose!=null)beforeClose.run();closeEntered.countDown();if(blockClose)await(closeAllowed);
        if(failClose)throw new IllegalStateException("Controlled native destructor failure");
        if(unconfirmedClose)return;
        synchronized(this){if(!retired){retired=true;closed.incrementAndGet();live.decrementAndGet();}}
    }
    boolean isRetired(){return retired&&!running;}
}
