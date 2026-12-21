package com.cyberbasslord.lightforge;

import java.io.Closeable;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

/** The private staging descriptor is unlinked before any data is written.
 * Android closes it even on process death. It can never replace a project,
 * the original soundtrack or a prepared Tesla ZIP. */
final class MovieFile implements Closeable {
    interface Destination {
        OutputStream create() throws IOException;
        InputStream reopen() throws IOException;
    }

    private static final long ZIP_LIMIT=5L*1024*1024;
    private static final long MOVIE_LIMIT=256L*1024*1024*1024;
    static final int CHUNK=48*1024;
    static final String CALIBRATION="LightForge-Calibration.zip";
    final String name, mime;
    private final RandomAccessFile handle;
    private final long limit;
    private volatile boolean cancelled;
    private boolean patched, sealed;
    private long size;

    MovieFile(File dir,String name,long estimate) throws IOException {
        boolean zip=CALIBRATION.equals(name);
        if(!zip&&(name==null||!name.matches("LightForge-[a-zA-Z0-9-]{1,60}\\.webm")))
            throw new IOException("Unknown export type.");
        this.name=name;
        mime=zip?"application/zip":"video/webm";
        limit=zip?ZIP_LIMIT:MOVIE_LIMIT;
        if(estimate<=0||estimate>limit)throw new IOException("File size is outside the supported range.");
        if(dir.getUsableSpace()<estimate+16L*1024*1024)
            throw new IOException("Free some storage for the temporary file and its saved copy.");
        File tmp=File.createTempFile("lightforge-movie-", ".tmp",dir);
        try {
            handle=new RandomAccessFile(tmp,"rw");
            if(!tmp.delete()){
                handle.close();
                throw new IOException("Could not prepare private storage.");
            }
        } catch(IOException failure){tmp.delete();throw failure;}
    }

    private void check() throws IOException {
        if(cancelled||Thread.currentThread().isInterrupted())throw new IOException("Cancelled.");
    }

    void append(byte[] bytes)throws IOException{
        check();
        if(sealed||patched||bytes.length==0||bytes.length>CHUNK||size+bytes.length>limit)
            throw new IOException("Invalid file chunk.");
        handle.write(bytes);
        size+=bytes.length;
    }

    void patch(byte[] header)throws IOException{
        check();
        if(patched||sealed||CALIBRATION.equals(name)||header.length<32||header.length>256||header.length>size)
            throw new IOException("Invalid video index.");
        handle.seek(0);
        handle.write(header);
        patched=true;
    }

    void seal(long expected)throws IOException{
        check();
        boolean zip=CALIBRATION.equals(name);
        if(sealed||expected!=size||size<4||(!zip&&!patched))throw new IOException("Incomplete file.");
        handle.seek(0);
        if(handle.readInt()!=(zip?0x504b0304:0x1a45dfa3))throw new IOException("Unexpected file format.");
        handle.seek(0);
        sealed=true;
    }

    private static MessageDigest digest(){
        try{return MessageDigest.getInstance("SHA-256");}
        catch(NoSuchAlgorithmException impossible){throw new AssertionError(impossible);}
    }
    void copyAndCheck(Destination destination)throws IOException {
        check();
        if(!sealed)throw new IOException("Incomplete file.");
        byte[] block=new byte[128*1024];
        MessageDigest sent=digest(),received=digest();
        long copied=0;
        try(OutputStream out=destination.create()){
            if(out==null)throw new IOException("Could not open the destination.");
            for(int count;(count=handle.read(block))!=-1;){
                check();
                out.write(block,0,count);
                sent.update(block,0,count);
                copied+=count;
            }
            if(copied!=size)throw new IOException("Incomplete private file.");
        }
        check();
        long read=0;
        try(InputStream in=destination.reopen()){
            if(in==null)throw new IOException("Could not reopen the saved file.");
            for(int count;(count=in.read(block))!=-1;){
                check();
                read+=count;
                if(count==0||read>size)throw new IOException("The saved file has a different size.");
                received.update(block,0,count);
            }
        }
        if(read!=size||!MessageDigest.isEqual(sent.digest(),received.digest()))
            throw new IOException("The saved file did not match the prepared copy.");
    }
    @Override public void close(){
        cancelled=true;
        try{handle.close();}catch(IOException ignored){}
    }
}
