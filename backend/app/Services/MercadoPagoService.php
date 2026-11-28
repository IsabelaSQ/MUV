<?php

namespace App\Services;

use App\Models\Payment;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * Comunicação com a API do Mercado Pago (Checkout Transparente / Card Payment Brick).
 *
 * Sem MERCADOPAGO_ACCESS_TOKEN configurado, o sistema entra em modo
 * "simulado" para que o fluxo possa ser testado localmente.
 */
class MercadoPagoService
{
    private const API_URL = 'https://api.mercadopago.com';

    public function isConfigured(): bool
    {
        return filled(config('services.mercadopago.access_token'));
    }

    public function publicKey(): ?string
    {
        return config('services.mercadopago.public_key');
    }

    /**
     * Cria o pagamento com o token do cartão gerado pelo Brick no navegador.
     * O valor sempre vem do banco, nunca do navegador.
     *
     * @param  array<string, mixed>  $formData
     * @return array<string, mixed>
     */
    public function createCardPayment(Payment $payment, array $formData): array
    {
        $body = array_filter([
            'transaction_amount' => round($payment->amount_cents / 100, 2),
            'token' => $formData['token'] ?? null,
            'description' => $payment->description,
            'installments' => (int) ($formData['installments'] ?? 1),
            'payment_method_id' => $formData['payment_method_id'] ?? null,
            'issuer_id' => $formData['issuer_id'] ?? null,
            'payer' => [
                'email' => data_get($formData, 'payer.email'),
                'identification' => array_filter([
                    'type' => data_get($formData, 'payer.identification.type'),
                    'number' => data_get($formData, 'payer.identification.number'),
                ]),
            ],
            'external_reference' => (string) $payment->id,
            'notification_url' => $this->notificationUrl(),
            'statement_descriptor' => 'MUV COACH',
        ], fn (mixed $value): bool => $value !== null && $value !== '');

        try {
            $response = $this->client()
                ->withHeaders(['X-Idempotency-Key' => 'muv-payment-'.$payment->id.'-'.md5((string) ($formData['token'] ?? ''))])
                ->post('/v1/payments', $body);
        } catch (ConnectionException $exception) {
            throw new RuntimeException('Não foi possível falar com o Mercado Pago. Tente novamente.', previous: $exception);
        }

        if ($response->failed()) {
            Log::warning('Mercado Pago recusou a criação do pagamento', ['payment' => $payment->id, 'response' => $response->json()]);

            throw new RuntimeException($response->json('message') ?: 'O Mercado Pago recusou o pagamento.');
        }

        return $response->json();
    }

    /**
     * @return array<string, mixed>|null
     */
    public function findPayment(string $providerPaymentId): ?array
    {
        $response = $this->client()->get('/v1/payments/'.urlencode($providerPaymentId));

        return $response->successful() ? $response->json() : null;
    }

    /**
     * Valida o cabeçalho x-signature enviado pelo Mercado Pago nos webhooks.
     */
    public function hasValidSignature(?string $signatureHeader, ?string $requestId, string $dataId): bool
    {
        $secret = config('services.mercadopago.webhook_secret');

        if (blank($secret)) {
            return true;
        }

        if (blank($signatureHeader)) {
            return false;
        }

        $parts = [];
        foreach (explode(',', $signatureHeader) as $piece) {
            [$key, $value] = array_pad(explode('=', trim($piece), 2), 2, null);
            $parts[$key] = $value;
        }

        if (empty($parts['ts']) || empty($parts['v1'])) {
            return false;
        }

        $normalizedId = ctype_alnum($dataId) ? strtolower($dataId) : $dataId;
        $manifest = "id:{$normalizedId};";
        if (filled($requestId)) {
            $manifest .= "request-id:{$requestId};";
        }
        $manifest .= "ts:{$parts['ts']};";

        return hash_equals(hash_hmac('sha256', $manifest, (string) $secret), (string) $parts['v1']);
    }

    private function notificationUrl(): ?string
    {
        $url = rtrim((string) config('app.url'), '/').'/api/webhooks/mercadopago';

        return str_starts_with($url, 'https://') ? $url : null;
    }

    private function client(): PendingRequest
    {
        return Http::baseUrl(self::API_URL)
            ->withToken((string) config('services.mercadopago.access_token'))
            ->acceptJson()
            ->timeout(20);
    }
}
