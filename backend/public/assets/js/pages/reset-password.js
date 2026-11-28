// Página de nova senha. Só funciona com o link enviado por e-mail (token + e-mail).
import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { esc, toast, setBusy } from '../core/ui.js';

function invalid(root) {
    root.innerHTML = `<section class="panel reset-panel">
        <div class="eyebrow">Redefinir senha</div>
        <h1>Link inválido ou expirado</h1>
        <p>Esta página só pode ser aberta pelo link enviado ao seu e-mail, e cada link vale por 60 minutos. Peça um novo link na tela de login.</p>
        <a class="btn lime" href="/entrar" data-link>Ir para o login</a>
    </section>`;
}

export async function render(root, params, query) {
    root.className = 'main';
    const token = query.get('token');
    const email = query.get('email');

    if (!token || !email) {
        invalid(root);
        return;
    }

    try {
        await api('/auth/reset-password/check', { method: 'POST', body: { token, email } });
    } catch {
        invalid(root);
        return;
    }

    // Remove o token da barra de endereço depois de validado.
    history.replaceState({}, '', '/redefinir-senha');

    root.innerHTML = `<section class="panel reset-panel">
        <div class="eyebrow">Redefinir senha</div>
        <h1>Crie uma nova senha</h1>
        <p>Conta: <b>${esc(email)}</b></p>
        <form id="reset-form" novalidate>
            <div class="field"><label for="new-password">Nova senha</label><input id="new-password" type="password" autocomplete="new-password" placeholder="Mínimo de 8 caracteres" required></div>
            <div class="field"><label for="new-password-confirm">Confirme a nova senha</label><input id="new-password-confirm" type="password" autocomplete="new-password" placeholder="Repita a senha" required></div>
            <ul class="password-hints"><li id="hint-length">Pelo menos 8 caracteres</li><li id="hint-match">As duas senhas iguais</li></ul>
            <button class="btn lime" type="submit">Salvar nova senha</button>
        </form>
    </section>`;

    const password = root.querySelector('#new-password');
    const confirmation = root.querySelector('#new-password-confirm');
    const updateHints = () => {
        root.querySelector('#hint-length').classList.toggle('ok', password.value.length >= 8);
        root.querySelector('#hint-match').classList.toggle('ok', password.value.length > 0 && password.value === confirmation.value);
    };
    password.addEventListener('input', updateHints);
    confirmation.addEventListener('input', updateHints);

    root.querySelector('#reset-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        if (password.value.length < 8 || password.value !== confirmation.value) {
            toast('Confira a nova senha e a confirmação.');
            return;
        }
        const button = event.currentTarget.querySelector('button');
        setBusy(button, true, 'Salvando…');
        try {
            const data = await api('/auth/reset-password', {
                method: 'POST',
                body: { token, email, password: password.value, password_confirmation: confirmation.value },
            });
            toast(data.message);
            navigate(store.user ? '/configuracoes' : '/entrar', { replace: true });
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
