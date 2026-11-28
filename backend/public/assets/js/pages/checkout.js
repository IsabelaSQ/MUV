// Revisar proposta e pagar (aluno → treinador).
import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, money, arrow } from '../core/ui.js';
import { mountPayment } from './payment-widget.js';

export async function render(root, params) {
    const { request } = await api(`/requests/${params.id}`);
    if (!request.offer || !['offered', 'paused', 'active'].includes(request.status)) {
        root.innerHTML = '<div class="deck-empty"><h2>Nenhuma proposta para revisar</h2><a class="btn light" href="/aluno" data-link>Voltar à Área do Aluno</a></div>';
        return;
    }
    const renewal = request.status !== 'offered';
    const offer = request.offer;

    root.innerHTML = `<div class="eyebrow">${renewal ? 'Renovar acompanhamento' : 'Confirme antes de contratar'}</div>
        <div class="checkout-grid">
            <section class="panel">
                <h1 style="font:800 29px Manrope;margin-top:0">${renewal ? 'Renovar plano' : 'Revisar proposta'}</h1>
                <div class="modalcoach">${avatar(request.coach, 50)}<div><b>${esc(request.coach.name)}</b><div class="tiny">${esc(request.coach.sport || '')}</div></div></div>
                <div class="offerbox"><h3 style="margin:0 0 8px">${esc(offer.plan)}</h3>
                    <p>Formato: ${esc(offer.format)}<br>Frequência: ${esc(offer.frequency)}<br>Período: 30 dias</p>
                    <div style="font:800 27px Manrope">${money(offer.price)}<small style="font:400 13px 'DM Sans'"> / mês</small></div></div>
                <p class="tiny">O acompanhamento só ativa depois que o pagamento é aprovado. A cada mês você decide se renova. Você pode cancelar a próxima renovação quando quiser em Pagamentos.</p>
                <a class="btn light sm" href="/conversas/${request.id}" data-link>${arrow('left')} Voltar à conversa</a>
            </section>
            <section class="panel">
                <h3>Pagamento</h3>
                <div id="payment-mount"></div>
            </section>
        </div>`;

    await mountPayment(root.querySelector('#payment-mount'), {
        amount: offer.price,
        endpoint: `/requests/${request.id}/pay`,
        onApproved: () => navigate('/aluno'),
    });
}
