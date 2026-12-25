package com.cyberbasslord.lightforge;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.security.DigestInputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;

/** Fixed recipe for the bundled opset-13 UVR-MDX-Voc-FT graph only. */
public final class MdxTiles {
    private MdxTiles() {}
    static final String SHA256="534b2070fcc7df514b13ef660dc8cbb328679c2374d04354a5c42bb14ecce111";
    static final String FOUR_TILE_SHA256="4702373a9e648f56a5be08dacc36750a4ff8e53dea99af4ddc766eceed79f9b9";
    // ModelProto.graph length varint starts at 17. Nodes occupy [21,16964).
    // The unmodified remainder contains all original initializers and I/O.
    private static final int SOURCE_SIZE=66762490, GRAPH_SIZE=66762465, NODE_END=16964;
    // Start of GraphProto.node field, Conv node id, initializer id, output id, time rows.
    private static final int[][] PATCHES={
        {257,3,687,471,256},{436,5,690,473,256},{615,7,693,475,256},
        {1618,18,699,488,128},{1799,20,702,490,128},{1980,22,705,492,128},
        {13848,146,783,632,128},{14031,148,786,634,128},{14214,150,789,636,128},
        {15543,163,792,651,256},{15726,165,795,653,256},{15909,167,798,655,256}
    };

    // Only the two protobuf wire types and small positive integers used here.
    private static final class Proto extends ByteArrayOutputStream {
        Proto number(int n){
            while(n>=128){write(128|(n&127));n>>>=7;}
            write(n);return this;
        }
        Proto integer(int field,int n){return number(field<<3).number(n);}
        Proto text(int field,String s){
            byte[] bytes=s.getBytes(StandardCharsets.US_ASCII);
            number((field<<3)|2).number(bytes.length);write(bytes,0,bytes.length);return this;
        }
        Proto field(int id,Proto p){
            number((id<<3)|2).number(p.count);write(p.buf,0,p.count);return this;
        }
    }
    private static Proto attr(String key,int n){
        return new Proto().text(1,key).integer(3,n).integer(20,2); // AttributeProto.INT
    }
    private static Proto ints(String key,int... ns){
        Proto result=new Proto().text(1,key);
        for(int n:ns)result.integer(8,n);
        return result.integer(20,7); // AttributeProto.INTS
    }
    private static Proto index(String name,int value){
        // TensorProto, rank 1, one INT64 element.
        return new Proto().integer(1,1).integer(2,7).integer(7,value).text(8,name);
    }
    private static Proto convolution(int weight,String in,String out,String name,int top,int bottom){
        String w="Conv_"+weight;
        return new Proto().text(1,in).text(1,w+".weight").text(1,w+".bias")
            .text(2,out).text(3,name).text(4,"Conv")
            .field(5,ints("dilations",1,1)).field(5,attr("group",1))
            .field(5,ints("kernel_shape",3,3)).field(5,ints("pads",top,1,bottom,1))
            .field(5,ints("strides",1,1));
    }
    private static byte[] rewrite(byte[] header,int tiles)throws IOException{
        Proto nodes=new Proto(),initializers=new Proto();
        String axis="mdxt_axis";
        initializers.field(5,index(axis,2));
        int cursor=21;
        for(int[] p:PATCHES){
            int start=p[0],weight=p[2],height=p[4];
            String name="Conv_"+p[1],in=String.valueOf(p[3]-1),out=String.valueOf(p[3]);
            // All fields of every replaced node must match, including padding,
            // strides, dilation, bias and the original weight references.
            byte[] expected=new Proto().field(1,convolution(weight,in,out,name,1,1)).toByteArray();
            if(!Arrays.equals(expected,Arrays.copyOfRange(header,start,start+expected.length)))
                throw new IOException("Unexpected MDX node "+name);
            nodes.write(header,cursor,start-cursor);
            cursor=start+expected.length;
            Proto join=new Proto();
            for(int i=0;i<tiles;i++){
                int a=i*height/tiles,b=(i+1)*height/tiles;
                String prefix="mdxt_"+out+"_"+i+"_";
                String first=prefix+"a",last=prefix+"b",slice=prefix+"x",band=prefix+"y";
                // One row of real context at each interior edge. Padding is
                // applied at the original graph's outer edges only.
                initializers.field(5,index(first,Math.max(0,a-1)))
                    .field(5,index(last,Math.min(height,b+1)));
                nodes.field(1,new Proto().text(1,in).text(1,first).text(1,last).text(1,axis)
                    .text(2,slice).text(3,prefix+"slice").text(4,"Slice"));
                nodes.field(1,convolution(weight,slice,band,prefix+"conv",a==0?1:0,b==height?1:0));
                join.text(1,band);
            }
            nodes.field(1,join.text(2,out).text(3,name+"_join").text(4,"Concat").field(5,attr("axis",2)));
        }
        nodes.write(header,cursor,header.length-cursor);
        initializers.writeTo(nodes);
        return nodes.toByteArray();
    }

    /** Publish only a complete patch of the exact pinned input. No model-sized Java buffers. */
    public static void write(File model,File dest,int tiles)throws IOException{
        if(tiles<2||tiles>32||(tiles&(tiles-1))!=0)throw new IOException("Expected 2, 4, 8, 16 or 32 tiles");
        if(model.length()!=SOURCE_SIZE||model.getCanonicalFile().equals(dest.getCanonicalFile()))
            throw new IOException("Unexpected MDX source or destination");
        MessageDigest digest;
        try{digest=MessageDigest.getInstance("SHA-256");}
        catch(NoSuchAlgorithmException e){throw new IOException(e);}
        File partial=File.createTempFile(".mdxt-",".partial",dest.getAbsoluteFile().getParentFile());
        try{
            try(DataInputStream in=new DataInputStream(new DigestInputStream(new FileInputStream(model),digest));
                FileOutputStream out=new FileOutputStream(partial)){
                byte[] header=new byte[NODE_END];in.readFully(header);
                byte[] nodes=rewrite(header,tiles);
                out.write(header,0,17);
                new Proto().number(GRAPH_SIZE+nodes.length-(NODE_END-21)).writeTo(out);
                out.write(nodes);
                byte[] block=new byte[128*1024];
                for(int n;(n=in.read(block))!=-1;)out.write(block,0,n);
                StringBuilder hash=new StringBuilder();
                for(byte b:digest.digest())hash.append(Integer.toHexString((b&255)|256).substring(1));
                if(!SHA256.equals(hash.toString()))throw new IOException("Unverified MDX source");
                out.getFD().sync();
            }
            Files.move(partial.toPath(),dest.toPath(),StandardCopyOption.ATOMIC_MOVE,StandardCopyOption.REPLACE_EXISTING);
        }finally{partial.delete();}
    }
}
