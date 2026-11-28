import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { esc, avatar, toast, money, shortDate, STATUS_LABELS, setBusy, arrow } from '../core/ui.js';
import { TODAY_WORKOUT } from './workout.js';

function requestCard(request) {
    const coach = request.coach;
    const actions = [];
    if (['new', 'ongoing', 'offered'].includes(request.status)) {
        actions.push(`<a class="btn light sm" href="/conversas/${request.id}" data-link>Abrir conversa</a>`);
    }
    if (request.status === 'offered') {
        actions.push(`<a class="btn lime sm" href="/pagamento/${request.id}" data-link>Revisar proposta</a>`);
    }
    if (['declined', 'expired', 'cancelled'].includes(request.status)) {
        actions.push('<a class="btn light sm" href="/match" data-link>Procurar outro treinador</a>');
    }
    if (['completed', 'closed'].includes(request.status) && !request.reviewed) {
        actions.push(`<a class="btn lime sm" href="/avaliar/${request.id}" data-link>Avaliar experiência</a>`);
    }
    const hint = {
        new: 'Aguardando resposta · expira em 3 dias',
        ongoing: 'Converse para alinhar objetivos e rotina',
        offered: request.offer ? `${esc(request.offer.plan)} · ${money(request.offer.price)}/mês · ${esc(request.offer.format)}` : '',
        declined: 'O treinador não pôde seguir com o pedido',
        expired: 'Encerrada após 3 dias sem resposta',
        cancelled: 'Você cancelou esta solicitação',
        completed: request.reviewed ? 'Obrigado por avaliar!' : 'Conte como foi sua experiência',
        closed: request.reviewed ? 'Obrigado por avaliar!' : 'Período encerrado',
    }[request.status] || '';

    return `<article class="panel request-card ${request.status === 'offered' ? 'is-offer' : ''}">
        <div class="request-card-person">${avatar(coach, 46)}<div><b>${esc(coach.name)}</b><div class="tiny">${esc(coach.sport || '')}</div></div></div>
        <div class="request-card-status"><span class="tag status-${request.status}">${esc(STATUS_LABELS[request.status])}</span><p class="tiny">${hint}</p></div>
        <div class="request-card-actions">${actions.join('')}</div>
    </article>`;
}

function activeView(user, coaching) {
    const coach = coaching.coach;
    const paused = coaching.status === 'paused';
    return `
        <section class="hero"><div><h1>${paused ? 'Seu plano está pausado' : `Bora treinar, ${esc(user.first_name)}!`}</h1>
            <p>${paused ? 'O período pago terminou sem a renovação. Regularize para continuar.' : `Com ${esc(coach.name)} · plano ativo até ${shortDate(coaching.paid_until)}`}</p></div>
            ${paused ? `<a class="btn lime" href="/pagamento/${coaching.id}" data-link>Renovar acompanhamento ${arrow()}</a>` : '<a class="btn lime" href="/treino?iniciar=1" data-link>▶ Começar treino</a>'}
        </section>
        ${paused ? `<div class="dangerbox">O acompanhamento parou e será retomado assim que o pagamento for confirmado.</div>` : `
        <a class="panel today-workout" href="/treino" data-link>
            <span class="eyebrow">HOJE · TREINO PROGRAMADO</span>
            <h2 style="font:700 23px Manrope;margin:9px 0">${esc(TODAY_WORKOUT.title)}</h2>
            <p style="font-size:13px">${esc(TODAY_WORKOUT.subtitle)}. Envie seu feedback ao terminar.</p>
            <span class="workout-coach-byline">${avatar(coach, 36)}<span>Treino passado por<b>${esc(coach.name)}</b></span></span>
        </a>`}
        <div class="section-head"><div><h2>Resumo da semana</h2><p>Orientação de ${esc(coach.name)}</p></div><a class="btn light sm" href="/conversas/${coaching.id}" data-link>Conversar</a></div>
        <div class="grid dashboard">
            <div class="metric"><span>Treinos concluídos</span><b>3 <small>/ 5</small></b><small>2 planejados</small></div>
            <div class="metric"><span>Sequência</span><b>3 dias</b><small>No seu ritmo</small></div>
            <div class="metric"><span>Meta atual</span><b style="font-size:21px">${esc(user.athlete_profile?.goal || 'Definir meta')}</b><small>${esc(user.athlete_profile?.modality || '')}</small></div>
            <div class="metric"><span>Próximo check-in</span><b style="font-size:19px">Quarta · 18:30</b><small>Com ${esc(coach.name.split(' ')[0])}</small></div>
        </div>
        <div class="grid dashrow" style="margin-top:18px">
            <section class="panel">
                <h3>Como foi o último treino?</h3>
                <p class="tiny">Seu feedback vai direto para a conversa com ${esc(coach.name.split(' ')[0])}.</p>
                <div class="feedback-choices" role="radiogroup">
                    ${['🙂 Leve', '💪 Na medida', '😮‍💨 Puxado'].map((label) => `<button type="button" class="btn light sm" data-feeling="${esc(label)}">${label}</button>`).join('')}
                </div>
                <div class="field"><label for="feedback-note">Observação (opcional)</label><input id="feedback-note" maxlength="300" placeholder="Escreva para seu treinador"></div>
                <button class="btn sm" type="button" id="send-feedback" ${paused ? 'disabled' : ''}>Enviar feedback</button>
            </section>
            <section class="panel">
                <h3>Seu acompanhamento</h3>
                <div class="modalcoach">${avatar(coach, 46)}<div><b>${esc(coach.name)}</b><div class="tiny">${esc(coaching.offer?.plan || 'Plano mensal')} · ${money(coaching.offer?.price)}/mês</div></div></div>
                ${coaching.cancel_at_period_end
                    ? `<div class="dangerbox">Renovação cancelada. Acesso até ${shortDate(coaching.paid_until)}.</div><button class="btn light sm" type="button" id="resume-renewal">Manter meu plano</button>`
                    : `<p class="tiny">Próxima renovação em ${shortDate(coaching.paid_until)}.</p><a class="btn light sm" href="/cancelar/${coaching.id}" data-link>Cancelar ou trocar de treinador</a>`}
                <hr><a class="btn light sm" href="/pagamentos" data-link>Ver pagamentos</a> <a class="btn light sm" href="/blog" data-link>Ver Blog</a>
            </section>
        </div>`;
}

function emptyView(user) {
    const missing = user.athlete_profile?.missing || [];
    return `
        <section class="hero"><div><h1>Olá, ${esc(user.first_name)}</h1><p>${missing.length ? 'Complete seu perfil para receber recomendações de treinadores compatíveis.' : 'Seu perfil está completo. Agora é só encontrar um treinador.'}</p></div>
            <a class="btn lime" href="${missing.length ? '/perfil' : '/match'}" data-link>${missing.length ? 'Completar perfil' : 'Encontrar treinador'} ${arrow()}</a></section>
        <section class="panel student-empty-training"><span class="eyebrow">TREINO DE HOJE</span><h2 style="font:700 23px Manrope;margin:9px 0">Seu treino aparecerá aqui</h2>
            <p style="color:var(--muted);font-size:13px;max-width:650px;line-height:1.6">Depois de escolher um treinador e confirmar o acompanhamento, você encontrará aqui o treino do dia e poderá enviar seu feedback.</p>
            <a class="btn light sm" href="/match" data-link>Escolher treinador</a></section>
        ${missing.length ? `<section class="panel profile-incomplete" style="margin-top:16px"><h3>Personalize sua busca</h3><p class="tiny">Faltam: <b>${esc(missing.join(', '))}</b>.</p><a class="btn light sm" href="/perfil" data-link>Completar perfil</a></section>` : ''}`;
}

export async function render(root) {
    const user = store.user;
    const { requests } = await api('/requests');
    const coaching = requests.find((request) => ['active', 'paused'].includes(request.status) && !request.cancel_at_period_end)
        || requests.find((request) => ['active', 'paused'].includes(request.status));
    const others = requests.filter((request) => request !== coaching && !['active', 'paused'].includes(request.status));
    const offers = others.filter((request) => request.status === 'offered');
    const rest = others.filter((request) => request.status !== 'offered').slice(0, 6);

    root.innerHTML = `<div class="eyebrow">Área do Aluno</div>
        ${coaching ? activeView(user, coaching) : emptyView(user)}
        ${offers.length ? `<div class="section-head"><div><h2>Propostas para revisar</h2><p>Você só paga depois de revisar e confirmar.</p></div></div>${offers.map(requestCard).join('')}` : ''}
        ${rest.length ? `<div class="section-head"><div><h2>Suas solicitações</h2><p>Acompanhe as conversas com treinadores.</p></div></div>${rest.map(requestCard).join('')}` : ''}`;

    let feeling = '';
    root.querySelectorAll('[data-feeling]').forEach((button) => button.addEventListener('click', () => {
        feeling = button.dataset.feeling;
        root.querySelectorAll('[data-feeling]').forEach((other) => other.classList.toggle('selected', other === button));
    }));

    root.querySelector('#send-feedback')?.addEventListener('click', async (event) => {
        const note = root.querySelector('#feedback-note').value.trim();
        if (!feeling && !note) {
            toast('Escolha uma sensação ou escreva uma observação.');
            return;
        }
        setBusy(event.currentTarget, true, 'Enviando…');
        try {
            await api(`/requests/${coaching.id}/messages`, { method: 'POST', body: { body: `Feedback do treino: ${feeling || 'sem sensação marcada'}${note ? ` — ${note}` : ''}` } });
            toast(`Feedback enviado para ${coaching.coach.name}.`);
            root.querySelector('#feedback-note').value = '';
        } catch (error) {
            toast(error.message);
        }
        setBusy(event.currentTarget, false);
    });

    root.querySelector('#resume-renewal')?.addEventListener('click', async () => {
        try {
            await api(`/requests/${coaching.id}/resume-renewal`, { method: 'POST' });
            toast('Renovação reativada.');
            render(root);
        } catch (error) {
            toast(error.message);
        }
    });
}
