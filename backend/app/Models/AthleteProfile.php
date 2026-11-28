<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['user_id', 'modality', 'level', 'goal', 'budget', 'format', 'availability'])]
class AthleteProfile extends Model
{
    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Campos que o aluno precisa preencher antes de usar o Match.
     *
     * @return list<string>
     */
    public function missingFields(): array
    {
        $labels = [
            'modality' => 'modalidade',
            'level' => 'nível de experiência',
            'goal' => 'objetivo',
            'budget' => 'orçamento mensal',
            'format' => 'formato de atendimento',
            'availability' => 'disponibilidade',
        ];

        return array_values(array_filter(
            $labels,
            fn (string $label, string $field): bool => blank($this->{$field}),
            ARRAY_FILTER_USE_BOTH,
        ));
    }
}
