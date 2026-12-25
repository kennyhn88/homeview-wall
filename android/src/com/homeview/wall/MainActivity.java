package com.homeview.wall;

/* HomeView Wall: full program. The panel pages are bundled in the APK and served
 * by the built-in LocalServer at /local/wall/; first launch asks for the Home
 * Assistant address + long-lived access token (stored only on this device),
 * long-press the screen to change them. */

import android.app.Activity;
import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.text.InputType;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;

public class MainActivity extends Activity {
    private WebView webView;
    private SharedPreferences prefs;
    private LocalServer server;
    private String localUrl;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
                | WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        prefs = getSharedPreferences("wall", MODE_PRIVATE);

        server = new LocalServer(this);
        try {
            server.start();
            localUrl = server.homeUrl();
        } catch (Exception e) {
            localUrl = null;
        }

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
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        webView.setWebViewClient(new WebViewClient());
        webView.setOnLongClickListener(v -> { askHa(); return true; });
        setContentView(webView);
        hideSystemUI();

        if (localUrl == null) {
            webView.loadDataWithBaseURL(null,
                    "<body style='background:#000;color:#fff;font-family:sans-serif;padding:40px'>"
                            + "<h2>内置服务启动失败</h2></body>", "text/html", "utf-8", null);
        } else if (prefs.getString("ha_url", "").isEmpty()) {
            askHa();
            webView.loadUrl(localUrl);
        } else {
            webView.loadUrl(localUrl);
        }
    }

    private void askHa() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int pad = (int) (16 * getResources().getDisplayMetrics().density);
        box.setPadding(pad, pad / 2, pad, 0);
        final EditText url = new EditText(this);
        url.setHint("Home Assistant 地址，如 http://192.168.1.100:8123");
        url.setText(prefs.getString("ha_url", "http://192.168.1.100:8123"));
        url.setSingleLine(true);
        final EditText token = new EditText(this);
        token.setHint("长期访问令牌（HA 个人资料 → 安全 → 长期访问令牌）");
        token.setText(prefs.getString("ha_token", ""));
        token.setSingleLine(true);
        token.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        box.addView(url);
        box.addView(token);
        new AlertDialog.Builder(this)
                .setTitle("Home Assistant")
                .setMessage("面板页面已内置，只需填 HA 地址和长期令牌（只存在本机，长按屏幕可改）。")
                .setView(box)
                .setPositiveButton("保存并打开", (d, w) -> {
                    String u = url.getText().toString().trim();
                    while (u.endsWith("/")) u = u.substring(0, u.length() - 1);
                    // Accept a pasted full panel URL too.
                    int i = u.indexOf("/local/wall");
                    if (i > 0) u = u.substring(0, i);
                    prefs.edit().putString("ha_url", u)
                            .putString("ha_token", token.getText().toString().trim()).apply();
                    if (localUrl != null) webView.loadUrl(localUrl);
                })
                .setNegativeButton("取消", null)
                .show();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUI();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
    }

    @Override
    protected void onDestroy() {
        if (server != null) server.stop();
        if (webView != null) webView.destroy();
        super.onDestroy();
    }

    private void hideSystemUI() {
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_FULLSCREEN);
    }
}
