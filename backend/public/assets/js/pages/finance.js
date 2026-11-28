// Financeiro do treinador: ganhos com alunos, taxas e plano da plataforma.
import { api } from '../core/api.js';
import { setUser } from '../core/state.js';
import { esc, avatar, money, shortDate, PAYMENT_LABELS, showModal, closeModal } from '../core/ui.js';
import { mountPayment } from './payment-widget.js';

export async function render(root) {
    const data = await api('/coach/finance');
    const { summary, plan } = data;
    const pro = plan.options.pro;
    const essencial = plan.options.essencial;
    const isPro = plan.current === 'pro';

    root.innerHTML = `<div class="eyebrow">Financeiro</div>
        <section class="hero"><div><h1>Seus ganhos</h1><p>Acompanhe o que você recebe dos alunos, as taxas da plataforma e o seu plano MUV.</p></div></section>
        <div class="grid dashboard">
            <div class="metric"><span>Líquido neste mês</span><b>${money(summary.net_this_month)}</b><small>após a taxa da plataforma</small></div>
            <div class="metric"><span>Receita recorrente</span><b>${money(summary.monthly_recurring)}</b><small>${summary.active_students} aluno${summary.active_students === 1 ? '' : 's'} ativo${summary.active_students === 1 ? '' : 's'}</small></div>
            <div class="metric"><span>Total recebido</span><b>${money(summary.net_total)}</b><small>bruto ${money(summary.gross_total)}</small></div>
            <div class="metric"><span>Taxas pagas</span><b>${money(summary.fees_total)}</b><small>taxa atual: ${plan.fee_percent}%</small></div>
        </div>

        <div class="section-head"><div><h2>Seu plano MUV</h2><p>O plano define a taxa cobrada sobre cada pagamento de aluno.</p></div></div>
        <div class="plan-grid">
            <article class="panel plan-card ${!isPro ? 'current' : ''}">
                <span class="tag">${!isPro ? 'Plano atual' : 'Plano básico'}</span>
                <h3>${esc(essencial.name)}</h3><div class="plan-price">Grátis</div>
                <ul><li>Perfil no Match</li><li>Conversas ilimitadas</li><li>Taxa de <b>${essencial.fee_percent}%</b> por pagamento</li></ul>
            </article>
            <article class="panel plan-card pro ${isPro ? 'current' : ''}">
                <span class="tag">${isPro ? `Ativo até ${shortDate(plan.paid_until)}` : 'Recomendado'}</span>
                <h3>${esc(pro.name)}</h3><div class="plan-price">${money(pro.price_cents / 100)}<small>/mês</small></div>
                <ul><li>Tudo do Essencial</li><li>Taxa reduzida de <b>${pro.fee_percent}%</b></li><li>Destaque nas publicações do Blog</li></ul>
                <button class="btn lime" type="button" id="subscribe-pro">${isPro ? 'Renovar por mais 30 dias' : 'Assinar o Pro'}</button>
            </article>
        </div>

        <div class="grid dashrow" style="margin-top:20px">
            <section class="panel table-panel"><h3>Pagamentos recebidos</h3>
                ${data.received.length ? `<table class="data-table"><thead><tr><th>Data</th><th>Aluno</th><th>Bruto</th><th>Taxa</th><th>Líquido</th><th>Status</th></tr></thead><tbody>
                    ${data.received.map((payment) => `<tr><td>${shortDate(payment.paid_at || payment.created_at)}</td><td><span class="table-person">${avatar(payment.payer, 26)}${esc(payment.payer?.name || '')}</span></td><td>${money(payment.amount)}</td><td>${money(payment.platform_fee)}</td><td><b>${money(payment.net_amount)}</b></td><td><span class="tag pay-${payment.status}">${esc(PAYMENT_LABELS[payment.status] || payment.status)}</span></td></tr>`).join('')}
                </tbody></table>` : '<p class="tiny">Os pagamentos dos seus alunos aparecerão aqui.</p>'}
            </section>
            <section class="panel"><h3>Alunos ativos</h3>
                ${data.students.length ? data.students.map((request) => `<div class="student"><div class="request-person">${avatar(request.athlete, 36)}<div><b>${esc(request.athlete.name)}</b><br><span>${money(request.offer?.price)}/mês · ${request.cancel_at_period_end ? 'encerra' : 'renova'} em ${shortDate(request.paid_until)}</span></div></div></div>`).join('') : '<p class="tiny">Nenhum aluno ativo no momento.</p>'}
                <h3 style="margin-top:22px">Pagamentos do plano</h3>
                ${data.plan_payments.length ? data.plan_payments.map((payment) => `<div class="student"><div><b>${esc(payment.description)}</b><br><span>${shortDate(payment.created_at)} · ${money(payment.amount)}</span></div><span class="tag pay-${payment.status}">${esc(PAYMENT_LABELS[payment.status])}</span></div>`).join('') : '<p class="tiny">Você ainda não assinou o plano Pro.</p>'}
            </section>
        </div>`;

    root.querySelector('#subscribe-pro').addEventListener('click', async () => {
        showModal(`<div class="eyebrow">Plano Pro</div><h2>Assinar por ${money(pro.price_cents / 100)}</h2><p>Válido por 30 dias. A taxa sobre os pagamentos dos alunos cai para ${pro.fee_percent}%.</p><div id="plan-payment"></div>`);
        await mountPayment(document.getElementById('plan-payment'), {
            amount: pro.price_cents / 100,
            endpoint: '/coach/plan/pay',
            onApproved: async () => {
                closeModal();
                const me = await api('/auth/me');
                setUser(me.user);
                render(root);
            },
        });
    });
}
