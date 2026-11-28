import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { esc, avatar, money, shortDate, STATUS_LABELS, dateTime, arrow } from '../core/ui.js';

export async function render(root) {
    const user = store.user;
    const { requests } = await api('/requests');
    const open = requests.filter((request) => ['new', 'ongoing', 'offered'].includes(request.status));
    const students = requests.filter((request) => ['active', 'paused'].includes(request.status));
    const count = (status) => requests.filter((request) => request.status === status).length;
    const endingSoon = students.filter((request) => request.cancel_at_period_end);

    root.innerHTML = `<div class="eyebrow">Painel profissional</div>
        <section class="hero"><div><h1>Área do Treinador</h1><p>Olá, ${esc(user.first_name)}. Gerencie solicitações, alunos e publicações.</p></div>
            <a class="btn lime" href="/blog/novo" data-link>＋ Nova publicação</a></section>
        ${user.credential_status !== 'valid' ? '<div class="dangerbox">Sua credencial ainda não foi validada. Seu perfil fica oculto do Match. <a class="btn light sm" href="/credencial" data-link>Ver situação</a></div>' : ''}
        <div class="grid dashboard">
            <div class="metric"><span>Alunos ativos</span><b>${String(students.length).padStart(2, '0')}</b><small>pagamento confirmado</small></div>
            <div class="metric"><span>Novas solicitações</span><b>${String(count('new')).padStart(2, '0')}</b><small>aguardando resposta</small></div>
            <div class="metric"><span>Em andamento</span><b>${String(count('ongoing') + count('offered')).padStart(2, '0')}</b><small>conversas abertas</small></div>
            <div class="metric"><span>Credencial</span><b style="font-size:19px">${user.credential_status === 'valid' ? 'Validada' : user.credential_status === 'rejected' ? 'Corrigir' : 'Em análise'}</b><small>${user.credential_status === 'valid' ? 'perfil visível no Match' : 'perfil oculto'}</small></div>
        </div>
        <div class="grid dashrow">
            <section class="panel"><h3>Solicitações de alunos</h3>
                ${open.length ? open.map((request) => `<div class="request-row">
                    <div class="request-person">${avatar(request.athlete, 40)}<div><b>${esc(request.athlete.name)}</b><div class="tiny">${esc(STATUS_LABELS[request.status])} · ${dateTime(request.created_at)}</div><div class="tiny">${esc(request.goal || '')}</div></div></div>
                    <a class="btn ${request.status === 'new' ? 'lime' : 'light'} sm" href="/conversas/${request.id}" data-link>${request.status === 'new' ? 'Responder' : 'Ver conversa'}</a>
                </div>`).join('') : '<p class="tiny">As novas solicitações aparecerão aqui.</p>'}
            </section>
            <section class="panel"><h3>Para hoje</h3>
                <div class="schedule"><small>PRAZO DE RESPOSTA</small><b>Responder em até 3 dias</b><small>Depois disso, a solicitação expira.</small></div>
                ${endingSoon.map((request) => `<div class="dangerbox">${esc(request.athlete.name)} cancelou a renovação. Acesso até ${shortDate(request.paid_until)}.</div>`).join('')}
                <a class="btn light sm" style="margin-top:12px" href="/financeiro" data-link>Ver financeiro ${arrow()}</a>
            </section>
        </div>
        <section class="panel" style="margin-top:16px"><h3>Meus alunos</h3>
            ${students.length ? students.map((request) => `<div class="student">
                <div class="request-person">${avatar(request.athlete, 40)}<div><b>${esc(request.athlete.name)}</b><br><span>${esc(request.offer?.plan || 'Plano mensal')} · ${money(request.offer?.price)}/mês · ${request.status === 'paused' ? 'pagamento pendente' : `até ${shortDate(request.paid_until)}`}</span></div></div>
                <a class="btn light sm" href="/conversas/${request.id}" data-link>Abrir acompanhamento</a>
            </div>`).join('') : '<p class="tiny">Nenhum acompanhamento ativo.</p>'}
        </section>`;
}
