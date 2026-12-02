package com.pharmvr.app

import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel
import android.content.Intent

class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "pharmvr/local_review").setMethodCallHandler { call, result ->
            val intent = Intent().setClassName(this, "com.pharmvr.app.RndReviewActivity")
            if (call.method == "open" && intent.resolveActivity(packageManager) != null) {
                startActivity(intent)
                result.success(null)
            } else {
                result.notImplemented()
            }
        }
    }
}
