import { api } from '../core/api.js';
import { store, setUser, loadUser } from '../core/state.js';
import { esc, toast, setBusy } from '../core/ui.js';

export async function render(root) {
    await loadUser();
    const user = store.user;
    const status = user.credential_status;

    root.innerHTML = `<div class="eyebrow">Validação profissional</div>
        <section class="panel admin-layout coach-credential-status">
            <h1>${status === 'rejected' ? 'Corrija sua documentação' : status === 'valid' ? 'Credencial validada' : 'Credencial em análise'}</h1>
            <p>${status === 'rejected' ? 'A análise pediu uma correção. Atualize os dados abaixo e envie novamente.' : status === 'valid' ? 'Sua credencial foi aprovada e seu perfil aparece no Match.' : 'Seu perfil fica oculto do Match enquanto a equipe analisa o comprovante. Enquanto isso, complete seu perfil profissional.'}</p>
            <p class="tiny">Registro informado: <b>${esc(user.credential_number || '—')}</b></p>
            ${status === 'rejected' && user.credential_review_note ? `<div class="dangerbox"><b>Motivo informado:</b> ${esc(user.credential_review_note)}</div>` : ''}
            ${status === 'rejected' ? `<form id="credential-form">
                <div class="field"><label for="updatedcref">Número de registro</label><input id="updatedcref" value="${esc(user.credential_number || '')}" placeholder="CREF 000000-G/XX"></div>
                <div class="field"><label for="updateddoc">Comprovante atualizado (foto ou PDF, até 4 MB)</label><input id="updateddoc" type="file" accept="image/jpeg,image/png,application/pdf"></div>
                <button class="btn lime" type="submit">Reenviar para análise</button></form>` : ''}
            <div class="cancelchoice">
                ${status === 'valid' ? '<a class="btn lime" href="/treinador" data-link>Ir para a área do treinador</a>' : ''}
                <a class="btn light" href="/perfil" data-link>Completar perfil profissional</a>
            </div>
        </section>`;

    root.querySelector('#credential-form')?.addEventListener('submit', async (event) => {
        event.preventDefault();
        const credential = root.querySelector('#updatedcref').value.trim();
        const proof = root.querySelector('#updateddoc').files[0];
        if (!credential || !proof) {
            toast('Informe o registro e anexe o comprovante atualizado.');
            return;
        }
        const body = new FormData();
        body.append('credential_number', credential);
        body.append('credential_document', proof);
        const button = event.currentTarget.querySelector('button');
        setBusy(button, true, 'Enviando…');
        try {
            const data = await api('/auth/credential', { method: 'POST', body });
            setUser(data.user);
            toast('Documentação reenviada para análise.');
            render(root);
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
