import { api } from '../core/api.js';
import { navigate } from '../core/router.js';
import { esc, toast, showModal, closeModal, dateTime, confirmModal } from '../core/ui.js';

export async function render(root) {
    root.innerHTML = '<section class="panel admin-review-empty"><p>Carregando credenciais pendentes…</p></section>';
    let coaches;
    try {
        coaches = (await api('/admin/coach-credentials')).coaches;
    } catch (error) {
        root.innerHTML = `<div class="eyebrow">Painel de administração</div><section class="panel admin-review-empty"><h2>Não foi possível carregar a fila</h2><p>${esc(error.message)}</p></section>`;
        return;
    }

    root.innerHTML = `<div class="eyebrow">Painel de administração</div>
        <section class="hero admin-review-hero"><div><h1>Credenciais de treinadores</h1><p>Analise os dados enviados antes de liberar um perfil no Match.</p></div>
            <span class="tag">${coaches.length} pendente${coaches.length === 1 ? '' : 's'}</span></section>
        ${coaches.length ? `<div class="admin-review-grid">${coaches.map((coach) => `
            <article class="panel admin-review-card">
                <div class="admin-review-heading"><div><h2>${esc(coach.name)}</h2><p>${esc(coach.email)}</p></div><span class="tag">Em análise</span></div>
                <dl><div><dt>Registro profissional</dt><dd>${esc(coach.credential_number)}</dd></div><div><dt>Conta criada</dt><dd>${esc(dateTime(coach.submitted_at))}</dd></div></dl>
                <div class="admin-review-actions">
                    <a class="btn light" href="/api/admin/coach-credentials/${coach.id}/document" target="_blank" rel="noopener" ${coach.document_available ? '' : 'aria-disabled="true" style="pointer-events:none;opacity:.5"'}>${coach.document_available ? 'Abrir comprovante' : 'Sem comprovante'}</a>
                    <button class="btn light admin-reject-button" type="button" data-reject="${coach.id}">Recusar</button>
                    <button class="btn lime" type="button" data-approve="${coach.id}">Aprovar credencial</button>
                </div>
            </article>`).join('')}</div>` : '<section class="panel admin-review-empty"><h2>Nenhuma credencial pendente</h2><p>Novos cadastros de treinadores aparecerão aqui.</p></section>'}`;

    root.addEventListener('click', async (event) => {
        const approve = event.target.closest('[data-approve]');
        if (approve) {
            if (!(await confirmModal({ title: 'Aprovar esta credencial?', text: 'O perfil do treinador passa a aparecer no Match.', confirmLabel: 'Aprovar' }))) {
                return;
            }
            try {
                await api(`/admin/coach-credentials/${approve.dataset.approve}/approve`, { method: 'POST' });
                toast('Credencial aprovada. O perfil do treinador foi liberado.');
                navigate('/admin', { replace: true });
            } catch (error) {
                toast(error.message);
            }
            return;
        }
        const reject = event.target.closest('[data-reject]');
        if (reject) {
            showModal(`<form id="reject-form"><div class="eyebrow">Revisão da credencial</div><h2>Recusar documento</h2><p>Explique a correção necessária para o treinador.</p>
                <div class="field"><label for="reject-note">Motivo da recusa</label><textarea id="reject-note" rows="4" maxlength="1000" required placeholder="Ex.: O número de registro não está legível."></textarea></div>
                <button class="btn lime" type="submit">Confirmar recusa</button></form>`);
            document.getElementById('reject-form').addEventListener('submit', async (submitEvent) => {
                submitEvent.preventDefault();
                const note = document.getElementById('reject-note').value.trim();
                if (!note) {
                    toast('Informe o motivo da recusa.');
                    return;
                }
                try {
                    await api(`/admin/coach-credentials/${reject.dataset.reject}/reject`, { method: 'POST', body: { note } });
                    closeModal();
                    toast('Credencial recusada. O motivo ficará visível para o treinador.');
                    navigate('/admin', { replace: true });
                } catch (error) {
                    toast(error.message);
                }
            });
        }
    });
}
