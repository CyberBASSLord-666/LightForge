package com.cyberbasslord.lightforge;

import java.io.*;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;
import org.json.JSONObject;

/** Real production export state, without an Android Activity or document provider. */
public final class AndroidExportSessionTest {
    private static int checks;
    private static void check(boolean value,String message){if(!value)throw new AssertionError(message);checks++;}
    private static void rejects(IO action,String message)throws Exception{
        try{action.run();throw new AssertionError(message);}catch(IOException expected){checks++;}
    }
    interface IO{void run()throws Exception;}

    /** Fake document provider. Writes become visible only after close. */
    private static final class Document implements PendingExportStore.Destination {
        final String fault;
        byte[] bytes=new byte[0];
        int reads,writes;
        boolean closed;
        Document(String fault){this.fault=fault;}
        public InputStream openRead()throws IOException{
            reads++;
            if(fault.equals("write-only"))throw new IOException("No read access");
            if(reads>1){
                check(closed,"verification started before provider close");
                if(fault.equals("missing"))return null;
                if(fault.equals("unavailable"))throw new IOException("Provider disconnected");
            }
            return new ByteArrayInputStream(bytes){
                @Override public synchronized int read(byte[] b,int off,int len){
                    return super.read(b,off,Math.min(len,1931)); // Providers can return short reads.
                }
            };
        }
        public OutputStream openWrite(){
            writes++;
            if(fault.equals("unwritable"))return null;
            return new ByteArrayOutputStream(){
                @Override public void close()throws IOException{
                    super.close();closed=true;bytes=toByteArray();
                    if(fault.equals("truncated"))bytes=Arrays.copyOf(bytes,bytes.length-1);
                    if(fault.equals("corrupt"))bytes[bytes.length/2]^=1;
                    if(fault.equals("extra"))bytes=Arrays.copyOf(bytes,bytes.length+1);
                    if(fault.equals("close"))throw new IOException("Commit failed");
                }
            };
        }
    }

    private static void verifiedCopy(File root)throws Exception{
        byte[] data=new byte[350000];new java.util.Random(12).nextBytes(data);
        ByteArrayOutputStream buffer=new ByteArrayOutputStream();
        try(ZipOutputStream zip=new ZipOutputStream(buffer)){
            zip.putNextEntry(new ZipEntry("LightShow/lightshow.fseq"));zip.write(data);zip.closeEntry();
        }
        byte[] archive=buffer.toByteArray();
        File file=new File(root,UUID.randomUUID()+".zip");
        Files.write(file.toPath(),archive);
        PendingExportStore.prepare(root,file,"Test.zip",MessageDigest.getInstance("SHA-256").digest(archive));
        String uri="content://documents/Test.zip";
        AudioImporter.Progress idle=new AudioImporter.Progress(){
            public void update(double progress,String message){}
            public void check(){}
        };
        for(String fault:new String[]{"existing","write-only","unwritable","truncated","corrupt","extra","close","missing","unavailable"}){
            Document doc=new Document(fault);
            if(fault.equals("existing"))doc.bytes=archive.clone();
            String owner=PendingExportStore.destination(root,uri);
            rejects(()->PendingExportStore.save(root,owner,doc,idle),"accepted "+fault);
            if(fault.equals("existing")||fault.equals("write-only"))check(doc.writes==0,"truncated an unsafe destination");
            check(PendingExportStore.recover(root)!=null&&Arrays.equals(archive,Files.readAllBytes(file.toPath())),
                    "lost prepared ZIP after "+fault);
            PendingExportStore.clearDestination(root);
        }
        byte[] damaged=archive.clone();damaged[200]^=1;Files.write(file.toPath(),damaged);
        String badSource=PendingExportStore.destination(root,uri);
        rejects(()->PendingExportStore.save(root,badSource,new Document(""),idle),"accepted damaged prepared ZIP");
        check(PendingExportStore.read(root)!=null,"lost the damaged copy before explicit discard");
        Files.write(file.toPath(),archive);
        for(boolean verifying:new boolean[]{false,true}){
            Document doc=new Document("");
            String owner=PendingExportStore.destination(root,uri);
            AudioImporter.Progress cancel=new AudioImporter.Progress(){
                public void update(double progress,String message){}
                public void check()throws IOException{
                    if(verifying?doc.reads>1:doc.writes>0)throw new IOException("Cancelled.");
                }
            };
            rejects(()->PendingExportStore.save(root,owner,doc,cancel),"acknowledged a cancelled save");
            check(PendingExportStore.recover(root)!=null&&file.isFile(),"cancel lost prepared ZIP");
            if(verifying)check(Arrays.equals(doc.bytes,archive),"cancel removed saved document");
        }
        String stale=PendingExportStore.destination(root,uri);
        String[] retry=new String[1];
        AudioImporter.Progress replace=new AudioImporter.Progress(){
            public void update(double progress,String message){
                try{retry[0]=PendingExportStore.destination(root,uri);}
                catch(Exception e){throw new AssertionError(e);}
            }
            public void check(){}
        };
        rejects(()->PendingExportStore.save(root,stale,new Document(""),replace),"stale worker discarded newer save");
        PendingExportStore.clearDestination(root,stale);
        check(retry[0].equals(PendingExportStore.read(root).getString("saveAttempt")),"late cleanup removed retry");
        Document good=new Document("");
        long saved=PendingExportStore.save(root,retry[0],good,idle);
        check(saved==archive.length&&Arrays.equals(good.bytes,archive)&&good.reads==2,"verified copy changed data");
        check(!file.exists()&&PendingExportStore.read(root)==null,"verified save retained private copy");
        Files.write(file.toPath(),archive);
        PendingExportStore.prepare(root,file,"Legacy.zip");
        String old=PendingExportStore.destination(root,uri);
        rejects(()->PendingExportStore.save(root,old,new Document("corrupt"),idle),"legacy marker skipped readback");
        check(PendingExportStore.save(root,PendingExportStore.destination(root,uri),new Document(""),idle)==archive.length,
                "legacy prepared ZIP could not be saved");
    }

    public static void main(String[] args)throws Exception{
        File root=Files.createTempDirectory("export-session-").toFile();
        try{
            File file=new File(root,"sequence.fseq");
            MainActivity.ExportSession session=new MainActivity.ExportSession("owner",new JSONObject(),root,file,"{}");
            check(session.accepts("owner"),"Owner cannot append");
            check(!session.accepts("old-owner")&&!session.accepts(null),"Stale owner accepted");
            session.append(new byte[]{1,2,3});
            check(session.size==3,"Append length wrong");
            session.finish();session.finish();
            check(session.finishing&&!session.accepts("owner"),"Finishing session accepts append");
            rejects(()->session.append(new byte[]{4}),"Append after finish accepted");
            check(Files.readAllBytes(file.toPath()).length==3,"Rejected append changed output");
            session.abort();session.abort();
            check(!file.exists()&&!session.accepts("owner"),"Aborted output retained");
            rejects(session::finish,"Aborted session can finish");
            rejects(()->session.append(new byte[]{5}),"Aborted session can append");
            MainActivity.ExportSession bounded=new MainActivity.ExportSession("next",new JSONObject(),root,file,"{}");
            bounded.size=200_100_000L;
            rejects(()->bounded.append(new byte[]{1}),"Size bound not checked before write");
            check(bounded.size==200_100_000L&&file.length()==0,"Over-limit append changed file or size");
            bounded.abort();
            verifiedCopy(root);
            System.out.println("PASS: "+checks+" production export session lifecycle checks");
        }finally{for(File child:root.listFiles())child.delete();root.delete();}
    }
}
