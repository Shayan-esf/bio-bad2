package ch.duartesantos.opengym;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;
import javax.net.ssl.HttpsURLConnection;

/** Streams the web catalog files in the Online APK, including video byte ranges. */
final class CatalogMediaClient extends BridgeWebViewClient {
    private static final String CONFIG = "public/android-catalog-media-origin.txt";
    private final String origin;
    private final Uri local;

    static void install(Bridge bridge, AssetManager assets) {
        if (bridge == null) return;
        try (BufferedReader config = new BufferedReader(
                new InputStreamReader(assets.open(CONFIG), StandardCharsets.UTF_8))) {
            String origin = config.readLine();
            if (origin != null && "https".equals(Uri.parse(origin).getScheme())) {
                bridge.setWebViewClient(new CatalogMediaClient(bridge, origin));
            }
        } catch (IOException ignored) {
            // Full APK: Capacitor serves the files directly from its assets.
        }
    }

    private CatalogMediaClient(Bridge bridge, String origin) {
        super(bridge);
        this.origin = origin;
        this.local = Uri.parse(bridge.getLocalUrl());
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getEncodedPath();
        if (request.isForMainFrame() || !"GET".equals(request.getMethod())
                || !local.getScheme().equals(url.getScheme())
                || !local.getAuthority().equals(url.getAuthority())
                || path == null || !path.matches("/exercise-media/(still/\\d{4,5}\\.webp|clip/\\d{4,5}\\.mp4)")) {
            return super.shouldInterceptRequest(view, request);
        }
        return stream(path, request.getRequestHeaders());
    }

    private WebResourceResponse stream(String path, Map<String, String> requestHeaders) {
        HttpsURLConnection connection = null;
        boolean streaming = false;
        try {
            // Use the fixed HTTPS origin. Forward only Range, with no account headers or cookies
            // from the WebView, and reject redirects so the media stays on this origin.
            connection = (HttpsURLConnection) new URL(origin + path).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(15000);
            for (Map.Entry<String, String> header : requestHeaders.entrySet()) {
                if ("Range".equalsIgnoreCase(header.getKey())) {
                    connection.setRequestProperty("Range", header.getValue());
                    break;
                }
            }
            int status = connection.getResponseCode();
            if (status == 404) return empty(404, "Not Found");
            if (status == 416) return empty(416, "Range Not Satisfiable");
            if (status != 200 && status != 206) return empty(502, "Bad Gateway");
            String mime = path.endsWith(".mp4") ? "video/mp4" : "image/webp";
            String contentType = connection.getContentType();
            if (contentType == null || !mime.equalsIgnoreCase(contentType.split(";", 2)[0].trim())) {
                return empty(502, "Bad Gateway");
            }
            Map<String, String> headers = new HashMap<>();
            for (String name : new String[] { "Accept-Ranges", "Content-Range", "Content-Length", "Cache-Control" }) {
                String value = connection.getHeaderField(name);
                if (value != null) headers.put(name, value);
            }
            headers.put("X-Content-Type-Options", "nosniff");
            InputStream body = connection.getInputStream();
            HttpsURLConnection active = connection;
            WebResourceResponse response = new WebResourceResponse(
                    mime, null, status, status == 206 ? "Partial Content" : "OK", headers,
                    new FilterInputStream(body) {
                        @Override
                        public void close() throws IOException {
                            try { super.close(); } finally { active.disconnect(); }
                        }
                    });
            streaming = true;
            return response;
        } catch (IOException ignored) {
            return empty(502, "Bad Gateway");
        } finally {
            if (connection != null && !streaming) connection.disconnect();
        }
    }

    private static WebResourceResponse empty(int status, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason,
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
}
