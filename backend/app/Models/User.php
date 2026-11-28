<?php

namespace App\Models;

use App\Notifications\ResetPasswordNotification;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password', 'role', 'active_mode', 'avatar_url', 'cover_url', 'bio', 'city', 'credential_number', 'credential_document_path', 'credential_status'])]
#[Hidden(['password', 'remember_token', 'credential_document_path'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'credential_reviewed_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * @return HasOne<AthleteProfile, $this>
     */
    public function athleteProfile(): HasOne
    {
        return $this->hasOne(AthleteProfile::class);
    }

    /**
     * @return HasOne<CoachProfile, $this>
     */
    public function coachProfile(): HasOne
    {
        return $this->hasOne(CoachProfile::class);
    }

    /**
     * @return HasMany<CoachingRequest, $this>
     */
    public function athleteRequests(): HasMany
    {
        return $this->hasMany(CoachingRequest::class, 'athlete_id');
    }

    /**
     * @return HasMany<CoachingRequest, $this>
     */
    public function coachRequests(): HasMany
    {
        return $this->hasMany(CoachingRequest::class, 'coach_id');
    }

    /**
     * @return HasMany<Review, $this>
     */
    public function receivedReviews(): HasMany
    {
        return $this->hasMany(Review::class, 'coach_id');
    }

    /**
     * @return HasMany<Post, $this>
     */
    public function posts(): HasMany
    {
        return $this->hasMany(Post::class, 'author_id');
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function isCoach(): bool
    {
        return $this->role === 'coach';
    }

    /**
     * Treinadores podem navegar como aluno sem criar uma segunda conta.
     */
    public function actsAsAthlete(): bool
    {
        return $this->role === 'athlete' || ($this->isCoach() && $this->active_mode === 'athlete');
    }

    public function actsAsCoach(): bool
    {
        return $this->isCoach() && $this->active_mode !== 'athlete';
    }

    public function currentMode(): string
    {
        if ($this->isAdmin()) {
            return 'admin';
        }

        return $this->actsAsCoach() ? 'coach' : 'athlete';
    }

    public function firstName(): string
    {
        return strtok(trim($this->name), ' ') ?: $this->name;
    }

    public function hasValidCredential(): bool
    {
        return $this->isCoach() && $this->credential_status === 'valid';
    }

    /**
     * O acompanhamento atual do aluno (ativo ou pausado por falta de pagamento).
     */
    public function currentCoaching(): ?CoachingRequest
    {
        return $this->athleteRequests()
            ->whereIn('status', ['active', 'paused'])
            ->with('coach.coachProfile')
            ->latest('updated_at')
            ->get()
            ->each->refreshLifecycle()
            ->first(fn (CoachingRequest $request): bool => in_array($request->status, ['active', 'paused'], true));
    }

    public function sendPasswordResetNotification(#[\SensitiveParameter] $token): void
    {
        $this->notify(new ResetPasswordNotification($token));
    }
}
