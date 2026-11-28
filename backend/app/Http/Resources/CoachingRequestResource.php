<?php

namespace App\Http\Resources;

use App\Models\CoachingRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin CoachingRequest
 */
class CoachingRequestResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $viewerIsCoach = $request->user()?->id === $this->coach_id;
        $lastMessage = $this->relationLoaded('messages') ? $this->messages->last() : null;

        return [
            'id' => $this->id,
            'status' => $this->status,
            'goal' => $this->goal,
            'viewer_role' => $viewerIsCoach ? 'coach' : 'athlete',
            'athlete' => new PersonResource($this->athlete),
            'coach' => new CoachResource($this->coach),
            'other_person' => new PersonResource($viewerIsCoach ? $this->athlete : $this->coach),
            'offer' => $this->offer_price ? [
                'plan' => $this->offer_plan,
                'price' => $this->offer_price,
                'format' => $this->offer_format,
                'frequency' => $this->offer_frequency,
            ] : null,
            'paid_until' => $this->paid_until?->toIso8601String(),
            'cancel_at_period_end' => $this->cancel_at_period_end,
            'reviewed' => $this->relationLoaded('review') ? $this->review !== null : null,
            'messages' => $this->whenLoaded('messages', fn () => MessageResource::collection($this->messages)),
            'last_message' => $lastMessage?->body,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
