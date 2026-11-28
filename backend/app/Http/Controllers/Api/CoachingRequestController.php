<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CoachingRequestResource;
use App\Models\CoachingRequest;
use App\Models\Review;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Solicitações, conversas e acompanhamentos. Cada pessoa só enxerga
 * as conversas das quais participa (como aluno ou como treinador).
 */
class CoachingRequestController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $column = $user->actsAsCoach() ? 'coach_id' : 'athlete_id';

        $requests = CoachingRequest::query()
            ->where($column, $user->id)
            ->with(['athlete', 'coach.coachProfile', 'messages', 'review'])
            ->latest('updated_at')
            ->get()
            ->each->refreshLifecycle();

        return response()->json(['requests' => CoachingRequestResource::collection($requests)]);
    }

    public function store(Request $request): JsonResponse
    {
        $athlete = $request->user();
        abort_unless($athlete->actsAsAthlete(), 403, 'Apenas alunos enviam solicitações.');

        $validated = $request->validate([
            'coach_id' => ['required', 'integer', Rule::exists('users', 'id')],
            'goal' => ['required', 'string', 'max:300'],
        ]);

        $coach = User::findOrFail($validated['coach_id']);
        abort_unless($coach->hasValidCredential(), 422, 'Este perfil ainda não está disponível.');
        abort_if($coach->id === $athlete->id, 422, 'Você não pode solicitar acompanhamento a si mesmo.');

        $alreadyOpen = $athlete->athleteRequests()
            ->where('coach_id', $coach->id)
            ->whereIn('status', [...CoachingRequest::OPEN_STATUSES, 'active', 'paused'])
            ->exists();
        abort_if($alreadyOpen, 422, 'Você já tem uma solicitação aberta com esse treinador.');

        $coachingRequest = CoachingRequest::create([
            'athlete_id' => $athlete->id,
            'coach_id' => $coach->id,
            'goal' => $validated['goal'],
        ]);
        $coachingRequest->addSystemMessage('Solicitação enviada. O treinador tem até 3 dias para responder.');
        $coachingRequest->messages()->create(['sender_id' => $athlete->id, 'body' => $validated['goal']]);

        return response()->json(['request' => $this->present($coachingRequest)], 201);
    }

    public function show(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeParticipant($request->user(), $coachingRequest);
        $coachingRequest->refreshLifecycle();

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function sendMessage(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $user = $request->user();
        $this->authorizeParticipant($user, $coachingRequest);
        $coachingRequest->refreshLifecycle();

        abort_unless(in_array($coachingRequest->status, ['ongoing', 'offered', 'active'], true), 422, 'Esta conversa não aceita novas mensagens.');

        $validated = $request->validate(['body' => ['required', 'string', 'max:2000']]);
        $coachingRequest->messages()->create(['sender_id' => $user->id, 'body' => $validated['body']]);
        $coachingRequest->touch();

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function open(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeCoach($request->user(), $coachingRequest);
        abort_unless($coachingRequest->status === 'new', 422, 'Esta solicitação já foi respondida.');

        $coachingRequest->update(['status' => 'ongoing']);
        $coachingRequest->messages()->create([
            'sender_id' => $coachingRequest->coach_id,
            'body' => 'Olá! Vi sua solicitação. Me conte um pouco sobre seus objetivos e sua rotina.',
        ]);

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function decline(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeCoach($request->user(), $coachingRequest);
        abort_unless(in_array($coachingRequest->status, CoachingRequest::OPEN_STATUSES, true), 422, 'Esta solicitação não pode mais ser recusada.');

        $coachingRequest->update(['status' => 'declined']);
        $coachingRequest->addSystemMessage('O treinador não poderá seguir com esta solicitação.');

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function offer(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeCoach($request->user(), $coachingRequest);
        abort_unless(in_array($coachingRequest->status, ['ongoing', 'offered'], true), 422, 'Abra a conversa antes de enviar uma proposta.');

        $validated = $request->validate([
            'plan' => ['required', 'string', 'max:120'],
            'price' => ['required', 'integer', 'min:10', 'max:5000'],
            'format' => ['required', Rule::in(['Remoto', 'Presencial', 'Híbrido'])],
            'frequency' => ['required', 'string', 'max:80'],
        ]);

        $coachingRequest->update([
            'status' => 'offered',
            'offer_plan' => $validated['plan'],
            'offer_price' => $validated['price'],
            'offer_format' => $validated['format'],
            'offer_frequency' => $validated['frequency'],
        ]);
        $coachingRequest->messages()->create([
            'sender_id' => $coachingRequest->coach_id,
            'body' => "Enviei uma proposta: {$validated['plan']} · R$ {$validated['price']}/mês · {$validated['format']} · {$validated['frequency']}.",
        ]);

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    /**
     * O aluno desiste de uma solicitação que ainda não foi contratada.
     */
    public function cancel(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeAthlete($request->user(), $coachingRequest);
        abort_unless(in_array($coachingRequest->status, CoachingRequest::OPEN_STATUSES, true), 422, 'Esta solicitação não pode mais ser cancelada.');

        $coachingRequest->update(['status' => 'cancelled']);
        $coachingRequest->addSystemMessage('O aluno cancelou a solicitação.');

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    /**
     * Interrompe a próxima renovação; o acesso segue até o fim do período pago.
     */
    public function cancelRenewal(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeAthlete($request->user(), $coachingRequest);
        abort_unless($coachingRequest->status === 'active', 422, 'Não há acompanhamento ativo para cancelar.');

        $validated = $request->validate(['reason' => ['nullable', 'string', 'max:160']]);

        $coachingRequest->update(['cancel_at_period_end' => true, 'cancel_reason' => $validated['reason'] ?? null]);
        $coachingRequest->addSystemMessage('O aluno cancelou a próxima renovação. O acesso continua até o fim do período pago.');

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function resumeRenewal(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeAthlete($request->user(), $coachingRequest);
        abort_unless($coachingRequest->status === 'active' && $coachingRequest->cancel_at_period_end, 422, 'A renovação já está ativa.');

        $coachingRequest->update(['cancel_at_period_end' => false, 'cancel_reason' => null]);
        $coachingRequest->addSystemMessage('O aluno reativou a renovação do acompanhamento.');

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function complete(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeCoach($request->user(), $coachingRequest);
        abort_unless(in_array($coachingRequest->status, ['active', 'paused'], true), 422, 'Não há acompanhamento ativo.');

        $coachingRequest->update(['status' => 'completed']);
        $coachingRequest->addSystemMessage('Acompanhamento concluído. O aluno já pode avaliar a experiência.');

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    public function review(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $this->authorizeAthlete($request->user(), $coachingRequest);
        abort_unless(in_array($coachingRequest->status, ['completed', 'closed', 'active'], true), 422, 'Avalie depois de iniciar o acompanhamento.');
        abort_if($coachingRequest->review()->exists(), 422, 'Você já avaliou este acompanhamento.');

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:1000'],
        ]);

        Review::create([
            'coach_id' => $coachingRequest->coach_id,
            'athlete_id' => $coachingRequest->athlete_id,
            'coaching_request_id' => $coachingRequest->id,
            'rating' => $validated['rating'],
            'comment' => $validated['comment'] ?? null,
        ]);

        return response()->json(['request' => $this->present($coachingRequest)]);
    }

    private function present(CoachingRequest $coachingRequest): CoachingRequestResource
    {
        return new CoachingRequestResource($coachingRequest->fresh(['athlete', 'coach.coachProfile', 'messages.sender', 'review']));
    }

    private function authorizeParticipant(User $user, CoachingRequest $coachingRequest): void
    {
        abort_unless($coachingRequest->involves($user), 404);
    }

    private function authorizeCoach(User $user, CoachingRequest $coachingRequest): void
    {
        abort_unless($coachingRequest->coach_id === $user->id, 404);
    }

    private function authorizeAthlete(User $user, CoachingRequest $coachingRequest): void
    {
        abort_unless($coachingRequest->athlete_id === $user->id, 404);
    }
}
