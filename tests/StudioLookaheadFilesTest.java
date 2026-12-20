package com.cyberbasslord.lightforge;

import org.json.JSONObject;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.*;

public final class StudioLookaheadFilesTest {
    private static final String TOKEN="33333333-3333-4333-8333-333333333333";
    interface Checked { void run()throws Exception; }
    private static void require(boolean ok,String message){if(!ok)throw new AssertionError(message);}
    private static void rejected(Checked action)throws Exception{
        try{action.run();throw new AssertionError("Unsafe operation succeeded");}
        catch(IOException expected){}
    }
    public static void main(String[] args)throws Exception {
        File cache=new File(args[0]);
        List<String> names=new ArrayList<>(Arrays.asList("front.onnx","head-0.onnx","head-1.onnx"));
        for(int i=0;i<12;i++)for(String axis:new String[]{"time","frequency"})
            names.add(String.format(Locale.ROOT,"block-%02d-%s.onnx",i,axis));
        JSONObject entries=new JSONObject();
        for(String name:names)entries.put(name,new JSONObject().put("bytes",1));
        byte[] manifest=new JSONObject().put("files",entries).toString().getBytes(StandardCharsets.UTF_8);
        StringBuilder key=new StringBuilder();
        for(byte b:MessageDigest.getInstance("SHA-256").digest(manifest))key.append(String.format(Locale.ROOT,"%02x",b&255));
        Path primary=Files.createDirectories(cache.toPath().resolve("native-deux").resolve(key.toString()));
        for(String name:names)Files.write(primary.resolve(name),new byte[]{42});
        Path other=Files.createDirectory(primary.getParent().resolve("old-version"));
        Path policy=other.resolve("passage-policy-v4.bin");
        require(StudioLookaheadFiles.policyFree(cache),"clean primary cache rejected");
        Files.write(policy,new byte[]{1});
        require(!StudioLookaheadFiles.policyFree(cache),"policy in another version was ignored");
        Files.delete(policy);
        Path outside=Files.createDirectories(cache.toPath().resolve("outside"));
        Path link=Files.createSymbolicLink(other.resolve("alias"),outside);
        require(!StudioLookaheadFiles.policyFree(cache),"unexpected model link admitted");
        Files.delete(link);

        StudioLookaheadFiles files=new StudioLookaheadFiles(cache);
        files.linkModels(cache,new ByteArrayInputStream(manifest));
        Path helper=files.engineCache.toPath().resolve("native-deux").resolve(key.toString());
        for(String name:names)require(Files.isSameFile(primary.resolve(name),helper.resolve(name)),"duplicate model");
        Path head=helper.resolve("head-0.onnx");
        Files.delete(head);Files.write(head,new byte[]{42});
        rejected(files::verifyLinks);
        rejected(()->files.output("../"+TOKEN));
        Path output=files.output(TOKEN).toPath();
        Files.write(output,new byte[]{0});
        rejected(()->files.output(TOKEN));
        rejected(()->StudioLookaheadFiles.digest(output.toFile()));
        try(RandomAccessFile target=new RandomAccessFile(output.toFile(),"rw")){
            target.setLength(StudioLookaheadFiles.OUTPUT_BYTES);
        }
        byte[] digest=StudioLookaheadFiles.digest(output.toFile());
        require(Arrays.equals(digest,MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(output))),"wrong output hash");
        Path marker=primary.resolve("passage-policy-v4.bin");
        Files.write(marker,new byte[]{2});
        Path partial=Files.createFile(output.resolveSibling(".native-deux-12345.partial"));
        Path foreign=Files.createFile(output.resolveSibling("notes.bin"));
        Path keep=Files.createFile(outside.resolve(TOKEN+".bin"));
        Path alias=Files.createSymbolicLink(output.resolveSibling(UUID.randomUUID()+".bin"),keep);
        files.cleanup();
        require(!Files.exists(output)&&!Files.exists(partial)&&!Files.exists(helper),"owned artifacts survived");
        require(Files.isSymbolicLink(alias)&&Files.exists(keep)&&Files.exists(foreign),"unowned content removed");
        require(Files.readAllBytes(marker)[0]==2,"primary policy changed during retirement");
        for(String name:names)require(Files.readAllBytes(primary.resolve(name))[0]==42,"original graph changed");

        Files.delete(marker);
        Files.delete(primary.resolve("head-0.onnx"));
        rejected(()->files.linkModels(cache,new ByteArrayInputStream(manifest)));
        files.cleanup();
        require(!Files.exists(helper),"partial link preparation leaked");
        Path malicious=Files.createDirectory(cache.toPath().resolve("other-cache"));
        Files.createSymbolicLink(malicious.resolve("native-lookahead"),outside);
        rejected(()->new StudioLookaheadFiles(malicious.toFile()));
        require(Files.exists(keep),"followed cache link");
        System.out.println("PASS: Studio worker file isolation");
    }
}
