package ch.duartesantos.opengym;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class CatalogMediaClientTest {
    @Test
    public void allowsCatalogMediaAndVisionModelsOnly() {
        assertTrue(CatalogMediaClient.isAllowedPath("/exercise-media/still/0001.webp"));
        assertTrue(CatalogMediaClient.isAllowedPath("/exercise-media/clip/12345.mp4"));
        assertTrue(CatalogMediaClient.isAllowedPath("/models/pose_landmarker_lite.task"));
        assertTrue(CatalogMediaClient.isAllowedPath("/models/vision_wasm_internal.wasm"));
        assertTrue(CatalogMediaClient.isAllowedPath("/models/vision_wasm_internal.js"));
        assertTrue(CatalogMediaClient.isAllowedPath("/models/vision-catalog.json"));

        assertFalse(CatalogMediaClient.isAllowedPath(null));
        assertFalse(CatalogMediaClient.isAllowedPath("/api/exercises"));
        assertFalse(CatalogMediaClient.isAllowedPath("/exercise-media/still/../0001.webp"));
        assertFalse(CatalogMediaClient.isAllowedPath("/models/../index.html"));
        assertFalse(CatalogMediaClient.isAllowedPath("/models/evil.html"));
        assertFalse(CatalogMediaClient.isAllowedPath("/exercise-media/clip/0001.webp"));
    }

    @Test
    public void validatesExpectedMimeTypes() {
        assertEquals("image/webp", CatalogMediaClient.expectedMimeForPath("/exercise-media/still/0001.webp"));
        assertEquals("video/mp4", CatalogMediaClient.expectedMimeForPath("/exercise-media/clip/0001.mp4"));
        assertEquals("application/wasm", CatalogMediaClient.expectedMimeForPath("/models/vision_wasm_internal.wasm"));
        assertEquals("application/octet-stream", CatalogMediaClient.expectedMimeForPath("/models/pose_landmarker_lite.task"));
        assertEquals("application/javascript", CatalogMediaClient.expectedMimeForPath("/models/vision_wasm_internal.js"));
        assertEquals("application/json", CatalogMediaClient.expectedMimeForPath("/models/vision-catalog.json"));

        assertTrue(CatalogMediaClient.isAcceptableContentType("application/wasm", "application/wasm"));
        assertTrue(CatalogMediaClient.isAcceptableContentType("application/wasm", "application/octet-stream"));
        assertTrue(CatalogMediaClient.isAcceptableContentType("application/javascript", "text/javascript; charset=utf-8"));
        assertFalse(CatalogMediaClient.isAcceptableContentType("video/mp4", "text/html"));
    }
}
