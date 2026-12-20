package android.app;

import java.io.File;

public class Application {
    public static File cacheDirectory;
    public static String processName="com.cyberbasslord.lightforge";
    public static String getProcessName() { return processName; }
    public String getPackageName() { return "com.cyberbasslord.lightforge"; }
    public void onCreate() {}
    public File getCacheDir() { return cacheDirectory; }
}
