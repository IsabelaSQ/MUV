<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class AdminCredentialController extends Controller
{
    public function index(): JsonResponse
    {
        $coaches = User::query()
            ->where('role', 'coach')
            ->where('credential_status', 'pending')
            ->orderBy('created_at')
            ->get(['id', 'name', 'email', 'credential_number', 'credential_document_path', 'created_at'])
            ->map(fn (User $coach): array => [
                'id' => $coach->id,
                'name' => $coach->name,
                'email' => $coach->email,
                'credential_number' => $coach->credential_number,
                'document_available' => filled($coach->credential_document_path)
                    && Media::query()->whereKey($coach->credential_document_path)->exists(),
                'submitted_at' => $coach->created_at?->toIso8601String(),
            ]);

        return response()->json(['coaches' => $coaches]);
    }

    public function document(User $user): Response
    {
        $media = $user->isCoach() && filled($user->credential_document_path)
            ? Media::query()->find($user->credential_document_path)
            : null;

        abort_unless($media, 404);

        return response(base64_decode($media->data_base64), 200, [
            'Content-Type' => $media->mime_type,
            'Content-Disposition' => 'inline; filename="'.addslashes($media->original_name ?: 'comprovante').'"',
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    public function approve(User $user, Request $request): JsonResponse
    {
        abort_unless($user->isCoach(), 404);
        abort_unless($user->credential_status === 'pending', 409, 'Esta credencial não está aguardando análise.');

        $user->forceFill([
            'credential_status' => 'valid',
            'credential_review_note' => null,
            'credential_reviewed_at' => now(),
            'credential_reviewed_by' => $request->user()->id,
        ])->save();

        return response()->json(['user' => $this->coachPayload($user->refresh())]);
    }

    public function reject(User $user, Request $request): JsonResponse
    {
        abort_unless($user->isCoach(), 404);
        abort_unless($user->credential_status === 'pending', 409, 'Esta credencial não está aguardando análise.');

        $validated = $request->validate([
            'note' => ['required', 'string', 'max:1000'],
        ]);

        $user->forceFill([
            'credential_status' => 'rejected',
            'credential_review_note' => $validated['note'],
            'credential_reviewed_at' => now(),
            'credential_reviewed_by' => $request->user()->id,
        ])->save();

        return response()->json(['user' => $this->coachPayload($user->refresh())]);
    }

    /**
     * @return array{id: int, name: string, email: string, credential_status: ?string}
     */
    private function coachPayload(User $coach): array
    {
        return [
            'id' => $coach->id,
            'name' => $coach->name,
            'email' => $coach->email,
            'credential_status' => $coach->credential_status,
        ];
    }
}
