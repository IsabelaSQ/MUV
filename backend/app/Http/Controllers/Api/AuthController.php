<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password as PasswordRule;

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
            'credential_document' => ['required_if:role,coach', 'nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
        ]);

        $user = DB::transaction(function () use ($validated, $request): User {
            $user = User::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'password' => $validated['password'],
                'role' => $validated['role'],
                'credential_number' => $validated['credential_number'] ?? null,
                'credential_status' => $validated['role'] === 'coach' ? 'pending' : null,
            ]);

            $user->athleteProfile()->create();

            if ($user->isCoach()) {
                $user->coachProfile()->create(['formats' => ['Remoto']]);
                $document = Media::storeUpload($request->file('credential_document'), 'credential', $user);
                $user->forceFill(['credential_document_path' => $document->id])->save();
            }

            return $user;
        });

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json(['user' => new UserResource($user->fresh())], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'as' => ['nullable', Rule::in(['athlete', 'coach'])],
        ]);

        if (! Auth::attempt(['email' => $validated['email'], 'password' => $validated['password']])) {
            return response()->json(['message' => 'E-mail ou senha inválidos.'], 422);
        }

        /** @var User $user */
        $user = $request->user();
        $loginAs = $validated['as'] ?? null;

        if ($loginAs === 'coach' && $user->role === 'athlete') {
            Auth::logout();

            return response()->json(['message' => 'Esta conta é de aluno. Escolha "Aluno" para entrar.'], 422);
        }

        if ($user->isCoach()) {
            $user->forceFill(['active_mode' => $loginAs === 'athlete' ? 'athlete' : 'coach'])->save();
        }

        $request->session()->regenerate();

        return response()->json(['user' => new UserResource($user)]);
    }

    /**
     * Visitantes recebem user = null (sem erro), para o site saber quem está logado.
     */
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json(['user' => $user ? new UserResource($user) : null]);
    }

    /**
     * Treinadores alternam entre a visão de treinador e a de aluno.
     */
    public function switchMode(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->isCoach(), 403, 'Apenas treinadores podem alternar de perfil.');

        $validated = $request->validate(['mode' => ['required', Rule::in(['athlete', 'coach'])]]);
        $user->forceFill(['active_mode' => $validated['mode']])->save();

        return response()->json(['user' => new UserResource($user)]);
    }

    public function resubmitCredential(Request $request): JsonResponse
    {
        $user = $request->user();
        abort_unless($user->isCoach(), 403);
        abort_unless($user->credential_status === 'rejected', 409, 'A credencial não está aguardando correção.');

        $validated = $request->validate([
            'credential_number' => ['required', 'string', 'max:100'],
            'credential_document' => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:4096'],
        ]);

        $previousDocument = $user->credential_document_path;
        $document = Media::storeUpload($request->file('credential_document'), 'credential', $user);

        $user->forceFill([
            'credential_number' => $validated['credential_number'],
            'credential_document_path' => $document->id,
            'credential_status' => 'pending',
            'credential_review_note' => null,
            'credential_reviewed_at' => null,
            'credential_reviewed_by' => null,
        ])->save();

        if ($previousDocument) {
            Media::query()->whereKey($previousDocument)->delete();
        }

        return response()->json(['user' => new UserResource($user->refresh())]);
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
     * Envia o link de redefinição só quando o e-mail existe, mas responde
     * sempre a mesma mensagem para não revelar quem tem conta.
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $validated = $request->validate(['email' => ['required', 'email']]);

        Password::sendResetLink(['email' => $validated['email']]);

        return response()->json([
            'message' => 'Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.',
        ]);
    }

    public function checkResetToken(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
        ]);

        $user = Password::getUser(['email' => $validated['email']]);
        $valid = $user !== null && Password::tokenExists($user, $validated['token']);

        return response()->json(['valid' => $valid], $valid ? 200 : 422);
    }

    public function resetPassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $status = Password::reset($validated, function (User $user, string $password): void {
            $user->forceFill([
                'password' => $password,
                'remember_token' => Str::random(60),
            ])->save();

            event(new PasswordReset($user));
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json(['message' => 'Este link expirou ou já foi usado. Peça um novo link.'], 422);
        }

        return response()->json(['message' => 'Senha alterada. Você já pode entrar com a nova senha.']);
    }

    public function changePassword(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', PasswordRule::min(8)],
        ]);

        $request->user()->forceFill(['password' => $validated['password']])->save();

        return response()->json(['message' => 'Senha atualizada.']);
    }
}
