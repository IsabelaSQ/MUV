<?php

namespace Database\Factories;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends Factory<User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Aluno com perfil de preferências já criado.
     */
    public function athlete(): static
    {
        return $this->state(fn (array $attributes) => ['role' => 'athlete'])
            ->afterCreating(fn (User $user) => $user->athleteProfile()->create());
    }

    /**
     * Treinador com credencial validada e perfil profissional.
     */
    public function coach(int $price = 200): static
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'coach',
            'active_mode' => 'coach',
            'credential_number' => 'CREF 000001-G/SC',
            'credential_status' => 'valid',
        ])->afterCreating(function (User $user) use ($price): void {
            $user->athleteProfile()->create();
            $user->coachProfile()->create(['sport' => 'Corrida de rua', 'formats' => ['Remoto'], 'price' => $price]);
        });
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
