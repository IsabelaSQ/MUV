// Conversa entre aluno e treinador (solicitação, proposta e acompanhamento).
import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, money, dateTime, confirmModal, STATUS_LABELS, setBusy, arrow } from '../core/ui.js';

const CHAT_OPEN = ['ongoing', 'offered', 'active'];

function bubble(message, request) {
    if (message.system) {
        return `<div class="chat-system">${esc(message.body)}</div>`;
    }
    const sender = message.sender || (message.mine ? request.me : request.other_person);
    return `<div class="chat-row ${message.mine ? 'me' : ''}">
        ${avatar(sender, 32, 'chat-avatar')}
        <div class="bubble ${message.mine ? 'me' : ''}">
            <div class="bubble-name">${esc(message.mine ? 'Você' : sender?.name)}</div>
            ${esc(message.body)}
            <div class="bubble-time">${dateTime(message.created_at)}</div>
        </div>
    </div>`;
}

export async function render(root, params) {
    let request;
    try {
        request = (await api(`/requests/${params.id}`)).request;
    } catch (error) {
        root.innerHTML = `<div class="deck-empty"><h2>Conversa indisponível</h2><p>${esc(error.message)}</p><a class="btn light" href="/" data-link>Voltar</a></div>`;
        return;
    }

    const isCoach = request.viewer_role === 'coach';
    const backHref = isCoach ? '/treinador' : '/aluno';

    const paint = () => {
        const other = request.other_person;
        const status = request.status;
        const canCancel = !isCoach && ['new', 'ongoing', 'offered'].includes(status);

        root.innerHTML = `<div class="eyebrow">${isCoach ? 'Solicitação de aluno' : 'Sua solicitação'}</div>
            <section class="request-chat panel">
                <div class="chat-header">
                    <div class="chat-person">${avatar(other, 52)}<div>
                        <h2>${esc(other.name)}</h2>
                        <span class="tag status-${status}">${esc(STATUS_LABELS[status] || status)}</span>
                        ${request.goal ? `<p class="tiny chat-goal">Objetivo: ${esc(request.goal)}</p>` : ''}
                    </div></div>
                    <div class="chat-header-actions">
                        <a class="btn back-button sm" href="${backHref}" data-link>${arrow('left')} Voltar</a>
                        ${canCancel ? '<button class="btn outline-danger sm" type="button" id="cancel-request">Cancelar solicitação</button>' : ''}
                    </div>
                </div>
                <div class="chatlog" id="chatlog">${request.messages.map((message) => bubble(message, request)).join('')}</div>
                ${status === 'new' && !isCoach ? '<p class="tiny">Aguardando resposta do treinador. O pedido expira em 3 dias.</p>' : ''}
                ${status === 'new' && isCoach ? `<div class="cancelchoice"><button class="btn light" type="button" data-action="decline">Recusar</button><button class="btn lime" type="button" data-action="open">Abrir conversa</button></div>` : ''}
                ${CHAT_OPEN.includes(status) ? `<form class="chat-composer" id="chat-form"><input id="chat-input" maxlength="2000" autocomplete="off" placeholder="${isCoach ? 'Escreva para seu aluno' : 'Escreva para seu treinador'}" aria-label="Mensagem"><button class="btn sm" type="submit">Enviar</button></form>` : ''}
                ${['ongoing', 'offered'].includes(status) && isCoach ? `<div class="cancelchoice"><button class="btn light" type="button" data-action="decline">Recusar</button><a class="btn lime" href="/proposta/${request.id}" data-link>${status === 'offered' ? 'Editar proposta' : 'Aceitar e montar proposta'}</a></div>` : ''}
                ${status === 'offered' && !isCoach ? `<div class="offerbox"><b>Proposta recebida</b><p>${esc(request.offer.plan)} · ${money(request.offer.price)}/mês · ${esc(request.offer.format)} · ${esc(request.offer.frequency)}</p><a class="btn lime" href="/pagamento/${request.id}" data-link>Revisar proposta ${arrow()}</a></div>` : ''}
                ${status === 'paused' && !isCoach ? `<div class="dangerbox">Acompanhamento pausado até a renovação.</div><a class="btn lime sm" href="/pagamento/${request.id}" data-link>Renovar agora</a>` : ''}
                ${['active', 'paused'].includes(status) && isCoach ? '<div class="cancelchoice"><button class="btn light sm" type="button" data-action="complete">Encerrar acompanhamento</button></div>' : ''}
                ${status === 'declined' && !isCoach ? '<a class="btn light sm" href="/match" data-link>Procurar outro treinador</a>' : ''}
                ${['completed', 'closed'].includes(status) && !isCoach && !request.reviewed ? `<a class="btn lime sm" href="/avaliar/${request.id}" data-link>Avaliar experiência</a>` : ''}
                ${['ongoing', 'offered'].includes(status) && !isCoach ? '<p class="tiny">Prescrições e dados de saúde só entram depois da contratação.</p>' : ''}
            </section>`;

        const log = root.querySelector('#chatlog');
        log.scrollTop = log.scrollHeight;

        root.querySelector('#chat-form')?.addEventListener('submit', async (event) => {
            event.preventDefault();
            const input = root.querySelector('#chat-input');
            const body = input.value.trim();
            if (!body) {
                return;
            }
            input.disabled = true;
            try {
                request = (await api(`/requests/${request.id}/messages`, { method: 'POST', body: { body } })).request;
                paint();
                root.querySelector('#chat-input')?.focus();
            } catch (error) {
                toast(error.message);
                input.disabled = false;
            }
        });

        root.querySelector('#cancel-request')?.addEventListener('click', async () => {
            const confirmed = await confirmModal({
                eyebrow: 'Cancelar solicitação',
                title: `Cancelar o pedido para ${other.name}?`,
                text: 'A conversa será encerrada e você poderá procurar outro treinador no Match.',
                confirmLabel: 'Cancelar solicitação',
                cancelLabel: 'Manter',
                danger: true,
            });
            if (confirmed) {
                await runAction('cancel', 'Solicitação cancelada.');
            }
        });

        root.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', async () => {
            const action = button.dataset.action;
            if (action === 'decline' && !(await confirmModal({ title: 'Recusar esta solicitação?', text: 'O aluno será avisado e poderá procurar outro treinador.', confirmLabel: 'Recusar', danger: true }))) {
                return;
            }
            if (action === 'complete' && !(await confirmModal({ title: 'Encerrar o acompanhamento?', text: 'A conversa será fechada e o aluno poderá avaliar a experiência.', confirmLabel: 'Encerrar' }))) {
                return;
            }
            setBusy(button, true);
            await runAction(action, { open: 'Conversa aberta.', decline: 'Solicitação recusada.', complete: 'Acompanhamento encerrado.' }[action]);
        }));
    };

    async function runAction(action, message) {
        try {
            request = (await api(`/requests/${request.id}/${action}`, { method: 'POST' })).request;
            toast(message);
            if (action === 'cancel') {
                navigate('/aluno');
                return;
            }
            paint();
        } catch (error) {
            toast(error.message);
            paint();
        }
    }

    paint();

    // Busca novas mensagens a cada 8 segundos enquanto a conversa estiver aberta.
    const poll = setInterval(async () => {
        if (!document.body.contains(root)) {
            clearInterval(poll);
            return;
        }
        const typing = root.querySelector('#chat-input');
        if (typing && typing.value) {
            return;
        }
        try {
            const fresh = (await api(`/requests/${request.id}`)).request;
            if (fresh.messages.length !== request.messages.length || fresh.status !== request.status) {
                request = fresh;
                paint();
            }
        } catch {
            clearInterval(poll);
        }
    }, 8000);
}
