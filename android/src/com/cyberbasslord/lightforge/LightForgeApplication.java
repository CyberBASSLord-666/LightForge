package com.cyberbasslord.lightforge;

import android.app.Application;
import android.os.Build;
import java.io.File;

/** Only the default process owns WebView, GAME and its startup recovery. */
public final class LightForgeApplication extends Application {
    private static boolean passageRecoveryAttempted;

    static boolean studioProcess(String packageName) {
        return Build.VERSION.SDK_INT>=28&&(packageName+":studio").equals(Application.getProcessName());
    }

    @Override public void onCreate() {
        super.onCreate();
        AppDiagnostics.initialize(this);
        if(studioProcess(getPackageName()))return;
        recoverPassagesAtProcessStart(this,getCacheDir());
    }

    private static synchronized void recoverPassagesAtProcessStart(Application application,File cache) {
        // Never retry from a later component or recreated Application object:
        // the first attempt may now be followed by a live task in this process.
        if(passageRecoveryAttempted)return;
        passageRecoveryAttempted=true;
        NativeGamePassageCleanup.Result result=NativeGamePassageCleanup.recover(cache);
        if(result.failures>0)AppDiagnostics.log(application,"WARN","native-game-cache",
            "Temporary singing passage cleanup was incomplete; failed operations="+result.failures);
    }
}
