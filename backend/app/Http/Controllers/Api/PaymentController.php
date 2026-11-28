<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CoachingRequestResource;
use App\Http\Resources\PaymentResource;
use App\Models\CoachingRequest;
use App\Models\CoachProfile;
use App\Models\Payment;
use App\Models\User;
use App\Services\MercadoPagoService;
use App\Services\PaymentFulfillment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class PaymentController extends Controller
{
    public function __construct(
        private MercadoPagoService $mercadoPago,
        private PaymentFulfillment $fulfillment,
    ) {}

    public function config(): JsonResponse
    {
        return response()->json([
            'provider' => $this->mercadoPago->isConfigured() ? 'mercadopago' : 'simulado',
            'public_key' => $this->mercadoPago->isConfigured() ? $this->mercadoPago->publicKey() : null,
            'plans' => CoachProfile::PLANS,
        ]);
    }

    /**
     * Página "Pagamentos" do aluno: o que ele pagou e o acompanhamento atual.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $coaching = $user->currentCoaching();

        return response()->json([
            'payments' => PaymentResource::collection(
                Payment::query()->where('payer_id', $user->id)->with(['payer', 'payee'])->latest()->get(),
            ),
            'current_coaching' => $coaching ? new CoachingRequestResource($coaching->load(['athlete', 'coach.coachProfile'])) : null,
        ]);
    }

    /**
     * Página "Financeiro" do treinador: ganhos com alunos e plano da plataforma.
     */
    public function coachFinance(Request $request): JsonResponse
    {
        $coach = $request->user();
        abort_unless($coach->isCoach(), 403);

        $received = Payment::query()
            ->where('payee_id', $coach->id)
            ->where('type', 'coaching')
            ->with(['payer', 'payee'])
            ->latest()
            ->get();
        $approved = $received->where('status', 'approved');
        $thisMonth = $approved->filter(fn (Payment $payment): bool => $payment->paid_at?->isCurrentMonth() ?? false);

        $activeStudents = CoachingRequest::query()
            ->where('coach_id', $coach->id)
            ->where('status', 'active')
            ->with(['athlete', 'coach.coachProfile'])
            ->get();

        $profile = $coach->coachProfile;

        return response()->json([
            'summary' => [
                'gross_total' => $approved->sum('amount_cents') / 100,
                'net_total' => $approved->sum(fn (Payment $payment): int => $payment->netAmountCents()) / 100,
                'fees_total' => $approved->sum('platform_fee_cents') / 100,
                'net_this_month' => $thisMonth->sum(fn (Payment $payment): int => $payment->netAmountCents()) / 100,
                'active_students' => $activeStudents->count(),
                'monthly_recurring' => $activeStudents->where('cancel_at_period_end', false)->sum('offer_price'),
            ],
            'plan' => [
                'current' => $profile?->effectivePlan() ?? 'essencial',
                'paid_until' => $profile?->plan_paid_until?->toIso8601String(),
                'fee_percent' => $profile?->feePercent() ?? CoachProfile::PLANS['essencial']['fee_percent'],
                'options' => CoachProfile::PLANS,
            ],
            'received' => PaymentResource::collection($received),
            'plan_payments' => PaymentResource::collection(
                Payment::query()->where('payer_id', $coach->id)->where('type', 'coach_plan')->with(['payer', 'payee'])->latest()->get(),
            ),
            'students' => CoachingRequestResource::collection($activeStudents),
        ]);
    }

    public function payCoaching(Request $request, CoachingRequest $coachingRequest): JsonResponse
    {
        $athlete = $request->user();
        abort_unless($coachingRequest->athlete_id === $athlete->id, 404);
        abort_unless(in_array($coachingRequest->status, ['offered', 'paused', 'active'], true) && $coachingRequest->offer_price, 422, 'Não há proposta para pagar.');

        $coach = $coachingRequest->coach;
        $amountCents = $coachingRequest->offer_price * 100;
        $feePercent = $coach->coachProfile?->feePercent() ?? CoachProfile::PLANS['essencial']['fee_percent'];

        $payment = Payment::create([
            'type' => 'coaching',
            'payer_id' => $athlete->id,
            'payee_id' => $coach->id,
            'coaching_request_id' => $coachingRequest->id,
            'description' => "{$coachingRequest->offer_plan} com {$coach->name}",
            'amount_cents' => $amountCents,
            'platform_fee_cents' => (int) round($amountCents * $feePercent / 100),
            'provider' => $this->mercadoPago->isConfigured() ? 'mercadopago' : 'simulado',
        ]);

        return $this->charge($request, $payment);
    }

    public function payCoachPlan(Request $request): JsonResponse
    {
        $coach = $request->user();
        abort_unless($coach->isCoach(), 403);

        $plan = CoachProfile::PLANS['pro'];
        $payment = Payment::create([
            'type' => 'coach_plan',
            'payer_id' => $coach->id,
            'description' => "Plano {$plan['name']} MUV · 30 dias",
            'amount_cents' => $plan['price_cents'],
            'provider' => $this->mercadoPago->isConfigured() ? 'mercadopago' : 'simulado',
        ]);

        return $this->charge($request, $payment);
    }

    public function refresh(Request $request, Payment $payment): JsonResponse
    {
        abort_unless($payment->payer_id === $request->user()->id, 404);

        if ($payment->provider === 'mercadopago' && $payment->provider_payment_id && $payment->status === 'pending') {
            $remote = $this->mercadoPago->findPayment($payment->provider_payment_id);
            if ($remote) {
                $payment = $this->fulfillment->applyProviderResult($payment, $remote);
            }
        }

        return response()->json(['payment' => new PaymentResource($payment->fresh(['payer', 'payee']))]);
    }

    /**
     * Notificações do Mercado Pago. Sempre consultamos o pagamento na API
     * antes de confiar no conteúdo recebido.
     */
    public function webhook(Request $request): JsonResponse
    {
        $type = $request->input('type') ?? $request->query('type') ?? $request->query('topic');
        $dataId = (string) ($request->input('data.id') ?? $request->query('data_id') ?? $request->query('data.id') ?? $request->query('id') ?? '');

        if ($type !== 'payment' || $dataId === '') {
            return response()->json(['ignored' => true]);
        }

        if (! $this->mercadoPago->hasValidSignature($request->header('x-signature'), $request->header('x-request-id'), $dataId)) {
            Log::warning('Webhook do Mercado Pago com assinatura inválida', ['data_id' => $dataId]);

            return response()->json(['message' => 'Assinatura inválida.'], 401);
        }

        $remote = $this->mercadoPago->findPayment($dataId);
        $payment = $remote ? Payment::query()->find((int) ($remote['external_reference'] ?? 0)) : null;

        if ($payment) {
            $this->fulfillment->applyProviderResult($payment, $remote);
        }

        return response()->json(['received' => true]);
    }

    private function charge(Request $request, Payment $payment): JsonResponse
    {
        if (! $this->mercadoPago->isConfigured()) {
            $validated = $request->validate(['simulate' => ['required', 'in:approved,rejected']]);
            $payment->forceFill([
                'provider_status_detail' => $validated['simulate'] === 'approved' ? 'accredited' : 'cc_rejected_other_reason',
                'payment_method' => 'simulado',
            ])->save();
            $payment = $this->fulfillment->transition($payment, $validated['simulate']);

            return $this->paymentResponse($payment);
        }

        $validated = $request->validate([
            'form_data' => ['required', 'array'],
            'form_data.token' => ['required', 'string'],
            'form_data.payment_method_id' => ['required', 'string'],
            'form_data.payer.email' => ['required', 'email'],
        ]);

        try {
            $remote = $this->mercadoPago->createCardPayment($payment, $validated['form_data'] + $request->input('form_data', []));
        } catch (RuntimeException $exception) {
            $this->fulfillment->transition($payment, 'rejected');

            return response()->json(['message' => $exception->getMessage(), 'payment' => new PaymentResource($payment->fresh(['payer', 'payee']))], 422);
        }

        return $this->paymentResponse($this->fulfillment->applyProviderResult($payment, $remote));
    }

    private function paymentResponse(Payment $payment): JsonResponse
    {
        $payment->refresh()->load(['payer', 'payee']);
        /** @var User $payer */
        $payer = $payment->payer;

        $messages = [
            'approved' => 'Pagamento aprovado!',
            'pending' => 'Pagamento em análise. Avisaremos quando for confirmado.',
            'rejected' => 'Pagamento recusado. Revise os dados do cartão ou tente outro meio.',
        ];

        return response()->json([
            'message' => $messages[$payment->status] ?? 'Pagamento registrado.',
            'payment' => new PaymentResource($payment),
            'user_mode' => $payer->currentMode(),
        ], $payment->status === 'rejected' ? 422 : 200);
    }
}
