package app.qasas.reader;

import android.content.Intent;
import android.content.pm.PackageManager;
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

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == QasasNativePlugin.REQUEST_NOTIFICATIONS
                && grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            QasasMediaService.refreshIfActive(this);
        }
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
