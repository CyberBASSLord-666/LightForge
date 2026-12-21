package com.cyberbasslord.lightforge;

import java.io.*;
import java.util.Arrays;

/** Exercise the exact same staging and readback code as the document picker. */
public final class MovieFileTest {
    interface Action {void run() throws IOException;}
    private static void rejects(Action action)throws IOException {
        try {action.run();}
        catch(IOException expected){return;}
        throw new AssertionError("Rejected operation was accepted");
    }
    static final class Document implements MovieFile.Destination {
        final ByteArrayOutputStream saved=new ByteArrayOutputStream();
        final boolean damage;
        Document(boolean damage){this.damage=damage;}
        public OutputStream create(){return saved;}
        public InputStream reopen(){
            byte[] bytes=saved.toByteArray();
            if(damage)bytes[bytes.length-1]^=1;
            return new ByteArrayInputStream(bytes);
        }
    }
    public static void main(String[] args) throws Exception {
        File dir=new File(args[0]);
        String name="LightForge-Highland.webm";
        rejects(()->new MovieFile(dir,"../audio.wav",128));
        rejects(()->new MovieFile(dir,"LightForge-Foo.zip",128));
        rejects(()->new MovieFile(dir,MovieFile.CALIBRATION,6*1024*1024));
        try(MovieFile film=new MovieFile(dir,name,12345)){
            if(dir.list().length!=0)throw new AssertionError("Temporary input should already be unlinked");
            rejects(()->film.append(new byte[MovieFile.CHUNK+1]));
            rejects(()->film.seal(0));
            byte[] header=new byte[80];
            byte[] data=new byte[MovieFile.CHUNK];
            Arrays.fill(data,(byte)77);
            film.append(header);
            for(int i=0;i<5;i++)film.append(data);
            long total=80+5*MovieFile.CHUNK;
            rejects(()->film.seal(total));
            rejects(()->film.patch(new byte[257]));
            header[0]=26;header[1]=69;header[2]=(byte)223;header[3]=(byte)163;
            film.patch(header);
            rejects(()->film.patch(header));
            rejects(()->film.append(data));
            rejects(()->film.seal(total-1));
            film.seal(total);
            Document document=new Document(false);
            film.copyAndCheck(document);
            byte[] saved=document.saved.toByteArray();
            if(saved.length!=total||saved[3]!=header[3]||saved[80]!=77||saved[saved.length-1]!=77)
                throw new AssertionError("Incorrect saved movie");
        }
        try(MovieFile archive=new MovieFile(dir,MovieFile.CALIBRATION,5)){
            archive.append(new byte[]{80,75,3,4,0});
            rejects(()->archive.patch(new byte[64]));
            archive.seal(5);
            rejects(()->archive.copyAndCheck(new Document(true)));
        }
        MovieFile cancelled=new MovieFile(dir,name,32);
        cancelled.close();
        rejects(()->cancelled.append(new byte[32]));
        if(dir.list().length!=0)throw new AssertionError("Temporary data leaked");
    }
}
