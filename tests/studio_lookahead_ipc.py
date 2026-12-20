"""Synchronous Messenger boundary for JVM lifecycle tests, separate from the Android build."""
from pathlib import Path
from textwrap import dedent


STUBS = {
    'android/content/Context.java': '''
        package android.content;
        public class Context {
            public static final int BIND_AUTO_CREATE=1;
            public Context getApplicationContext(){return this;}
            public java.io.File getCacheDir(){throw new UnsupportedOperationException();}
            public boolean bindService(Intent intent,ServiceConnection connection,int flags){throw new UnsupportedOperationException();}
            public void unbindService(ServiceConnection connection){throw new UnsupportedOperationException();}
        }
    ''',
    'android/content/ComponentName.java': 'package android.content; public class ComponentName {}',
    'android/content/Intent.java': '''
        package android.content;
        public class Intent {
            public Class<?> target;
            public Intent(){}
            public Intent(Context context,Class<?> type){target=type;}
        }
    ''',
    'android/content/ServiceConnection.java': '''
        package android.content;
        public interface ServiceConnection {
            void onServiceConnected(ComponentName name,android.os.IBinder binder);
            void onServiceDisconnected(ComponentName name);
            void onBindingDied(ComponentName name);
            void onNullBinding(ComponentName name);
        }
    ''',
    'android/os/Bundle.java': '''
        package android.os;
        public class Bundle {
            private final java.util.Map<String,Object> values=new java.util.HashMap<>();
            public void putString(String key,String value){values.put(key,value);}
            public String getString(String key){return (String)values.get(key);}
            public void putLong(String key,long value){values.put(key,value);}
            public long getLong(String key,long missing){return (Long)values.getOrDefault(key,missing);}
            public void putInt(String key,int value){values.put(key,value);}
            public int getInt(String key,int missing){return (Integer)values.getOrDefault(key,missing);}
            public void putByteArray(String key,byte[] value){values.put(key,value);}
            public byte[] getByteArray(String key){return (byte[])values.get(key);}
            public void putStringArray(String key,String[] value){values.put(key,value);}
            public String[] getStringArray(String key){return (String[])values.get(key);}
        }
    ''',
    'android/os/Message.java': '''
        package android.os;
        public class Message {
            public int what,sendingUid=Process.myUid();
            public Messenger replyTo;
            private Bundle data=new Bundle();
            public Bundle getData(){return data;}
            public void setData(Bundle value){data=value;}
            public static Message obtain(Handler handler,int what){Message m=new Message();m.what=what;return m;}
        }
    ''',
    'android/os/IBinder.java': '''
        package android.os;
        public interface IBinder {
            interface DeathRecipient { void binderDied(); }
            void linkToDeath(DeathRecipient recipient,int flags) throws RemoteException;
            boolean unlinkToDeath(DeathRecipient recipient,int flags);
        }
    ''',
    'android/os/Messenger.java': '''
        package android.os;
        public class Messenger {
            private final Endpoint endpoint;
            public Messenger(Handler handler){endpoint=new Endpoint(handler);}
            public Messenger(IBinder binder){endpoint=(Endpoint)binder;}
            public IBinder getBinder(){return endpoint;}
            public void send(Message message)throws RemoteException{
                if(endpoint.dead)throw new RemoteException();
                endpoint.receiver.dispatchMessage(message);
            }
            public void disconnect(){
                endpoint.dead=true;
                IBinder.DeathRecipient listener=endpoint.listener;
                if(listener!=null)listener.binderDied();
            }
            private static final class Endpoint implements IBinder {
                final Handler receiver;
                volatile boolean dead;
                volatile DeathRecipient listener;
                Endpoint(Handler receiver){this.receiver=receiver;}
                public void linkToDeath(DeathRecipient recipient,int flags)throws RemoteException{
                    if(dead)throw new RemoteException();
                    listener=recipient;
                }
                public boolean unlinkToDeath(DeathRecipient recipient,int flags){
                    if(listener!=recipient)return false;
                    listener=null;return true;
                }
            }
        }
    ''',
    'android/os/Handler.java': '''
        package android.os;
        public class Handler {
            public interface Callback {boolean handleMessage(Message message);}
            private final Callback callback;
            private static final java.util.Queue<Runnable> delayed=new java.util.concurrent.ConcurrentLinkedQueue<>();
            public Handler(Looper looper,Callback callback){this.callback=callback;}
            public void dispatchMessage(Message message){callback.handleMessage(message);}
            public boolean postDelayed(Runnable work,long ms){return delayed.add(work);}
            public static void expire(){Runnable work;while((work=delayed.poll())!=null)work.run();}
        }
    ''',
    'android/os/Looper.java': 'package android.os; public class Looper { public static Looper getMainLooper(){return new Looper();} }',
    'android/os/SystemClock.java': '''
        package android.os;
        public class SystemClock {
            public static volatile long now;
            public static long elapsedRealtime(){return now;}
        }
    ''',
    'android/os/Process.java': '''
        package android.os;
        public class Process {
            public static int myUid(){return 10202;}
            public static int myPid(){return 123;}
        }
    ''',
    'android/os/RemoteException.java': 'package android.os; public class RemoteException extends Exception {}',
}


def write_stubs(root: Path, overrides=None):
    sources = []
    for name, body in {**STUBS, **(overrides or {})}.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(dedent(body).strip() + '\n', encoding='utf-8')
        sources.append(path)
    return sources
