package com.homeview.wall;

/* Built-in server: serves the bundled web/ panel at /local/wall/ (same paths it
 * uses inside Home Assistant), so the APK is the full program, not a shell.
 * /local/wall/ha-settings.js is generated from the HA address + long-lived token
 * saved on first launch; files missing from the bundle (user 3D renders, photos,
 * music) are proxied from the HA www folder. Listens on 127.0.0.1 only. */

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.AssetManager;
import android.net.Uri;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.net.URL;
import java.util.Locale;

public class LocalServer {
    private final Context ctx;
    private final AssetManager assets;
    private ServerSocket socket;
    private volatile boolean running;
    private int port;

    public LocalServer(Context context) {
        ctx = context.getApplicationContext();
        assets = ctx.getAssets();
    }

    public synchronized int start() throws IOException {
        if (socket != null) return port;
        socket = new ServerSocket(0, 50, InetAddress.getByName("127.0.0.1"));
        port = socket.getLocalPort();
        running = true;
        Thread t = new Thread(new Runnable() {
            public void run() {
                while (running) {
                    try {
                        final Socket s = socket.accept();
                        Thread c = new Thread(new Runnable() {
                            public void run() { handle(s); }
                        });
                        c.setDaemon(true);
                        c.start();
                    } catch (IOException e) {
                        if (running) { try { Thread.sleep(200); } catch (InterruptedException ignored) {} }
                    }
                }
            }
        });
        t.setDaemon(true);
        t.start();
        return port;
    }

    public synchronized void stop() {
        running = false;
        if (socket != null) { try { socket.close(); } catch (IOException ignored) {} socket = null; }
    }

    public String homeUrl() { return "http://127.0.0.1:" + port + "/local/wall/index.html"; }

    private void handle(Socket s) {
        try {
            s.setSoTimeout(20000);
            InputStream in = s.getInputStream();
            OutputStream out = s.getOutputStream();
            String path = readPath(in);
            if (path != null) dispatch(path, out);
            out.flush();
        } catch (Exception ignored) {
        } finally {
            try { s.close(); } catch (IOException ignored) {}
        }
    }

    private String readPath(InputStream in) throws IOException {
        ByteArrayOutputStream head = new ByteArrayOutputStream();
        int state = 0, b;
        while ((b = in.read()) != -1) {
            head.write(b);
            if (head.size() > 32768) return null;
            if ((state == 0 || state == 2) && b == '\r') state++;
            else if ((state == 1 || state == 3) && b == '\n') { state++; if (state == 4) break; }
            else state = (b == '\r') ? 1 : 0;
        }
        String[] lines = new String(head.toByteArray(), "UTF-8").split("\r\n");
        if (lines.length == 0) return null;
        String[] first = lines[0].split(" ");
        if (first.length < 2 || !"GET".equals(first[0])) return null;
        return first[1]; // path + query, as requested
    }

    private void dispatch(String target, OutputStream out) throws Exception {
        int q = target.indexOf('?');
        String path = Uri.decode(q >= 0 ? target.substring(0, q) : target);
        if (path.equals("/") || path.equals("/local/wall") || path.equals("/local/wall/")) {
            redirect(out, "/local/wall/index.html");
            return;
        }
        if (!path.startsWith("/local/wall/") || path.contains("..") || path.contains("\\")) {
            send(out, 404, "text/plain", "Not found".getBytes("UTF-8"));
            return;
        }
        String rel = path.substring("/local/wall/".length());
        if (rel.equals("ha-settings.js")) {
            SharedPreferences p = ctx.getSharedPreferences("wall", Context.MODE_PRIVATE);
            String js = "window.AW_HA={url:" + jsonStr(p.getString("ha_url", ""))
                    + ",token:" + jsonStr(p.getString("ha_token", "")) + "};\n";
            send(out, 200, "application/javascript; charset=utf-8", js.getBytes("UTF-8"));
            return;
        }
        byte[] body = readAsset("wall/" + rel);
        if (body == null && rel.equals("config.js")) body = readAsset("wall/config.example.js");
        if (body != null) {
            send(out, 200, mime(rel), body);
            return;
        }
        // Not bundled (user renders/photos/music): proxy from HA www.
        if (!proxyFromHa(target, out)) {
            send(out, 404, "text/plain", "Not found".getBytes("UTF-8"));
        }
    }

    private boolean proxyFromHa(String target, OutputStream out) {
        String base = ctx.getSharedPreferences("wall", Context.MODE_PRIVATE).getString("ha_url", "");
        if (base == null || base.isEmpty()) return false;
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(base + target).openConnection();
            c.setConnectTimeout(8000);
            c.setReadTimeout(15000);
            int code = c.getResponseCode();
            if (code < 200 || code >= 300) return false;
            InputStream in = c.getInputStream();
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] tmp = new byte[16384];
            int got;
            while ((got = in.read(tmp)) >= 0) buf.write(tmp, 0, got);
            in.close();
            String type = c.getContentType();
            send(out, 200, type != null ? type : mime(target), buf.toByteArray());
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    private byte[] readAsset(String assetPath) {
        try {
            InputStream in = assets.open(assetPath);
            try {
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                byte[] tmp = new byte[16384];
                int got;
                while ((got = in.read(tmp)) >= 0) buf.write(tmp, 0, got);
                return buf.toByteArray();
            } finally { in.close(); }
        } catch (IOException e) {
            return null;
        }
    }

    private void redirect(OutputStream out, String to) throws IOException {
        out.write(("HTTP/1.1 302 Found\r\nLocation: " + to
                + "\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").getBytes("UTF-8"));
    }

    private void send(OutputStream out, int code, String type, byte[] body) throws IOException {
        String reason = code == 200 ? "OK" : "Not Found";
        String h = "HTTP/1.1 " + code + " " + reason + "\r\nContent-Type: " + type
                + "\r\nContent-Length: " + body.length
                + "\r\nCache-Control: no-cache\r\nConnection: close\r\n\r\n";
        out.write(h.getBytes("UTF-8"));
        out.write(body);
    }

    private static String jsonStr(String s) {
        if (s == null) s = "";
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r") + "\"";
    }

    private static String mime(String path) {
        String p = path.toLowerCase(Locale.US);
        int q = p.indexOf('?');
        if (q >= 0) p = p.substring(0, q);
        if (p.endsWith(".html")) return "text/html; charset=utf-8";
        if (p.endsWith(".css")) return "text/css; charset=utf-8";
        if (p.endsWith(".js")) return "application/javascript; charset=utf-8";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".mp4")) return "video/mp4";
        return "application/octet-stream";
    }
}
