<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\UploadedFile;

/**
 * Tipos: "avatar", "cover", "post_cover" (públicos) e "credential" (privado).
 */
#[Fillable(['user_id', 'kind', 'mime_type', 'original_name', 'size', 'data_base64'])]
#[Hidden(['data_base64'])]
class Media extends Model
{
    use HasUuids;

    public const PUBLIC_KINDS = ['avatar', 'cover', 'post_cover'];

    public static function storeUpload(UploadedFile $file, string $kind, ?User $owner): self
    {
        return self::create([
            'user_id' => $owner?->id,
            'kind' => $kind,
            'mime_type' => $file->getMimeType() ?: 'application/octet-stream',
            'original_name' => $file->getClientOriginalName(),
            'size' => $file->getSize(),
            'data_base64' => base64_encode((string) file_get_contents($file->getRealPath())),
        ]);
    }

    public function isPublic(): bool
    {
        return in_array($this->kind, self::PUBLIC_KINDS, true);
    }

    public function url(): string
    {
        return '/api/media/'.$this->id;
    }
}
