<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\ResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_athlete_registers_and_logs_in(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Ana Souza',
            'email' => 'ana@example.com',
            'password' => 'segredo123',
            'password_confirmation' => 'segredo123',
            'role' => 'athlete',
            'terms' => '1',
        ])->assertCreated()->assertJsonPath('user.first_name', 'Ana');

        $this->postJson('/api/auth/logout')->assertOk();

        $this->postJson('/api/auth/login', ['email' => 'ana@example.com', 'password' => 'segredo123', 'as' => 'athlete'])
            ->assertOk()
            ->assertJsonPath('user.mode', 'athlete');
    }

    public function test_coach_registration_stores_the_credential_in_the_database(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Bruno Lima',
            'email' => 'bruno@example.com',
            'password' => 'segredo123',
            'password_confirmation' => 'segredo123',
            'role' => 'coach',
            'terms' => '1',
            'credential_number' => 'CREF 123456-G/SC',
            'credential_document' => UploadedFile::fake()->create('cref.pdf', 100, 'application/pdf'),
        ])->assertCreated()->assertJsonPath('user.credential_status', 'pending');

        $coach = User::where('email', 'bruno@example.com')->firstOrFail();
        $this->assertDatabaseHas('media', ['id' => $coach->credential_document_path, 'kind' => 'credential']);

        // Comprovante é privado: outra pessoa não consegue abrir.
        $this->actingAs(User::factory()->athlete()->create())
            ->get('/api/media/'.$coach->credential_document_path)
            ->assertNotFound();
    }

    public function test_athlete_account_cannot_log_in_as_coach(): void
    {
        $athlete = User::factory()->athlete()->create(['password' => 'segredo123']);

        $this->postJson('/api/auth/login', ['email' => $athlete->email, 'password' => 'segredo123', 'as' => 'coach'])
            ->assertUnprocessable();
    }

    public function test_forgot_password_only_emails_registered_accounts(): void
    {
        Notification::fake();
        $user = User::factory()->athlete()->create();

        $this->postJson('/api/auth/forgot-password', ['email' => 'ninguem@example.com'])->assertOk();
        Notification::assertNothingSent();

        $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();
        Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use ($user): bool {
            $mail = $notification->toMail($user);

            return str_contains($mail->actionUrl, '/redefinir-senha?token=');
        });
    }

    public function test_password_reset_changes_the_password_with_a_valid_token(): void
    {
        Notification::fake();
        $user = User::factory()->athlete()->create();
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);

        $token = null;
        Notification::assertSentTo($user, ResetPasswordNotification::class, function (ResetPasswordNotification $notification) use (&$token): bool {
            $token = $notification->token;

            return true;
        });

        $this->postJson('/api/auth/reset-password/check', ['email' => $user->email, 'token' => 'errado'])->assertUnprocessable();
        $this->postJson('/api/auth/reset-password/check', ['email' => $user->email, 'token' => $token])->assertOk();

        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'novaSenha123',
            'password_confirmation' => 'novaSenha123',
        ])->assertOk();

        $this->assertTrue(Hash::check('novaSenha123', $user->fresh()->password));

        // O mesmo link não pode ser usado duas vezes.
        $this->postJson('/api/auth/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => 'outraSenha123',
            'password_confirmation' => 'outraSenha123',
        ])->assertUnprocessable();
    }

    public function test_profile_photo_upload_is_saved_and_served(): void
    {
        $user = User::factory()->athlete()->create();

        $url = $this->actingAs($user)
            ->post('/api/profile/photo/avatar', ['photo' => UploadedFile::fake()->image('foto.jpg', 200, 200)], ['Accept' => 'application/json'])
            ->assertOk()
            ->json('user.avatar_url');

        $this->assertStringStartsWith('/api/media/', $url);
        $this->get($url)->assertOk()->assertHeader('Content-Type', 'image/jpeg');
    }
}
