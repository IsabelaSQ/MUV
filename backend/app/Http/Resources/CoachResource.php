<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Perfil público de treinador exibido no Match.
 *
 * @mixin User
 */
class CoachResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $profile = $this->coachProfile;
        $average = $this->received_reviews_avg_rating ?? $this->receivedReviews()->avg('rating');
        $count = $this->received_reviews_count ?? $this->receivedReviews()->count();
        $formats = $profile?->formats ?? [];

        return [
            'id' => $this->id,
            'name' => $this->name,
            'avatar_url' => $this->avatar_url,
            'cover_url' => $this->cover_url,
            'city' => $this->city,
            'gender' => $profile?->gender,
            'sport' => $profile?->sport,
            'headline' => $profile?->headline,
            'about' => $profile?->about,
            'formats' => $formats,
            'level' => $profile?->level,
            'tags' => array_values(array_filter([...$formats, $profile?->level])),
            'availability' => $profile?->availability,
            'price' => $request->user() ? $profile?->price : null,
            'rating' => $average ? round((float) $average, 1) : null,
            'reviews_count' => (int) $count,
            'verified' => $this->credential_status === 'valid',
        ];
    }
}
