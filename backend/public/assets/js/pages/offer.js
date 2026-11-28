import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, setBusy } from '../core/ui.js';

export async function render(root, params) {
    const { request } = await api(`/requests/${params.id}`);
    if (request.viewer_role !== 'coach' || !['ongoing', 'offered'].includes(request.status)) {
        root.innerHTML = '<div class="deck-empty"><h2>Não há conversa em andamento</h2><a class="btn light" href="/treinador" data-link>Voltar</a></div>';
        return;
    }
    const offer = request.offer || { plan: 'Acompanhamento mensal', price: request.coach.price || 200, format: 'Remoto', frequency: 'Check-in semanal' };
    const option = (values, current) => values.map((value) => `<option ${value === current ? 'selected' : ''}>${esc(value)}</option>`).join('');

    root.innerHTML = `<div class="eyebrow">Proposta do treinador</div>
        <section class="panel" style="max-width:650px;margin:auto">
            <div class="modalcoach">${avatar(request.athlete, 46)}<div><b>${esc(request.athlete.name)}</b><div class="tiny">Objetivo: ${esc(request.goal || '—')}</div></div></div>
            <h1 style="font:800 29px Manrope">Monte o acompanhamento</h1>
            <p class="tiny">O aluno revisa estes detalhes antes de qualquer cobrança.</p>
            <form id="offer-form">
                <div class="field"><label for="offer-plan">Plano</label><input id="offer-plan" maxlength="120" required value="${esc(offer.plan)}"></div>
                <div class="field"><label for="offer-price">Valor mensal (R$)</label><input id="offer-price" type="number" min="10" max="5000" required value="${esc(offer.price)}"></div>
                <div class="field"><label for="offer-format">Formato</label><select id="offer-format">${option(['Remoto', 'Presencial', 'Híbrido'], offer.format)}</select></div>
                <div class="field"><label for="offer-frequency">Frequência</label><select id="offer-frequency">${option(['Check-in semanal', 'Check-in quinzenal', 'Plano atualizado mensalmente'], offer.frequency)}</select></div>
                <div class="cancelchoice"><a class="btn light" href="/conversas/${request.id}" data-link>Voltar à conversa</a><button class="btn lime" type="submit">Enviar proposta</button></div>
            </form>
        </section>`;

    root.querySelector('#offer-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = event.currentTarget.querySelector('button[type="submit"]');
        setBusy(button, true, 'Enviando…');
        try {
            await api(`/requests/${request.id}/offer`, {
                method: 'POST',
                body: {
                    plan: root.querySelector('#offer-plan').value.trim(),
                    price: Number(root.querySelector('#offer-price').value),
                    format: root.querySelector('#offer-format').value,
                    frequency: root.querySelector('#offer-frequency').value,
                },
            });
            toast('Proposta enviada ao aluno.');
            navigate(`/conversas/${request.id}`);
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
