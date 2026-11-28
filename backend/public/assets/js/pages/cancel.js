import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, shortDate, setBusy } from '../core/ui.js';

export async function render(root, params) {
    const { request } = await api(`/requests/${params.id}`);
    if (request.status !== 'active' || request.cancel_at_period_end) {
        navigate('/pagamentos', { replace: true });
        return;
    }

    root.innerHTML = `<div class="eyebrow">Gerenciar acompanhamento</div>
        <section class="hero"><div><h1>Revisar cancelamento</h1><p>Cancelar interrompe a próxima renovação. O acesso continua até o fim do período já pago.</p></div></section>
        <section class="cancelpanel">
            <div class="modalcoach">${avatar(request.coach, 46)}<div><b>${esc(request.coach.name)}</b><div class="tiny">Acompanhamento atual · acesso até ${shortDate(request.paid_until)}</div></div></div>
            <p>Depois do fim do período, a conversa fica encerrada e você pode contratar outro treinador no Match. Seus treinos e mensagens continuam no histórico.</p>
            <div class="field"><label for="cancel-reason">Motivo (opcional)</label><select id="cancel-reason"><option value="">Prefiro não informar</option><option>Quero outra especialidade</option><option>Preciso de outro formato</option><option>O plano não cabe no meu orçamento</option><option>Outro</option></select></div>
            <div class="cancelchoice"><a class="btn light" href="/aluno" data-link>Manter meu plano</a><button class="btn" type="button" id="confirm-cancel">Confirmar cancelamento</button></div>
        </section>`;

    root.querySelector('#confirm-cancel').addEventListener('click', async (event) => {
        setBusy(event.currentTarget, true, 'Cancelando…');
        try {
            await api(`/requests/${request.id}/cancel-renewal`, { method: 'POST', body: { reason: root.querySelector('#cancel-reason').value || null } });
            toast(`Renovação cancelada. Acesso mantido até ${shortDate(request.paid_until)}.`);
            navigate('/aluno');
        } catch (error) {
            toast(error.message);
            setBusy(event.currentTarget, false);
        }
    });
}
