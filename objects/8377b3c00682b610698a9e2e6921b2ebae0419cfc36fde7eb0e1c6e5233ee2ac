package com.pharmvr.app

import android.app.Activity
import android.os.Bundle
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.ByteArrayInputStream
import java.io.FileNotFoundException

/** Local candidate assets share the same module URLs as the desktop preview. */
class RndReviewActivity : Activity() {
    private lateinit var viewer: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        viewer = WebView(this)
        viewer.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowContentAccess = false
            allowFileAccess = false
            javaScriptCanOpenWindowsAutomatically = false
            mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }
        viewer.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                request.url.scheme != "https" || request.url.authority != "localhost"

            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
                val url = request.url
                val localPath = url.path.orEmpty()
                if (request.method != "GET" || url.scheme != "https" || url.authority != "localhost" ||
                    localPath.contains('\\') || localPath.split('/').any { it == "." || it == ".." }) {
                    return errorResponse(403, "Forbidden")
                }
                val name = if (localPath == "/review-offline/") "index.html" else localPath.trimStart('/')
                val mime = when (name.substringAfterLast('.').lowercase()) {
                    "html" -> "text/html"
                    "js", "mjs" -> "application/javascript"
                    "css" -> "text/css"
                    "json", "gltf" -> "application/json"
                    "glb" -> "model/gltf-binary"
                    "woff" -> "font/woff"
                    "woff2" -> "font/woff2"
                    "ttf" -> "font/ttf"
                    "png" -> "image/png"
                    "webp" -> "image/webp"
                    "jpg", "jpeg" -> "image/jpeg"
                    "svg" -> "image/svg+xml"
                    "wasm" -> "application/wasm"
                    else -> "application/octet-stream"
                }
                return try {
                    val stream = assets.open("rnd-review/" + name)
                    val charset = if (mime.startsWith("text/") || mime in listOf("application/javascript", "application/json")) "utf-8" else null
                    WebResourceResponse(mime, charset, 200, "OK", mapOf("X-Content-Type-Options" to "nosniff"), stream)
                } catch (_: FileNotFoundException) {
                    errorResponse(404, "Not Found")
                }
            }
        }
        setContentView(viewer)
        if (savedInstanceState == null || viewer.restoreState(savedInstanceState) == null) {
            viewer.loadUrl("https://localhost/review-offline/")
        }
    }

    private fun errorResponse(code: Int, reason: String) = WebResourceResponse(
        "text/plain", "utf-8", code, reason, emptyMap(), ByteArrayInputStream(byteArrayOf())
    )

    override fun onPause() { viewer.onPause(); super.onPause() }
    override fun onResume() { super.onResume(); viewer.onResume() }
    override fun onSaveInstanceState(state: Bundle) { super.onSaveInstanceState(state); viewer.saveState(state) }
    override fun onDestroy() { viewer.stopLoading(); viewer.destroy(); super.onDestroy() }
}
