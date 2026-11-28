<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable(['coaching_request_id', 'sender_id', 'body'])]
class Message extends Model
{
    /**
     * @return BelongsTo<CoachingRequest, $this>
     */
    public function coachingRequest(): BelongsTo
    {
        return $this->belongsTo(CoachingRequest::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }
}
