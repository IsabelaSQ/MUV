<?php

namespace App\Http\Resources;

use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Message
 */
class MessageResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'body' => $this->body,
            'system' => $this->sender_id === null,
            'mine' => $this->sender_id !== null && $this->sender_id === $request->user()?->id,
            'sender' => $this->sender ? new PersonResource($this->sender) : null,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
