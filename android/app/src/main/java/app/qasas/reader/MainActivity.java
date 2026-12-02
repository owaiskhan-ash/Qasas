package app.qasas.reader;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Register BEFORE super.onCreate(). That call ends with load(), which
        // builds the bridge from bridgeBuilder, so a plugin added afterwards
        // would never reach the web layer. bridgeBuilder is a field
        // initialiser, so it is already usable here.
        registerPlugin(QasasNativePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
