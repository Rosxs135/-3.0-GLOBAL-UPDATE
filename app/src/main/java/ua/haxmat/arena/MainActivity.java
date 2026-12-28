package ua.haxmat.arena;

import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {

    private WebView view;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);

        view = new WebView(this);
        view.setWebViewClient(new WebViewClient());

        WebSettings settings = view.getSettings();

        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(true);

        // Не разрешаем HTML доступ ко всем файлам и сайтам
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);

        setContentView(view);

        view.loadUrl("file:///android_asset/index.html");
    }

    @Override
    protected void onDestroy() {
        if (view != null) {
            view.destroy();
            view = null;
        }
        super.onDestroy();
    }
}
