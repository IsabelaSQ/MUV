<?php

namespace Tests\Feature;

use App\Models\CoachingRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CoachingFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_athlete_hires_coach_from_request_to_paid_coaching(): void
    {
        $athlete = User::factory()->athlete()->create();
        $coach = User::factory()->coach()->create();

        $requestId = $this->actingAs($athlete)
            ->postJson('/api/requests', ['coach_id' => $coach->id, 'goal' => 'Correr 10 km'])
            ->assertCreated()
            ->json('request.id');

        $this->actingAs($coach)->postJson("/api/requests/{$requestId}/open")->assertOk()->assertJsonPath('request.status', 'ongoing');
        $this->actingAs($coach)->postJson("/api/requests/{$requestId}/offer", [
            'plan' => 'Mensal', 'price' => 250, 'format' => 'Remoto', 'frequency' => 'Check-in semanal',
        ])->assertOk()->assertJsonPath('request.status', 'offered');

        $this->actingAs($athlete)
            ->postJson("/api/requests/{$requestId}/pay", ['simulate' => 'approved'])
            ->assertOk()
            ->assertJsonPath('payment.status', 'approved')
            ->assertJsonPath('payment.amount', 250);

        $coachingRequest = CoachingRequest::findOrFail($requestId);
        $this->assertSame('active', $coachingRequest->status);
        $this->assertTrue($coachingRequest->paid_until->isFuture());

        $this->actingAs($coach)
            ->getJson('/api/coach/finance')
            ->assertOk()
            ->assertJsonPath('summary.active_students', 1)
            ->assertJsonPath('summary.gross_total', 250)
            ->assertJsonPath('summary.fees_total', 37.5);
    }

    public function test_rejected_payment_keeps_the_offer_open(): void
    {
        $athlete = User::factory()->athlete()->create();
        $coach = User::factory()->coach()->create();
        $coachingRequest = CoachingRequest::create([
            'athlete_id' => $athlete->id, 'coach_id' => $coach->id, 'status' => 'offered',
            'offer_plan' => 'Mensal', 'offer_price' => 200, 'offer_format' => 'Remoto', 'offer_frequency' => 'Semanal',
        ]);

        $this->actingAs($athlete)
            ->postJson("/api/requests/{$coachingRequest->id}/pay", ['simulate' => 'rejected'])
            ->assertUnprocessable()
            ->assertJsonPath('payment.status', 'rejected');

        $this->assertSame('offered', $coachingRequest->fresh()->status);
    }

    public function test_people_cannot_see_or_act_on_conversations_of_others(): void
    {
        $athlete = User::factory()->athlete()->create();
        $intruder = User::factory()->athlete()->create();
        $coach = User::factory()->coach()->create();
        $otherCoach = User::factory()->coach()->create();
        $coachingRequest = CoachingRequest::create(['athlete_id' => $athlete->id, 'coach_id' => $coach->id, 'status' => 'ongoing']);

        $this->actingAs($intruder)->getJson("/api/requests/{$coachingRequest->id}")->assertNotFound();
        $this->actingAs($intruder)->postJson("/api/requests/{$coachingRequest->id}/messages", ['body' => 'oi'])->assertNotFound();
        $this->actingAs($intruder)->postJson("/api/requests/{$coachingRequest->id}/pay", ['simulate' => 'approved'])->assertNotFound();
        $this->actingAs($otherCoach)->postJson("/api/requests/{$coachingRequest->id}/offer", [
            'plan' => 'x', 'price' => 10, 'format' => 'Remoto', 'frequency' => 'x',
        ])->assertNotFound();

        $this->actingAs($intruder)->getJson('/api/requests')->assertOk()->assertJsonCount(0, 'requests');
        $this->actingAs($athlete)->getJson('/api/requests')->assertOk()->assertJsonCount(1, 'requests');
    }

    public function test_athlete_can_cancel_a_pending_request(): void
    {
        $athlete = User::factory()->athlete()->create();
        $coach = User::factory()->coach()->create();
        $coachingRequest = CoachingRequest::create(['athlete_id' => $athlete->id, 'coach_id' => $coach->id]);

        $this->actingAs($athlete)
            ->postJson("/api/requests/{$coachingRequest->id}/cancel")
            ->assertOk()
            ->assertJsonPath('request.status', 'cancelled');
    }

    public function test_unanswered_requests_expire_after_three_days(): void
    {
        $athlete = User::factory()->athlete()->create();
        $coach = User::factory()->coach()->create();
        $coachingRequest = CoachingRequest::create(['athlete_id' => $athlete->id, 'coach_id' => $coach->id]);
        $coachingRequest->forceFill(['created_at' => now()->subDays(4)])->save();

        $this->actingAs($athlete)->getJson("/api/requests/{$coachingRequest->id}")->assertJsonPath('request.status', 'expired');
    }

    public function test_match_only_lists_validated_coaches_and_hides_prices_from_visitors(): void
    {
        User::factory()->coach(180)->create(['name' => 'Treinadora Validada']);
        User::factory()->coach()->create(['name' => 'Treinador Pendente', 'credential_status' => 'pending']);

        $this->getJson('/api/coaches')
            ->assertOk()
            ->assertJsonCount(1, 'coaches')
            ->assertJsonPath('coaches.0.name', 'Treinadora Validada')
            ->assertJsonPath('coaches.0.price', null);

        $this->actingAs(User::factory()->athlete()->create())
            ->getJson('/api/coaches')
            ->assertJsonPath('coaches.0.price', 180);
    }

    public function test_coach_can_switch_to_athlete_mode(): void
    {
        $coach = User::factory()->coach()->create();

        $this->actingAs($coach)->postJson('/api/auth/mode', ['mode' => 'athlete'])->assertOk()->assertJsonPath('user.mode', 'athlete');
        $this->actingAs($coach->fresh())->getJson('/api/coach/finance')->assertOk();
        $this->actingAs(User::factory()->athlete()->create())->postJson('/api/auth/mode', ['mode' => 'coach'])->assertForbidden();
    }
}
