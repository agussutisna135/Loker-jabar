package my.id.lokerjabar.app;

import android.app.Activity;
import android.os.Bundle;
import android.graphics.Bitmap;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceError;
import android.net.Uri;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.provider.MediaStore;
import android.content.ContentValues;
import android.os.Environment;
import java.io.OutputStream;
import android.util.Base64;
import android.os.Build;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.view.Gravity;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;

public class MainActivity extends Activity {
    private static final String HOME = "https://lokerjabar.my.id/";
    private static final String HOST = "lokerjabar.my.id";
    private WebView webView;
    private ProgressBar progress;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.rgb(13, 39, 83));
        getWindow().setNavigationBarColor(Color.rgb(13, 39, 83));

        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        webView = new WebView(this);
        progress = new ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        progress.setProgressTintList(android.content.res.ColorStateList.valueOf(Color.rgb(20, 112, 220)));
        progress.setBackgroundColor(Color.TRANSPARENT);

        FrameLayout.LayoutParams webParams = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT);
        root.addView(webView, webParams);
        FrameLayout.LayoutParams progressParams = new FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT, dp(3), Gravity.TOP);
        root.addView(progress, progressParams);
        setContentView(root);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setUserAgentString(settings.getUserAgentString() + " LokerJabarAndroid/1.0.0");

        webView.addJavascriptInterface(new LokerJabarBridge(), "LokerJabarNative");

        webView.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int newProgress) {
                progress.setProgress(newProgress);
                progress.setVisibility(newProgress >= 100 ? View.GONE : View.VISIBLE);
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return handleUrl(request.getUrl().toString());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleUrl(url);
            }
            @Override public void onPageStarted(WebView view, String url, Bitmap favicon) {
                progress.setVisibility(View.VISIBLE);
            }
            @Override public void onPageFinished(WebView view, String url) {
                progress.setVisibility(View.GONE);
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showError();
            }
        });

        if (savedInstanceState != null) webView.restoreState(savedInstanceState);
        else webView.loadUrl(HOME);
    }

    private boolean handleUrl(String rawUrl) {
        Uri uri = Uri.parse(rawUrl);
        String scheme = uri.getScheme() == null ? "" : uri.getScheme();
        String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
        if ((scheme.equals("https") || scheme.equals("http")) &&
                (host.equals(HOST) || host.equals("www." + HOST))) return false;
        try {
            Intent intent;
            if (scheme.equals("mailto") || scheme.equals("tel") || scheme.equals("whatsapp") ||
                    scheme.equals("tg")) {
                intent = new Intent(Intent.ACTION_VIEW, uri);
            } else if (scheme.equals("http") || scheme.equals("https")) {
                intent = new Intent(Intent.ACTION_VIEW, uri);
            } else {
                return true;
            }
            startActivity(intent);
        } catch (Exception ignored) { }
        return true;
    }


    /** Native Android sharing and poster saving for WebView pages. */
    private final class LokerJabarBridge {
        @JavascriptInterface
        public void shareText(String title, String message) {
            runOnUiThread(() -> {
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType("text/plain");
                send.putExtra(Intent.EXTRA_SUBJECT, title == null ? "Lowongan Kerja" : title);
                send.putExtra(Intent.EXTRA_TEXT, message == null ? "" : message);
                startActivity(Intent.createChooser(send, "Bagikan menggunakan"));
            });
        }

        @JavascriptInterface
        public boolean savePoster(String dataUrl, String filename) {
            try {
                if (Build.VERSION.SDK_INT < 29 || dataUrl == null || !dataUrl.startsWith("data:image/png;base64,")) return false;
                String encoded = dataUrl.substring(dataUrl.indexOf(',') + 1);
                byte[] bytes = Base64.decode(encoded, Base64.DEFAULT);
                ContentValues values = new ContentValues();
                values.put(MediaStore.Images.Media.DISPLAY_NAME,
                        filename == null || filename.trim().isEmpty() ? "poster-lokerjabar.png" : filename);
                values.put(MediaStore.Images.Media.MIME_TYPE, "image/png");
                values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/LokerJabar");
                values.put(MediaStore.Images.Media.IS_PENDING, 1);
                Uri uri = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                if (uri == null) return false;
                try (OutputStream output = getContentResolver().openOutputStream(uri)) {
                    if (output == null) throw new IllegalStateException("Tidak dapat membuka file tujuan");
                    output.write(bytes);
                    output.flush();
                }
                ContentValues complete = new ContentValues();
                complete.put(MediaStore.Images.Media.IS_PENDING, 0);
                getContentResolver().update(uri, complete, null, null);
                return true;
            } catch (Exception error) {
                android.util.Log.e("LokerJabar", "Gagal menyimpan poster", error);
                return false;
            }
        }
    }

    private void showError() {
        TextView message = new TextView(this);
        message.setText("Tidak dapat terhubung ke LokerJabar. Periksa koneksi internet Anda.");
        message.setTextColor(Color.rgb(13, 39, 83));
        message.setTextSize(16);
        message.setGravity(Gravity.CENTER);
        message.setPadding(dp(28), dp(28), dp(28), dp(28));
        message.setOnClickListener(v -> webView.reload());
        // Keep the web page visible; the user can retry using the browser refresh gesture or reopen the app.
    }

    private int dp(int value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    @Override protected void onSaveInstanceState(Bundle outState) {
        webView.saveState(outState);
        super.onSaveInstanceState(outState);
    }

    @Override public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        if (webView != null) { webView.stopLoading(); webView.destroy(); }
        super.onDestroy();
    }
}
