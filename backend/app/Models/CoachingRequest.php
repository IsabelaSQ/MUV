<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Conversa entre aluno e treinador, da solicitação até o fim do acompanhamento.
 *
 * Status: new → ongoing → offered → active (pago) → paused/closed/completed.
 * Saídas antecipadas: declined (treinador), cancelled (aluno), expired (3 dias sem resposta).
 */
#[Fillable(['athlete_id', 'coach_id', 'status', 'goal', 'offer_plan', 'offer_price', 'offer_format', 'offer_frequency', 'paid_until', 'cancel_at_period_end', 'cancel_reason'])]
class CoachingRequest extends Model
{
    public const OPEN_STATUSES = ['new', 'ongoing', 'offered'];

    public const CHAT_STATUSES = ['new', 'ongoing', 'offered', 'active', 'paused'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'paid_until' => 'datetime',
            'cancel_at_period_end' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function athlete(): BelongsTo
    {
        return $this->belongsTo(User::class, 'athlete_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function coach(): BelongsTo
    {
        return $this->belongsTo(User::class, 'coach_id');
    }

    /**
     * @return HasMany<Message, $this>
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->oldest();
    }

    /**
     * @return HasOne<Review, $this>
     */
    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    public function involves(User $user): bool
    {
        return $this->athlete_id === $user->id || $this->coach_id === $user->id;
    }

    /**
     * Aplica as regras de prazo sem precisar de tarefas agendadas.
     */
    public function refreshLifecycle(): self
    {
        if ($this->status === 'new' && $this->created_at?->lt(now()->subDays(3))) {
            $this->update(['status' => 'expired']);
            $this->addSystemMessage('Solicitação encerrada após 3 dias sem resposta.');
        }

        if ($this->status === 'active' && $this->paid_until?->isPast()) {
            if ($this->cancel_at_period_end) {
                $this->update(['status' => 'closed']);
                $this->addSystemMessage('Período pago encerrado. O acompanhamento foi finalizado.');
            } else {
                $this->update(['status' => 'paused']);
                $this->addSystemMessage('Renovação pendente. O acompanhamento fica pausado até o pagamento.');
            }
        }

        return $this;
    }

    public function addSystemMessage(string $body): Message
    {
        return $this->messages()->create(['sender_id' => null, 'body' => $body]);
    }
}
