<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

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
                    && Storage::disk('local')->exists($coach->credential_document_path),
                'submitted_at' => $coach->created_at?->toIso8601String(),
            ]);

        return response()->json(['coaches' => $coaches]);
    }

    public function document(User $user): StreamedResponse
    {
        abort_unless(
            $user->role === 'coach'
                && filled($user->credential_document_path)
                && Storage::disk('local')->exists($user->credential_document_path),
            404,
        );

        return Storage::disk('local')->download($user->credential_document_path);
    }

    public function approve(User $user, Request $request): JsonResponse
    {
        abort_unless($user->role === 'coach', 404);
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
        abort_unless($user->role === 'coach', 404);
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
