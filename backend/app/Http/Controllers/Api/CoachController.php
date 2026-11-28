<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CoachResource;
use App\Http\Resources\PostResource;
use App\Http\Resources\ReviewResource;
use App\Models\CoachProfile;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CoachController extends Controller
{
    /**
     * Treinadores validados para o Match, ordenados por compatibilidade.
     */
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'sport' => ['nullable', 'string', 'max:80'],
            'format' => ['nullable', 'string', 'max:40'],
            'max_price' => ['nullable', 'integer', 'min:0'],
            'level' => ['nullable', 'string', 'max:40'],
            'availability' => ['nullable', 'string', 'max:40'],
            'city' => ['nullable', 'string', 'max:120'],
            'goal' => ['nullable', 'string', 'max:120'],
        ]);

        $coaches = User::query()
            ->where('role', 'coach')
            ->where('credential_status', 'valid')
            ->when($request->user(), fn (Builder $query, User $viewer) => $query->whereKeyNot($viewer->id))
            ->whereHas('coachProfile', function (Builder $query) use ($filters): void {
                $query
                    ->when($filters['sport'] ?? null, fn (Builder $q, string $sport) => $q->where('sport', $sport))
                    ->when($filters['format'] ?? null, fn (Builder $q, string $format) => $q->where('formats', 'like', '%'.$format.'%'))
                    ->when($filters['max_price'] ?? null, fn (Builder $q, int $price) => $q->where('price', '<=', $price))
                    ->when($filters['availability'] ?? null, fn (Builder $q, string $slot) => $q->where('availability', $slot))
                    ->when($filters['level'] ?? null, fn (Builder $q, string $level) => $q->where(fn (Builder $inner) => $inner
                        ->where('level', 'like', '%'.$level.'%')
                        ->orWhereIn('level', ['Todos os níveis', 'Iniciante a avançado'])));
            })
            ->when($filters['city'] ?? null, fn (Builder $query, string $city) => $query->where('city', 'like', '%'.$city.'%'))
            ->with('coachProfile')
            ->withAvg('receivedReviews', 'rating')
            ->withCount('receivedReviews')
            ->get()
            ->sortByDesc(fn (User $coach): float => $this->compatibilityScore($coach->coachProfile, $filters, $request->user()))
            ->values();

        return response()->json([
            'coaches' => CoachResource::collection($coaches),
            'sports' => CoachProfile::query()->whereNotNull('sport')->distinct()->orderBy('sport')->pluck('sport'),
        ]);
    }

    public function show(User $coach): JsonResponse
    {
        abort_unless($coach->hasValidCredential(), 404);

        $coach->load('coachProfile')->loadAvg('receivedReviews', 'rating')->loadCount('receivedReviews');

        return response()->json([
            'coach' => new CoachResource($coach),
            'reviews' => ReviewResource::collection($coach->receivedReviews()->with('athlete')->latest()->take(6)->get()),
            'top_posts' => PostResource::collection($coach->posts()->with('author')->orderByDesc('views')->take(3)->get()),
        ]);
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    private function compatibilityScore(?CoachProfile $profile, array $filters, ?User $viewer): float
    {
        if (! $profile) {
            return 0;
        }

        $athlete = $viewer?->athleteProfile;
        $sport = $filters['sport'] ?? $athlete?->modality;
        $format = $filters['format'] ?? $athlete?->format;
        $goal = $filters['goal'] ?? $athlete?->goal ?? '';
        $score = 0.0;

        if ($sport && $profile->sport === $sport) {
            $score += 6;
        }
        if ($format && in_array($format, $profile->formats ?? [], true)) {
            $score += 3;
        }
        if ($athlete?->availability && $profile->availability === $athlete->availability) {
            $score += 2;
        }
        if (str_contains($goal, 'prova') && preg_match('/corrida|triatlo|ciclismo|natação/i', (string) $profile->sport)) {
            $score += 2;
        }
        if (str_contains($goal, 'força') && preg_match('/força|musculação|funcional/i', (string) $profile->sport)) {
            $score += 2;
        }

        return $score;
    }
}
