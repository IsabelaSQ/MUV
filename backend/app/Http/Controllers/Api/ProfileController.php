<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'bio' => ['nullable', 'string', 'max:600'],
            'city' => ['nullable', 'string', 'max:120'],
            'athlete_profile' => ['sometimes', 'array'],
            'athlete_profile.modality' => ['nullable', 'string', 'max:80'],
            'athlete_profile.level' => ['nullable', 'string', 'max:40'],
            'athlete_profile.goal' => ['nullable', 'string', 'max:120'],
            'athlete_profile.budget' => ['nullable', 'string', 'max:40'],
            'athlete_profile.format' => ['nullable', 'string', 'max:40'],
            'athlete_profile.availability' => ['nullable', 'string', 'max:40'],
            'coach_profile' => ['sometimes', 'array'],
            'coach_profile.sport' => ['nullable', 'string', 'max:80'],
            'coach_profile.headline' => ['nullable', 'string', 'max:160'],
            'coach_profile.about' => ['nullable', 'string', 'max:1500'],
            'coach_profile.formats' => ['nullable', 'array'],
            'coach_profile.formats.*' => [Rule::in(['Remoto', 'Presencial', 'Híbrido'])],
            'coach_profile.level' => ['nullable', 'string', 'max:60'],
            'coach_profile.price' => ['nullable', 'integer', 'min:30', 'max:5000'],
            'coach_profile.availability' => ['nullable', 'string', 'max:40'],
        ]);

        $user->fill(collect($validated)->only(['name', 'email', 'bio', 'city'])->all())->save();

        if (isset($validated['athlete_profile'])) {
            $user->athleteProfile()->updateOrCreate([], $validated['athlete_profile']);
        }

        if (isset($validated['coach_profile']) && $user->isCoach()) {
            $user->coachProfile()->updateOrCreate([], array_filter(
                $validated['coach_profile'],
                fn (mixed $value): bool => $value !== null,
            ));
        }

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    /**
     * Foto de perfil ou capa. O navegador já envia a imagem redimensionada.
     */
    public function uploadPhoto(Request $request, string $kind): JsonResponse
    {
        abort_unless(in_array($kind, ['avatar', 'cover'], true), 404);

        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ]);

        $user = $request->user();
        $column = $kind === 'avatar' ? 'avatar_url' : 'cover_url';
        $previousUrl = $user->{$column};

        $media = Media::storeUpload($request->file('photo'), $kind, $user);
        $user->forceFill([$column => $media->url()])->save();

        $this->deleteOwnMedia($previousUrl, $user->id);

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    public function removePhoto(Request $request, string $kind): JsonResponse
    {
        abort_unless(in_array($kind, ['avatar', 'cover'], true), 404);

        $user = $request->user();
        $column = $kind === 'avatar' ? 'avatar_url' : 'cover_url';
        $this->deleteOwnMedia($user->{$column}, $user->id);
        $user->forceFill([$column => null])->save();

        return response()->json(['user' => new UserResource($user->fresh())]);
    }

    private function deleteOwnMedia(?string $url, int $userId): void
    {
        if ($url && str_starts_with($url, '/api/media/')) {
            Media::query()
                ->whereKey(substr($url, strlen('/api/media/')))
                ->where('user_id', $userId)
                ->delete();
        }
    }
}
