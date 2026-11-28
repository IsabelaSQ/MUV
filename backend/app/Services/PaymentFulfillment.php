<?php

namespace App\Services;

use App\Models\Payment;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Aplica o resultado de um pagamento (aprovado, recusado ou pendente).
 * É idempotente: o webhook e a resposta direta podem chegar em qualquer ordem.
 */
class PaymentFulfillment
{
    private const STATUS_MAP = [
        'approved' => 'approved',
        'authorized' => 'pending',
        'in_process' => 'pending',
        'in_mediation' => 'pending',
        'pending' => 'pending',
        'rejected' => 'rejected',
        'cancelled' => 'rejected',
        'refunded' => 'refunded',
        'charged_back' => 'refunded',
    ];

    /**
     * @param  array<string, mixed>  $providerPayment
     */
    public function applyProviderResult(Payment $payment, array $providerPayment): Payment
    {
        $status = self::STATUS_MAP[$providerPayment['status'] ?? ''] ?? 'pending';

        $payment->forceFill([
            'provider_payment_id' => (string) ($providerPayment['id'] ?? $payment->provider_payment_id),
            'provider_status_detail' => $providerPayment['status_detail'] ?? null,
            'payment_method' => $providerPayment['payment_method_id'] ?? $payment->payment_method,
        ])->save();

        return $this->transition($payment, $status);
    }

    public function transition(Payment $payment, string $status): Payment
    {
        return DB::transaction(function () use ($payment, $status): Payment {
            $payment = Payment::query()->lockForUpdate()->findOrFail($payment->id);

            if ($payment->status === 'approved' && $status !== 'refunded') {
                return $payment;
            }

            $payment->forceFill([
                'status' => $status,
                'paid_at' => $status === 'approved' ? now() : $payment->paid_at,
            ])->save();

            if ($status === 'approved') {
                $this->grantAccess($payment);
            }

            return $payment;
        });
    }

    private function grantAccess(Payment $payment): void
    {
        if ($payment->type === 'coaching' && $payment->coachingRequest) {
            $request = $payment->coachingRequest;
            $start = $request->paid_until && $request->paid_until->isFuture() ? $request->paid_until : Carbon::now();

            $request->update([
                'status' => 'active',
                'paid_until' => $start->copy()->addDays(30),
                'cancel_at_period_end' => false,
                'cancel_reason' => null,
            ]);
            $request->addSystemMessage('Pagamento confirmado. Acompanhamento ativo por 30 dias.');
        }

        if ($payment->type === 'coach_plan') {
            $profile = $payment->payer->coachProfile;
            $start = $profile->plan_paid_until && $profile->plan_paid_until->isFuture() ? $profile->plan_paid_until : Carbon::now();
            $profile->update(['plan' => 'pro', 'plan_paid_until' => $start->copy()->addDays(30)]);
        }
    }
}
