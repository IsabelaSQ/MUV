<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Tipos: "coaching" (aluno paga o treinador) e "coach_plan" (treinador assina o plano Pro).
 */
#[Fillable(['type', 'payer_id', 'payee_id', 'coaching_request_id', 'description', 'amount_cents', 'platform_fee_cents', 'status', 'provider', 'provider_payment_id', 'provider_status_detail', 'payment_method', 'paid_at'])]
class Payment extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'paid_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function payer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'payer_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function payee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'payee_id');
    }

    /**
     * @return BelongsTo<CoachingRequest, $this>
     */
    public function coachingRequest(): BelongsTo
    {
        return $this->belongsTo(CoachingRequest::class);
    }

    public function netAmountCents(): int
    {
        return $this->amount_cents - $this->platform_fee_cents;
    }
}
