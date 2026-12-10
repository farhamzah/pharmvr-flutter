<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class StorageController extends Controller
{
    /**
     * Serve files from the public disk (storage/app/public or the R2/S3 bucket).
     * Fallback for environments without a public/storage symlink, e.g. containers.
     */
    public function show(string $path): Response
    {
        // Sanitize: prevent path traversal attacks
        $path = ltrim(str_replace(['..', "\0", '\\'], '', $path), '/');

        $disk = Storage::disk('public');

        if ($path === '' || !$disk->exists($path)) {
            abort(404);
        }

        return $disk->response($path, null, [
            'Cache-Control' => 'public, max-age=86400',
        ]);
    }
}
