package com.cyberbasslord.lightforge;

import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.security.MessageDigest;
import java.util.Locale;

/** Cache files owned exclusively by the bound process's serial executor. */
final class StudioLookaheadFiles {
    private static final String UUID="[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
    private static final String GRAPH="(?:front|head-[01]|block-(?:0[0-9]|1[01])-(?:time|frequency))\\.onnx";
    static final long OUTPUT_BYTES=573300L*8;
    final File directory,engineCache;
    private final File models;
    private File original,linked;

    StudioLookaheadFiles(File cache)throws IOException {
        directory=child(cache.getCanonicalFile(),"native-lookahead");
        engineCache=child(directory,"engine");
        models=child(engineCache,"native-deux");
    }

    static boolean validId(String value){return value!=null&&value.matches(UUID);}

    private static File child(File parent,String name)throws IOException {
        File file=new File(parent,name);
        if((!file.mkdir()&&!file.isDirectory())||!realDirectory(file))throw new IOException("Unavailable worker cache.");
        return file;
    }
    private static boolean realDirectory(File file)throws IOException {
        return Files.isDirectory(file.toPath(),LinkOption.NOFOLLOW_LINKS)&&file.equals(file.getCanonicalFile());
    }
    private static File[] entries(File parent)throws IOException {
        if(!realDirectory(parent))throw new IOException("Invalid worker cache.");
        File[] files=parent.listFiles();
        if(files==null)throw new IOException("Unreadable worker cache.");
        return files;
    }

    // Check every model version. A policy, a partially written policy or
    // an unreadable cache disables speculation before either model is opened.
    static boolean policyFree(File cache) {
        try {
            File root=new File(cache.getCanonicalFile(),"native-deux");
            if(Files.notExists(root.toPath(),LinkOption.NOFOLLOW_LINKS))return true;
            for(File item:entries(root)){
                if(item.getName().startsWith("passage-policy")||Files.isSymbolicLink(item.toPath()))return false;
                if(item.isDirectory())for(File file:entries(item))
                    if(file.getName().startsWith("passage-policy")||file.isDirectory()||Files.isSymbolicLink(file.toPath()))return false;
            }
            return true;
        }catch(IOException|SecurityException unavailable){return false;}
    }

    // NativeDeux deletes its own failed execution policy on cancellation.
    // Give the worker an independent policy directory so a retiring job can
    // never touch a replacement job's evidence. Link the already extracted
    // graphs atomically, with no copy fallback. NativeDeux performs its own
    // full SHA-256 preflight before processing the first passage.
    void linkModels(File cache,InputStream manifest)throws Exception {
        ByteArrayOutputStream bytes=new ByteArrayOutputStream();
        byte[] buffer=new byte[8192];
        for(int n;(n=manifest.read(buffer))!=-1;){
            if(bytes.size()+n>262144)throw new IOException("Invalid Studio inventory.");
            bytes.write(buffer,0,n);
        }
        byte[] data=bytes.toByteArray();
        StringBuilder identity=new StringBuilder();
        for(byte b:MessageDigest.getInstance("SHA-256").digest(data))identity.append(String.format(Locale.ROOT,"%02x",b&255));
        original=new File(new File(cache.getCanonicalFile(),"native-deux"),identity.toString());
        if(!realDirectory(original))throw new IOException("Missing Studio graphs.");
        linked=child(models,identity.toString());
        if(entries(linked).length!=0)throw new IOException("Unexpected worker model files.");
        JSONObject files=new JSONObject(new String(data,StandardCharsets.UTF_8)).getJSONObject("files");
        if(files.length()!=27)throw new IOException("Invalid Studio graph count.");
        for(java.util.Iterator<String> names=files.keys();names.hasNext();){
            String name=names.next();
            if(!name.matches(GRAPH))throw new IOException("Invalid Studio graph.");
            File source=new File(original,name),destination=new File(linked,name);
            if(!Files.isRegularFile(source.toPath(),LinkOption.NOFOLLOW_LINKS)
                ||source.length()!=files.getJSONObject(name).getLong("bytes"))throw new IOException("Missing Studio graph.");
            Files.createLink(destination.toPath(),source.toPath());
        }
        verifyLinks();
    }

    void verifyLinks()throws IOException {
        if(!realDirectory(original))throw new IOException("Studio cache unavailable.");
        File[] files=entries(linked);
        if(files.length!=27)throw new IOException("Incomplete Studio cache.");
        for(File file:files){
            File source=new File(original,file.getName());
            if(!file.getName().matches(GRAPH)||!Files.isRegularFile(file.toPath(),LinkOption.NOFOLLOW_LINKS)
                    ||!Files.isRegularFile(source.toPath(),LinkOption.NOFOLLOW_LINKS)
                    ||!Files.isSameFile(source.toPath(),file.toPath()))throw new IOException("Studio cache changed.");
        }
    }

    File output(String token)throws IOException {
        if(!validId(token)||!realDirectory(directory))throw new IOException("Invalid worker output.");
        File file=new File(directory,token+".bin");
        if(!Files.notExists(file.toPath(),LinkOption.NOFOLLOW_LINKS))throw new IOException("Worker output already exists.");
        return file;
    }

    static byte[] digest(File file)throws Exception {
        if(!Files.isRegularFile(file.toPath(),LinkOption.NOFOLLOW_LINKS)||file.length()!=OUTPUT_BYTES)
            throw new IOException("Incomplete Studio result.");
        MessageDigest hash=MessageDigest.getInstance("SHA-256");
        int total=0;
        try(FileInputStream in=new FileInputStream(file)){
            byte[] block=new byte[65536];
            for(int n;(n=in.read(block))!=-1;){
                total+=n;
                if(total>OUTPUT_BYTES)throw new IOException("Unexpected Studio result.");
                hash.update(block,0,n);
            }
        }
        if(total!=OUTPUT_BYTES)throw new IOException("Incomplete Studio result.");
        return hash.digest();
    }

    // No recursive deletion or symlink traversal. No main-process file names.
    void cleanup()throws IOException {
        for(File file:entries(directory)){
            String name=file.getName();
            if(name.matches(UUID+"\\.bin")||name.matches("\\.native-deux-[0-9]+\\.partial"))removeRegular(file);
        }
        for(File version:entries(models)){
            if(!version.getName().matches("[a-f0-9]{64}")||!realDirectory(version))continue;
            for(File file:entries(version)){
                String name=file.getName();
                if(name.matches(GRAPH)||name.matches("\\.model-[0-9]+\\.partial"))removeRegular(file);
            }
            version.delete(); // Only empty, owned directories.
        }
    }

    private static void removeRegular(File file)throws IOException {
        if(Files.isRegularFile(file.toPath(),LinkOption.NOFOLLOW_LINKS))Files.deleteIfExists(file.toPath());
    }
}
