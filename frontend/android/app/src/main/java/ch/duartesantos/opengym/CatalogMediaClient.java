package ch.duartesantos.opengym;

import android.content.res.AssetManager;
import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.BufferedInputStream;
import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.RandomAccessFile;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

/**
 * Streams remote catalog media (exercise stills & clips) and vision model files in the Online APK,
 * with local disk caching in app cacheDir and full HTTP Range support for video playback.
 */
final class CatalogMediaClient extends BridgeWebViewClient {
    private static final String CONFIG = "public/android-catalog-media-origin.txt";
    private static final Pattern ALLOWED_PATH = Pattern.compile(
            "^/(exercise-media/(still/\\d{4,5}\\.webp|clip/\\d{4,5}\\.mp4)|models/[a-zA-Z0-9._-]+\\.(wasm|task|js|json))$");
    private static final Pattern RANGE_HEADER = Pattern.compile("^bytes=(\\d*)-(\\d*)$");
    private static final long MAX_CACHE_FILE_BYTES = 25L * 1024L * 1024L;
    private static final int BUFFER_SIZE = 16 * 1024;

    private final String origin;
    private final Uri local;
    private final File cacheRoot;

    static void install(Bridge bridge, AssetManager assets, File appCacheDir) {
        if (bridge == null) return;
        try (BufferedReader config = new BufferedReader(
                new InputStreamReader(assets.open(CONFIG), StandardCharsets.UTF_8))) {
            String origin = config.readLine();
            if (origin != null && "https".equals(Uri.parse(origin).getScheme())) {
                File cache = appCacheDir != null ? new File(appCacheDir, "catalog-cache") : null;
                bridge.setWebViewClient(new CatalogMediaClient(bridge, origin.trim(), cache));
            }
        } catch (IOException ignored) {
            // Full APK: Capacitor serves the files directly from its assets.
        }
    }

    static boolean isAllowedPath(String path) {
        return path != null && !path.contains("..") && ALLOWED_PATH.matcher(path).matches();
    }

    static String expectedMimeForPath(String path) {
        if (path == null) return null;
        String lower = path.toLowerCase(Locale.US);
        if (lower.endsWith(".mp4")) return "video/mp4";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".wasm")) return "application/wasm";
        if (lower.endsWith(".task")) return "application/octet-stream";
        if (lower.endsWith(".js")) return "application/javascript";
        if (lower.endsWith(".json")) return "application/json";
        return null;
    }

    static boolean isAcceptableContentType(String expectedMime, String serverContentType) {
        if (expectedMime == null || serverContentType == null) return false;
        String bare = serverContentType.split(";", 2)[0].trim().toLowerCase(Locale.US);
        if (expectedMime.equals(bare)) return true;
        // Some servers serve .wasm as application/octet-stream or .js as text/javascript.
        if ("application/wasm".equals(expectedMime) && "application/octet-stream".equals(bare)) return true;
        if ("application/javascript".equals(expectedMime) && "text/javascript".equals(bare)) return true;
        return false;
    }

    private CatalogMediaClient(Bridge bridge, String origin, File cacheRoot) {
        super(bridge);
        this.origin = origin;
        this.local = Uri.parse(bridge.getLocalUrl());
        this.cacheRoot = cacheRoot;
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        Uri url = request.getUrl();
        String path = url.getEncodedPath();
        if (request.isForMainFrame() || !"GET".equals(request.getMethod())
                || !local.getScheme().equals(url.getScheme())
                || !local.getAuthority().equals(url.getAuthority())
                || !isAllowedPath(path)) {
            return super.shouldInterceptRequest(view, request);
        }
        String rangeHeader = findRangeHeader(request.getRequestHeaders());
        File cached = cacheFileFor(path);
        if (cached != null && cached.isFile() && cached.length() > 0) {
            WebResourceResponse hit = serveFromCache(cached, expectedMimeForPath(path), rangeHeader);
            if (hit != null) return hit;
        }
        return stream(path, rangeHeader, cached);
    }

    private static String findRangeHeader(Map<String, String> headers) {
        if (headers == null) return null;
        for (Map.Entry<String, String> entry : headers.entrySet()) {
            if ("Range".equalsIgnoreCase(entry.getKey())) return entry.getValue();
        }
        return null;
    }

    private File cacheFileFor(String path) {
        if (cacheRoot == null || path == null) return null;
        String rel = path.startsWith("/") ? path.substring(1) : path;
        return new File(cacheRoot, rel);
    }

    private WebResourceResponse serveFromCache(File file, String mime, String rangeHeader) {
        if (mime == null) return null;
        long total = file.length();
        try {
            if (rangeHeader != null) {
                Matcher m = RANGE_HEADER.matcher(rangeHeader.trim());
                if (!m.matches()) return empty(416, "Range Not Satisfiable");
                String startStr = m.group(1);
                String endStr = m.group(2);
                long start;
                long end;
                if (startStr.isEmpty() && endStr.isEmpty()) {
                    return empty(416, "Range Not Satisfiable");
                } else if (startStr.isEmpty()) {
                    long suffix = Long.parseLong(endStr);
                    if (suffix <= 0) return empty(416, "Range Not Satisfiable");
                    start = Math.max(0L, total - suffix);
                    end = total - 1L;
                } else {
                    start = Long.parseLong(startStr);
                    end = endStr.isEmpty() ? total - 1L : Math.min(total - 1L, Long.parseLong(endStr));
                }
                if (start >= total || start > end) {
                    return empty(416, "Range Not Satisfiable");
                }
                long length = (end - start) + 1L;
                RandomAccessFile raf = new RandomAccessFile(file, "r");
                raf.seek(start);
                InputStream slice = new BoundedRandomAccessInputStream(raf, length);
                Map<String, String> headers = new HashMap<>();
                headers.put("Accept-Ranges", "bytes");
                headers.put("Content-Range", "bytes " + start + "-" + end + "/" + total);
                headers.put("Content-Length", Long.toString(length));
                headers.put("Cache-Control", "public, max-age=2592000, immutable");
                headers.put("X-Content-Type-Options", "nosniff");
                return new WebResourceResponse(mime, null, 206, "Partial Content", headers, slice);
            }
            Map<String, String> headers = new HashMap<>();
            headers.put("Accept-Ranges", "bytes");
            headers.put("Content-Length", Long.toString(total));
            headers.put("Cache-Control", "public, max-age=2592000, immutable");
            headers.put("X-Content-Type-Options", "nosniff");
            return new WebResourceResponse(mime, null, 200, "OK", headers,
                    new BufferedInputStream(new FileInputStream(file), BUFFER_SIZE));
        } catch (IOException | NumberFormatException ignored) {
            return null;
        }
    }

    private WebResourceResponse stream(String path, String rangeHeader, File cacheTarget) {
        HttpsURLConnection connection = null;
        boolean streaming = false;
        try {
            // Use the fixed HTTPS origin. Forward only Range, with no account headers or cookies
            // from the WebView, and reject redirects so the assets stay on this origin.
            connection = (HttpsURLConnection) new URL(origin + path).openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(10000);
            connection.setReadTimeout(20000);
            if (rangeHeader != null) {
                connection.setRequestProperty("Range", rangeHeader);
            }
            int status = connection.getResponseCode();
            if (status == 404) return empty(404, "Not Found");
            if (status == 416) return empty(416, "Range Not Satisfiable");
            if (status != 200 && status != 206) return empty(502, "Bad Gateway");
            String mime = expectedMimeForPath(path);
            if (!isAcceptableContentType(mime, connection.getContentType())) {
                return empty(502, "Bad Gateway");
            }
            // For full 200 responses, cache to disk when within size limit so repeat views are instant.
            long contentLength = android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.N
                    ? connection.getContentLengthLong()
                    : connection.getContentLength();
            if (status == 200 && cacheTarget != null && contentLength <= MAX_CACHE_FILE_BYTES) {
                if (downloadToCache(connection.getInputStream(), cacheTarget)) {
                    WebResourceResponse cached = serveFromCache(cacheTarget, mime, null);
                    if (cached != null) return cached;
                }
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

    private static boolean downloadToCache(InputStream in, File target) {
        File parent = target.getParentFile();
        if (parent != null && !parent.exists() && !parent.mkdirs()) return false;
        File tmp = new File(parent, target.getName() + "." + Thread.currentThread().getId() + ".tmp");
        long written = 0L;
        boolean ok = false;
        try (InputStream src = in; FileOutputStream out = new FileOutputStream(tmp)) {
            byte[] buf = new byte[BUFFER_SIZE];
            int n;
            while ((n = src.read(buf)) != -1) {
                written += n;
                if (written > MAX_CACHE_FILE_BYTES) {
                    return false;
                }
                out.write(buf, 0, n);
            }
            ok = written > 0L;
        } catch (IOException ignored) {
            return false;
        } finally {
            if (!ok) {
                //noinspection ResultOfMethodCallIgnored
                tmp.delete();
            }
        }
        if (!tmp.renameTo(target)) {
            //noinspection ResultOfMethodCallIgnored
            tmp.delete();
            return target.isFile() && target.length() > 0;
        }
        return true;
    }

    private static WebResourceResponse empty(int status, String reason) {
        return new WebResourceResponse("text/plain", "UTF-8", status, reason,
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    private static final class BoundedRandomAccessInputStream extends InputStream {
        private final RandomAccessFile raf;
        private long remaining;

        BoundedRandomAccessInputStream(RandomAccessFile raf, long length) {
            this.raf = raf;
            this.remaining = length;
        }

        @Override
        public int read() throws IOException {
            if (remaining <= 0) return -1;
            int b = raf.read();
            if (b != -1) remaining--;
            return b;
        }

        @Override
        public int read(byte[] b, int off, int len) throws IOException {
            if (remaining <= 0) return -1;
            int toRead = (int) Math.min(len, remaining);
            int n = raf.read(b, off, toRead);
            if (n > 0) remaining -= n;
            return n;
        }

        @Override
        public void close() throws IOException {
            raf.close();
        }
    }
}
