<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'gender', 'sport', 'headline', 'about', 'formats', 'level', 'price', 'availability', 'plan', 'plan_paid_until'])]
class CoachProfile extends Model
{
    public const PLANS = [
        'essencial' => ['name' => 'Essencial', 'price_cents' => 0, 'fee_percent' => 15],
        'pro' => ['name' => 'Pro', 'price_cents' => 3990, 'fee_percent' => 8],
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'formats' => 'array',
            'plan_paid_until' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * O plano Pro volta para o Essencial quando o período pago termina.
     */
    public function effectivePlan(): string
    {
        if ($this->plan === 'pro' && $this->plan_paid_until?->isFuture()) {
            return 'pro';
        }

        return 'essencial';
    }

    public function feePercent(): int
    {
        return self::PLANS[$this->effectivePlan()]['fee_percent'];
    }
}
