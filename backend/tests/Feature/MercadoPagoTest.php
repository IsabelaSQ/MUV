<?php

namespace Tests\Feature;

use App\Models\CoachingRequest;
use App\Models\Payment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MercadoPagoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.mercadopago.access_token' => 'TEST-token',
            'services.mercadopago.public_key' => 'TEST-public',
            'services.mercadopago.webhook_secret' => 'segredo-webhook',
        ]);
    }

    private function offeredRequest(): CoachingRequest
    {
        return CoachingRequest::create([
            'athlete_id' => User::factory()->athlete()->create()->id,
            'coach_id' => User::factory()->coach()->create()->id,
            'status' => 'offered',
            'offer_plan' => 'Mensal', 'offer_price' => 220, 'offer_format' => 'Remoto', 'offer_frequency' => 'Semanal',
        ]);
    }

    public function test_card_payment_uses_the_amount_from_the_database(): void
    {
        Http::fake(['api.mercadopago.com/v1/payments' => Http::response(['id' => 987, 'status' => 'approved', 'status_detail' => 'accredited', 'payment_method_id' => 'master'])]);
        $coachingRequest = $this->offeredRequest();

        $this->actingAs($coachingRequest->athlete)->postJson("/api/requests/{$coachingRequest->id}/pay", [
            'form_data' => [
                'token' => 'card-token',
                'payment_method_id' => 'master',
                'transaction_amount' => 1,
                'installments' => 1,
                'payer' => ['email' => 'comprador@example.com'],
            ],
        ])->assertOk()->assertJsonPath('payment.status', 'approved');

        Http::assertSent(fn ($request) => $request['transaction_amount'] === 220 || $request['transaction_amount'] === 220.0);
        $this->assertSame('active', $coachingRequest->fresh()->status);
    }

    public function test_webhook_with_valid_signature_approves_a_pending_payment(): void
    {
        $coachingRequest = $this->offeredRequest();
        $payment = Payment::create([
            'type' => 'coaching', 'payer_id' => $coachingRequest->athlete_id, 'payee_id' => $coachingRequest->coach_id,
            'coaching_request_id' => $coachingRequest->id, 'description' => 'Mensal', 'amount_cents' => 22000,
            'status' => 'pending', 'provider_payment_id' => '555',
        ]);
        Http::fake(['api.mercadopago.com/v1/payments/555' => Http::response(['id' => 555, 'status' => 'approved', 'external_reference' => (string) $payment->id])]);

        $timestamp = '1700000000';
        $signature = hash_hmac('sha256', "id:555;request-id:req-1;ts:{$timestamp};", 'segredo-webhook');

        $this->postJson('/api/webhooks/mercadopago?data.id=555&type=payment', ['type' => 'payment', 'data' => ['id' => '555']], [
            'x-signature' => "ts={$timestamp},v1={$signature}",
            'x-request-id' => 'req-1',
        ])->assertOk();

        $this->assertSame('approved', $payment->fresh()->status);
        $this->assertSame('active', $coachingRequest->fresh()->status);
    }

    public function test_webhook_with_invalid_signature_is_rejected(): void
    {
        Http::fake();

        $this->postJson('/api/webhooks/mercadopago', ['type' => 'payment', 'data' => ['id' => '555']], [
            'x-signature' => 'ts=1,v1=assinatura-falsa',
            'x-request-id' => 'req-1',
        ])->assertUnauthorized();

        Http::assertNothingSent();
    }
}
