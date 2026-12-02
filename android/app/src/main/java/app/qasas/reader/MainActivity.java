package app.qasas.reader;

import android.content.Intent;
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
        handleWidgetIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleWidgetIntent(intent);
    }

    private void handleWidgetIntent(Intent intent) {
        if (intent == null) return;
        String chapterId = intent.getStringExtra("qasas.chapter");
        if (chapterId != null && !chapterId.isEmpty()) {
            QasasNativePlugin.setPendingChapter(chapterId);
            if (getBridge() != null) {
                getBridge().triggerWindowJSEvent("qasasOpenChapter", "{\"chapterId\":\"" + chapterId.replace("\"", "") + "\"}");
            }
            intent.removeExtra("qasas.chapter");
        }
    }
}
