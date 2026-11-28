<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MediaController extends Controller
{
    /**
     * Fotos são públicas; comprovantes só abrem para o dono e administradores.
     */
    public function show(Request $request, Media $media): Response
    {
        if (! $media->isPublic()) {
            $viewer = $request->user();
            abort_unless($viewer && ($viewer->isAdmin() || $viewer->id === $media->user_id), 404);
        }

        $disposition = $media->isPublic() ? 'inline' : 'attachment';
        $filename = $media->original_name ?: 'arquivo';

        return response(base64_decode($media->data_base64), 200, [
            'Content-Type' => $media->mime_type,
            'Content-Length' => (string) $media->size,
            'Content-Disposition' => $disposition.'; filename="'.addslashes($filename).'"',
            'Cache-Control' => $media->isPublic() ? 'public, max-age=31536000, immutable' : 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
