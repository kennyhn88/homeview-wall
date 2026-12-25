package com.homeview.wall;

import android.app.Activity;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.widget.EditText;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
    // Replace with your Home Assistant URL
    private static final String TARGET_URL = "http://YOUR_HOME_ASSISTANT_IP:8123/local/wall/index.html";
    private WebView webView;
    private final Handler handler = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#0d1117"));

        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) {
                    handler.postDelayed(new Runnable() {
                        @Override
                        public void run() {
                            if (webView != null) { String u=getSharedPreferences("wall",MODE_PRIVATE).getString("url",TARGET_URL); webView.loadUrl(u); }
                        }
                    }, 3000);
                }
            }
        });

        setContentView(webView);
        hideSystemUI();
        String saved=getSharedPreferences("wall",MODE_PRIVATE).getString("url","");
        if(saved.isEmpty()) askUrl(); else webView.loadUrl(saved);
    }
    private void askUrl(){ final EditText e=new EditText(this);
        e.setText("http://192.168.1.100:8123/local/wall/index.html"); e.setSelection(e.getText().length());
        new AlertDialog.Builder(this).setTitle("Home Assistant 地址").setView(e)
        .setPositiveButton("打开",(d,w)->{String u=e.getText().toString().trim(); getSharedPreferences("wall",MODE_PRIVATE).edit().putString("url",u).apply(); webView.loadUrl(u);})
        .setCancelable(false).show(); }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.getUrl() != null && !webView.getUrl().contains("/local/wall/")) {
            webView.loadUrl(getSharedPreferences("wall",MODE_PRIVATE).getString("url",TARGET_URL));
        }
    }

    private void hideSystemUI() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_FULLSCREEN
        );
    }
}
