// Entrar / Cadastrar. Os dois formulários ficam na mesma tela para que a troca
// entre eles seja animada (painel desliza e o formulário faz um fade), sem recarregar.
import { api } from '../core/api.js';
import { setUser } from '../core/state.js';
import { navigate, afterLoginPath } from '../core/router.js';
import { esc, toast, showModal, setBusy, arrow } from '../core/ui.js';

const ASIDE = {
    login: ['Uma boa parceria muda o jeito de treinar.', 'Entre para continuar sua jornada na MUV.'],
    register: ['Seu próximo treino começa com uma conexão.', 'Crie sua conta de aluno ou de treinador em poucos passos.'],
};

function roleButtons(name, selected, labels) {
    return `<div class="rolepick" role="radiogroup" aria-label="Tipo de conta">
        ${labels.map(([value, title, hint]) => `
            <button type="button" role="radio" aria-checked="${value === selected}" class="${value === selected ? 'selected' : ''}" data-role-group="${name}" data-role="${value}">${title}<small>${hint}</small></button>`).join('')}
    </div>`;
}

function loginForm() {
    return `<form id="login-form" class="auth-panel" novalidate>
        <h2>Bem-vindo de volta</h2>
        <p class="auth-sub">Escolha como você quer entrar.</p>
        ${roleButtons('login', 'athlete', [
            ['athlete', 'Aluno', 'Ver meus treinos e encontrar treinador'],
            ['coach', 'Treinador(a)', 'Gerenciar meus alunos e publicações'],
        ])}
        <div class="field"><label for="login-email">E-mail</label><input id="login-email" name="email" type="email" autocomplete="email" placeholder="voce@exemplo.com" required></div>
        <div class="field"><label for="login-password">Senha</label><input id="login-password" name="password" type="password" autocomplete="current-password" placeholder="Sua senha" required></div>
        <button class="btn lime" type="submit">Entrar ${arrow()}</button>
        <button class="btn light sm forgot-link" type="button" data-forgot>Esqueci minha senha</button>
        <p class="authnote">Ainda não tem conta? <a class="authswitch" href="/cadastro" data-switch="register">Cadastre-se</a></p>
    </form>`;
}

function registerForm(role) {
    return `<form id="register-form" class="auth-panel" novalidate>
        <h2>Crie sua conta</h2>
        <p class="auth-sub">Escolha o tipo de conta para acessar o ambiente certo.</p>
        ${roleButtons('register', role, [
            ['athlete', 'Aluno', 'Encontrar treinador e acompanhar treinos'],
            ['coach', 'Treinador(a)', 'Organizar alunos e prescrever treinos'],
        ])}
        <div class="field"><label for="reg-name">Nome completo</label><input id="reg-name" name="name" autocomplete="name" placeholder="Seu nome" required></div>
        <div class="field"><label for="reg-email">E-mail</label><input id="reg-email" name="email" type="email" autocomplete="email" placeholder="voce@exemplo.com" required></div>
        <div class="auth-two">
            <div class="field"><label for="reg-password">Senha</label><input id="reg-password" name="password" type="password" autocomplete="new-password" placeholder="Mínimo de 8 caracteres" required></div>
            <div class="field"><label for="reg-confirm">Confirme a senha</label><input id="reg-confirm" name="password_confirmation" type="password" autocomplete="new-password" placeholder="Repita a senha" required></div>
        </div>
        <div class="coach-fields" ${role === 'coach' ? '' : 'hidden'}>
            <div class="field"><label for="reg-cref">Registro profissional (CREF ou equivalente)</label><input id="reg-cref" name="credential_number" placeholder="CREF 000000-G/XX"></div>
            <div class="field"><label for="reg-doc">Comprovante (foto ou PDF, até 4 MB)</label><input id="reg-doc" class="file-input" name="credential_document" type="file" accept="image/jpeg,image/png,application/pdf"></div>
        </div>
        <label class="consent"><input type="checkbox" id="reg-terms" name="terms" value="1"> <span>Li e aceito os <a href="#" data-terms>Termos de Uso</a> e a <a href="#" data-terms>Política de Privacidade</a>.</span></label>
        <button class="btn lime" type="submit">Criar conta ${arrow()}</button>
        <p class="authnote">Já tem conta? <a class="authswitch" href="/entrar" data-switch="login">Entrar</a></p>
    </form>`;
}

export async function render(root, params, query, props) {
    let mode = props.mode;
    const initialRole = query.get('perfil') === 'treinador' ? 'coach' : 'athlete';

    root.className = 'main';
    root.innerHTML = `
        <div class="authlayout ${mode === 'register' ? 'register-mode' : ''}">
            <aside class="authaside">
                <div><div class="brand"><div>MUV<small>CONEXÃO QUE MOVE</small></div></div>
                <h2 id="aside-title">${ASIDE[mode][0]}</h2><p id="aside-text">${ASIDE[mode][1]}</p></div>
                <div style="font-size:11px;color:#bdc4bb">Credenciais profissionais passam por validação antes de o perfil aparecer no Match.</div>
            </aside>
            <section class="authform">
                <div class="eyebrow">Sua jornada começa aqui</div>
                <div class="tabrow" role="tablist">
                    <button type="button" role="tab" data-switch="login" class="${mode === 'login' ? 'active' : ''}">Entrar</button>
                    <button type="button" role="tab" data-switch="register" class="${mode === 'register' ? 'active' : ''}">Cadastrar</button>
                    <span class="tab-indicator" aria-hidden="true"></span>
                </div>
                <div class="auth-stage" id="auth-stage">${mode === 'login' ? loginForm() : registerForm(initialRole)}</div>
            </section>
        </div>`;

    const layout = root.querySelector('.authlayout');
    const stage = root.querySelector('#auth-stage');

    const switchTo = (next) => {
        if (next === mode) {
            return;
        }
        mode = next;
        history.replaceState({}, '', next === 'login' ? '/entrar' : '/cadastro');
        layout.classList.toggle('register-mode', next === 'register');
        root.querySelectorAll('.tabrow [data-switch]').forEach((tab) => tab.classList.toggle('active', tab.dataset.switch === next));
        root.querySelector('#aside-title').textContent = ASIDE[next][0];
        root.querySelector('#aside-text').textContent = ASIDE[next][1];

        stage.classList.add('is-leaving');
        setTimeout(() => {
            stage.innerHTML = next === 'login' ? loginForm() : registerForm('athlete');
            stage.classList.remove('is-leaving');
            stage.classList.add('is-entering');
            requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('is-entering')));
            bindForm();
        }, 220);
    };

    root.addEventListener('click', (event) => {
        const switcher = event.target.closest('[data-switch]');
        if (switcher) {
            event.preventDefault();
            switchTo(switcher.dataset.switch);
            return;
        }
        const roleButton = event.target.closest('[data-role]');
        if (roleButton) {
            roleButton.parentElement.querySelectorAll('[data-role]').forEach((button) => {
                const selected = button === roleButton;
                button.classList.toggle('selected', selected);
                button.setAttribute('aria-checked', String(selected));
            });
            const coachFields = root.querySelector('.coach-fields');
            if (coachFields && roleButton.dataset.roleGroup === 'register') {
                coachFields.hidden = roleButton.dataset.role !== 'coach';
            }
            return;
        }
        if (event.target.closest('[data-forgot]')) {
            openForgotPassword(root.querySelector('#login-email')?.value || '');
            return;
        }
        if (event.target.closest('[data-terms]')) {
            event.preventDefault();
            showModal('<div class="eyebrow">MUV</div><h2>Termos e privacidade</h2><p>Projeto acadêmico. Seus dados são usados apenas para manter sua conta e conectar você a treinadores. Cada pessoa acessa só as próprias informações e os pagamentos rodam em modo de teste.</p>');
        }
    });

    function selectedRole(group) {
        return root.querySelector(`[data-role-group="${group}"].selected`)?.dataset.role || 'athlete';
    }

    function bindForm() {
        root.querySelector('#login-form')?.addEventListener('submit', async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const email = form.email.value.trim();
            const password = form.password.value;
            if (!email || !password) {
                toast('Preencha e-mail e senha.');
                return;
            }
            const button = form.querySelector('button[type="submit"]');
            setBusy(button, true, 'Entrando…');
            try {
                const data = await api('/auth/login', { method: 'POST', body: { email, password, as: selectedRole('login') } });
                setUser(data.user);
                toast(`Olá, ${data.user.first_name}!`);
                navigate(afterLoginPath(), { replace: true });
            } catch (error) {
                toast(error.message);
                setBusy(button, false);
            }
        });

        root.querySelector('#register-form')?.addEventListener('submit', async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const role = selectedRole('register');
            if (form.password.value.length < 8) {
                toast('Use pelo menos 8 caracteres na senha.');
                return;
            }
            if (form.password.value !== form.password_confirmation.value) {
                toast('As senhas não conferem.');
                return;
            }
            if (!form.terms.checked) {
                toast('Aceite os termos para criar sua conta.');
                return;
            }
            if (role === 'coach' && (!form.credential_number.value.trim() || !form.credential_document.files.length)) {
                toast('Informe o registro profissional e anexe o comprovante.');
                return;
            }
            const body = new FormData();
            body.append('name', form.name.value.trim());
            body.append('email', form.email.value.trim());
            body.append('password', form.password.value);
            body.append('password_confirmation', form.password_confirmation.value);
            body.append('role', role);
            body.append('terms', '1');
            if (role === 'coach') {
                body.append('credential_number', form.credential_number.value.trim());
                body.append('credential_document', form.credential_document.files[0]);
            }
            const button = form.querySelector('button[type="submit"]');
            setBusy(button, true, 'Criando conta…');
            try {
                const data = await api('/auth/register', { method: 'POST', body });
                setUser(data.user);
                toast(role === 'coach' ? 'Cadastro enviado para análise da credencial.' : 'Conta criada! Complete seu perfil para encontrar treinadores.');
                navigate(role === 'coach' ? '/credencial' : '/perfil', { replace: true });
            } catch (error) {
                toast(error.message);
                setBusy(button, false);
            }
        });
    }

    bindForm();
}

function openForgotPassword(email) {
    showModal(`<form id="forgot-form">
        <div class="eyebrow">Recuperar acesso</div>
        <h2>Esqueceu a senha?</h2>
        <p>Informe o e-mail da sua conta. Se ele estiver cadastrado, você vai receber um link para criar uma nova senha.</p>
        <div class="field"><label for="forgot-email">E-mail</label><input id="forgot-email" type="email" required value="${esc(email)}" placeholder="voce@exemplo.com"></div>
        <button class="btn lime" type="submit">Enviar link</button>
    </form>`);
    document.getElementById('forgot-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = event.currentTarget.querySelector('button');
        const value = document.getElementById('forgot-email').value.trim();
        if (!value) {
            toast('Informe seu e-mail.');
            return;
        }
        setBusy(button, true, 'Enviando…');
        try {
            const data = await api('/auth/forgot-password', { method: 'POST', body: { email: value } });
            document.getElementById('modalcontent').innerHTML = `<div class="success show"><div class="check">✓</div><h2>Confira seu e-mail</h2><p>${esc(data.message)} O link vale por 60 minutos. Veja também a caixa de spam.</p><button class="btn" type="button" data-close-modal>Entendi</button></div>`;
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}

