import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { esc, toast, showModal, closeModal, setBusy } from '../core/ui.js';

const PREFERENCES_KEY = 'muv-preferences';

function loadPreferences() {
    try {
        return { training: true, messages: true, tips: false, personalization: true, analytics: false, ...JSON.parse(localStorage.getItem(PREFERENCES_KEY) || '{}') };
    } catch {
        return { training: true, messages: true, tips: false, personalization: true, analytics: false };
    }
}

export async function render(root) {
    const prefs = loadPreferences();
    const toggle = (key, title, text) => `<div class="settingrow"><div><b>${title}</b><p>${text}</p></div><input class="toggle" type="checkbox" data-pref="${key}" ${prefs[key] ? 'checked' : ''}></div>`;

    root.innerHTML = `<div class="eyebrow">Sua conta</div>
        <section class="hero"><div><h1>Configurações</h1><p>Notificações, privacidade e segurança da sua conta.</p></div></section>
        <div class="grid profilegrid settings-grid">
            <section class="panel"><h3>Notificações</h3>
                ${toggle('training', 'Treinos e alterações', 'Avisos sobre novos treinos e mudanças do treinador.')}
                ${toggle('messages', 'Mensagens e solicitações', 'Lembretes de conversas e propostas.')}
                ${toggle('tips', 'Dicas do Blog', 'Novos conteúdos da plataforma por e-mail.')}
            </section>
            <section class="panel"><h3>Privacidade e segurança</h3>
                ${toggle('personalization', 'Recomendações personalizadas', 'Usar suas preferências para ordenar o Match.')}
                ${toggle('analytics', 'Dados de uso', 'Compartilhar métricas de navegação, sem expor seu perfil.')}
                <div class="settingrow"><div><b>Senha</b><p>Troque a senha de acesso.</p></div><button class="btn light sm" type="button" id="change-password">Alterar</button></div>
                <div class="settingrow"><div><b>Meus dados</b><p>Baixe uma cópia das suas informações.</p></div><button class="btn light sm" type="button" id="download-data">Baixar</button></div>
            </section>
        </div>`;

    root.querySelectorAll('[data-pref]').forEach((input) => input.addEventListener('change', () => {
        prefs[input.dataset.pref] = input.checked;
        localStorage.setItem(PREFERENCES_KEY, JSON.stringify(prefs));
        toast('Preferência salva.');
    }));

    root.querySelector('#change-password').addEventListener('click', () => {
        showModal(`<form id="password-form"><div class="eyebrow">Segurança</div><h2>Alterar senha</h2>
            <div class="field"><label for="pw-current">Senha atual</label><input id="pw-current" type="password" autocomplete="current-password" required></div>
            <div class="field"><label for="pw-new">Nova senha</label><input id="pw-new" type="password" autocomplete="new-password" minlength="8" required></div>
            <div class="field"><label for="pw-confirm">Confirme a nova senha</label><input id="pw-confirm" type="password" autocomplete="new-password" minlength="8" required></div>
            <button class="btn lime" type="submit">Salvar nova senha</button></form>`);
        document.getElementById('password-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const button = event.currentTarget.querySelector('button');
            setBusy(button, true, 'Salvando…');
            try {
                const data = await api('/auth/password', { method: 'POST', body: {
                    current_password: document.getElementById('pw-current').value,
                    password: document.getElementById('pw-new').value,
                    password_confirmation: document.getElementById('pw-confirm').value,
                } });
                closeModal();
                toast(data.message);
            } catch (error) {
                toast(error.message);
                setBusy(button, false);
            }
        });
    });

    root.querySelector('#download-data').addEventListener('click', async () => {
        const [{ user }, requests] = await Promise.all([api('/auth/me'), api('/requests').catch(() => ({ requests: [] }))]);
        const payments = user.mode === 'athlete' ? await api('/payments').catch(() => ({ payments: [] })) : { payments: [] };
        const blob = new Blob([JSON.stringify({ conta: user, solicitacoes: requests.requests, pagamentos: payments.payments, preferencias: prefs }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `meus-dados-muv-${esc(store.user.first_name).toLowerCase()}.json`;
        link.click();
        URL.revokeObjectURL(url);
        toast('Cópia dos dados preparada.');
    });
}
