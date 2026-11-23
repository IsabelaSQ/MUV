<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class AuthController extends Controller
{
    public function csrfToken(): JsonResponse
    {
        return response()->json(['csrf_token' => csrf_token()]);
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role' => ['required', Rule::in(['athlete', 'coach'])],
            'terms' => ['accepted'],
            'credential_number' => ['required_if:role,coach', 'nullable', 'string', 'max:100'],
            'credential_document' => ['required_if:role,coach', 'nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        $credentialDocumentPath = null;
        if ($request->hasFile('credential_document')) {
            $credentialDocumentPath = Storage::disk('local')->putFile(
                'coach-credentials',
                $request->file('credential_document'),
            );
        }

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role' => $validated['role'],
            'credential_number' => $validated['credential_number'] ?? null,
            'credential_document_path' => $credentialDocumentPath,
            'credential_status' => $validated['role'] === 'coach' ? 'pending' : null,
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['user' => $this->userPayload($user)], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (! Auth::attempt([
            'email' => $validated['email'],
            'password' => $validated['password'],
        ])) {
            return response()->json(['message' => 'E-mail ou senha inválidos.'], 422);
        }

        $request->session()->regenerate();

        return response()->json(['user' => $this->userPayload($request->user())]);
    }
    public function me(Request $request): JsonResponse
    {
        return response()->json(['user' => $this->userPayload($request->user())]);
    }

    public function resubmitCredential(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->role === 'coach', 403);
        abort_unless($user->credential_status === 'rejected', 409, 'A credencial não está aguardando correção.');

        $validated = $request->validate([
            'credential_number' => ['required', 'string', 'max:100'],
            'credential_document' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ]);

        $documentPath = Storage::disk('local')->putFile(
            'coach-credentials',
            $request->file('credential_document'),
        );

        if (! $documentPath) {
            return response()->json(['message' => 'Não foi possível salvar o novo comprovante.'], 500);
        }

        if (filled($user->credential_document_path)) {
            Storage::disk('local')->delete($user->credential_document_path);
        }

        $user->forceFill([
            'credential_number' => $validated['credential_number'],
            'credential_document_path' => $documentPath,
            'credential_status' => 'pending',
            'credential_review_note' => null,
            'credential_reviewed_at' => null,
            'credential_reviewed_by' => null,
        ])->save();

        return response()->json(['user' => $this->userPayload($user->refresh())]);
    }
    public function logout(Request $request): JsonResponse
    {
        if (Auth::check()) {
            Auth::logout();
        }

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Sessão encerrada.']);
    }

    /**
     * @return array{id: int, name: string, email: string, role: string, credential_status: ?string, credential_number: ?string, credential_review_note: ?string}
     */
    private function userPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'credential_status' => $user->credential_status,
            'credential_number' => $user->credential_number,
            'credential_review_note' => $user->credential_review_note,
        ];
    }
}






