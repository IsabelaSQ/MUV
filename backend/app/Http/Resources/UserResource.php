<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Dados da própria conta logada. Nunca use para mostrar outras pessoas.
 *
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $athleteProfile = $this->athleteProfile;
        $coachProfile = $this->coachProfile;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'first_name' => $this->firstName(),
            'email' => $this->email,
            'role' => $this->role,
            'mode' => $this->currentMode(),
            'avatar_url' => $this->avatar_url,
            'cover_url' => $this->cover_url,
            'bio' => $this->bio,
            'city' => $this->city,
            'credential_status' => $this->credential_status,
            'credential_number' => $this->credential_number,
            'credential_review_note' => $this->credential_review_note,
            'athlete_profile' => [
                'modality' => $athleteProfile?->modality,
                'level' => $athleteProfile?->level,
                'goal' => $athleteProfile?->goal,
                'budget' => $athleteProfile?->budget,
                'format' => $athleteProfile?->format,
                'availability' => $athleteProfile?->availability,
                'missing' => $athleteProfile?->missingFields() ?? ['modalidade', 'nível de experiência', 'objetivo', 'orçamento mensal', 'formato de atendimento', 'disponibilidade'],
            ],
            'coach_profile' => $coachProfile ? [
                'sport' => $coachProfile->sport,
                'headline' => $coachProfile->headline,
                'about' => $coachProfile->about,
                'formats' => $coachProfile->formats ?? [],
                'level' => $coachProfile->level,
                'price' => $coachProfile->price,
                'availability' => $coachProfile->availability,
                'plan' => $coachProfile->effectivePlan(),
                'plan_paid_until' => $coachProfile->plan_paid_until?->toIso8601String(),
            ] : null,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
