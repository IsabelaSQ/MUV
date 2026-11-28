<?php

namespace App\Http\Resources;

use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Review
 */
class ReviewResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'rating' => $this->rating,
            'comment' => $this->comment,
            'author_name' => $this->athlete?->name ?? $this->author_name ?? 'Aluno MUV',
            'author_avatar_url' => $this->athlete?->avatar_url,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
