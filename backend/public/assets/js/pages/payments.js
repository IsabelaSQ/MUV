// "Pagamentos" do aluno: plano atual e histórico.
import { api } from '../core/api.js';
import { esc, avatar, money, shortDate, toast, PAYMENT_LABELS } from '../core/ui.js';

export async function render(root) {
    const data = await api('/payments');
    const coaching = data.current_coaching;
    const approved = data.payments.filter((payment) => payment.status === 'approved');
    const total = approved.reduce((sum, payment) => sum + payment.amount, 0);

    root.innerHTML = `<div class="eyebrow">Sua conta</div>
        <section class="hero"><div><h1>Pagamentos</h1><p>Acompanhe seu plano, as renovações e o histórico de cobranças.</p></div></section>
        <div class="grid dashboard">
            <div class="metric"><span>Plano atual</span><b style="font-size:20px">${coaching ? esc(coaching.offer?.plan || 'Mensal') : 'Nenhum'}</b><small>${coaching ? `com ${esc(coaching.coach.name)}` : 'Encontre um treinador'}</small></div>
            <div class="metric"><span>Valor mensal</span><b>${coaching ? money(coaching.offer?.price) : '—'}</b><small>${coaching?.cancel_at_period_end ? 'Renovação cancelada' : coaching ? 'Renovação mensal' : ''}</small></div>
            <div class="metric"><span>${coaching?.cancel_at_period_end ? 'Acesso até' : 'Próxima renovação'}</span><b style="font-size:21px">${coaching ? shortDate(coaching.paid_until) : '—'}</b><small>${coaching?.status === 'paused' ? 'Pagamento pendente' : ''}</small></div>
            <div class="metric"><span>Total pago</span><b>${money(total)}</b><small>${approved.length} pagamento${approved.length === 1 ? '' : 's'} aprovado${approved.length === 1 ? '' : 's'}</small></div>
        </div>

        ${coaching ? `<section class="panel payments-current">
            <div class="modalcoach" style="margin:0">${avatar(coaching.coach, 50)}<div><b>${esc(coaching.coach.name)}</b><div class="tiny">${esc(coaching.offer?.plan || '')} · ${esc(coaching.offer?.format || '')} · ${esc(coaching.offer?.frequency || '')}</div></div></div>
            <div class="payments-current-actions">
                ${coaching.status === 'paused' ? `<a class="btn lime sm" href="/pagamento/${coaching.id}" data-link>Renovar agora</a>` : ''}
                ${coaching.status === 'active' && !coaching.cancel_at_period_end ? `<a class="btn light sm" href="/pagamento/${coaching.id}" data-link>Antecipar renovação</a><a class="btn light sm" href="/cancelar/${coaching.id}" data-link>Cancelar renovação</a>` : ''}
                ${coaching.cancel_at_period_end ? '<button class="btn lime sm" type="button" id="resume">Manter meu plano</button>' : ''}
            </div>
        </section>` : '<section class="panel"><h3>Você ainda não tem um plano</h3><p class="tiny">Quando contratar um treinador, as cobranças aparecem aqui.</p><a class="btn lime sm" href="/match" data-link>Encontrar treinador</a></section>'}

        <div class="section-head"><div><h2>Histórico</h2><p>Pagamentos processados em ambiente de teste.</p></div></div>
        <section class="panel table-panel">
            ${data.payments.length ? `<table class="data-table"><thead><tr><th>Data</th><th>Descrição</th><th>Valor</th><th>Status</th></tr></thead><tbody>
                ${data.payments.map((payment) => `<tr><td>${shortDate(payment.paid_at || payment.created_at)}</td><td>${esc(payment.description)}</td><td>${money(payment.amount)}</td><td><span class="tag pay-${payment.status}">${esc(PAYMENT_LABELS[payment.status] || payment.status)}</span></td></tr>`).join('')}
            </tbody></table>` : '<p class="tiny">Nenhum pagamento por enquanto.</p>'}
        </section>`;

    root.querySelector('#resume')?.addEventListener('click', async () => {
        try {
            await api(`/requests/${coaching.id}/resume-renewal`, { method: 'POST' });
            toast('Renovação reativada.');
            render(root);
        } catch (error) {
            toast(error.message);
        }
    });
}
