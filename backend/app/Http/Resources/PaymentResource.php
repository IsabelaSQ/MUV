<?php

namespace App\Http\Resources;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Payment
 */
class PaymentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'description' => $this->description,
            'amount' => $this->amount_cents / 100,
            'platform_fee' => $this->platform_fee_cents / 100,
            'net_amount' => $this->netAmountCents() / 100,
            'status' => $this->status,
            'status_detail' => $this->provider_status_detail,
            'payment_method' => $this->payment_method,
            'coaching_request_id' => $this->coaching_request_id,
            'payer' => $this->payer ? new PersonResource($this->payer) : null,
            'payee' => $this->payee ? new PersonResource($this->payee) : null,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
