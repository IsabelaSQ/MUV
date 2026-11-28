<?php

namespace App\Http\Resources;

use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Post
 */
class PostResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'category' => $this->category,
            'excerpt' => $this->excerpt ?: str($this->body)->squish()->limit(140)->toString(),
            'cover_url' => $this->cover_url,
            'comments_enabled' => $this->comments_enabled,
            'views' => $this->views,
            'author' => $this->author ? new PersonResource($this->author) : ['id' => null, 'name' => 'Equipe MUV', 'avatar_url' => null],
            'mine' => $this->author_id !== null && $this->author_id === $request->user()?->id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
