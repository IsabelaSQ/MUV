// Navbar, menu de perfil, menu de conversas e rodapé — iguais em todas as páginas
// de cada tipo de conta (visitante, aluno, treinador, administração).
import { api, resetCsrf } from './api.js';
import { store, setUser, homeFor } from './state.js';
import { navigate } from './router.js';
import { esc, avatar, toast, showModal, STATUS_LABELS } from './ui.js';

const NAVS = {
    guest: [
        { key: 'home', label: 'Home', href: '/' },
        { key: 'about', label: 'Sobre nós', href: '/sobre' },
    ],
    athlete: [
        { key: 'match', label: 'Match', href: '/match' },
        { key: 'athlete', label: 'Área do Aluno', href: '/aluno' },
        { key: 'blog', label: 'Blog', href: '/blog' },
    ],
    coach: [
        { key: 'coach', label: 'Área do treinador', href: '/treinador' },
        { key: 'blog', label: 'Blog', href: '/blog' },
        { key: 'finance', label: 'Financeiro', href: '/financeiro' },
    ],
    admin: [
        { key: 'admin', label: 'Administração', href: '/admin' },
        { key: 'blog', label: 'Blog', href: '/blog' },
    ],
};

// Qual item da navbar fica destacado em cada página. As páginas que não estão
// aqui (conversa, proposta, pagamento, Perfil, Configurações…) mantêm destacado
// o último item visitado, para a pessoa saber de onde veio.
const ACTIVE_BY_PAGE = {
    home: 'home', about: 'about', match: 'match', athlete: 'athlete', workout: 'athlete',
    blog: 'blog', article: 'blog', compose: 'blog', coach: 'coach', credential: 'coach',
    finance: 'finance', admin: 'admin',
};

const DEFAULT_ACTIVE = { guest: 'home', athlete: 'athlete', coach: 'coach', admin: 'admin' };

function activeNavKey(page, navKey) {
    const storageKey = `muv:nav:${navKey}`;
    const keys = NAVS[navKey].map((item) => item.key);
    const own = ACTIVE_BY_PAGE[page];
    if (own && keys.includes(own)) {
        sessionStorage.setItem(storageKey, own);
        return own;
    }
    const last = sessionStorage.getItem(storageKey);
    return keys.includes(last) ? last : DEFAULT_ACTIVE[navKey];
}

function profileMenuItems(user) {
    const items = [
        `<a href="/perfil" data-link>Perfil</a>`,
    ];
    if (user.mode === 'athlete') {
        items.push(`<a href="/pagamentos" data-link>Pagamentos</a>`);
    }
    if (user.mode === 'coach') {
        items.push(`<a href="/financeiro" data-link>Financeiro</a>`);
    }
    items.push(`<a href="/configuracoes" data-link>Configurações</a>`);
    if (user.role === 'coach') {
        items.push(user.mode === 'coach'
            ? `<button type="button" data-switch-mode="athlete">Entrar como aluno</button>`
            : `<button type="button" data-switch-mode="coach">Voltar para treinador</button>`);
    }
    items.push('<hr>', `<button type="button" data-logout>Sair da conta</button>`);
    return items.join('');
}

export function renderLayout(route) {
    const user = store.user;
    const navKey = user ? user.mode : 'guest';
    const active = activeNavKey(route.page, navKey);
    const nav = document.getElementById('mainnav');
    const actions = document.getElementById('useractions');
    const top = document.getElementById('topbar');

    top.classList.toggle('is-guest', !user);
    top.querySelector('.brand').setAttribute('href', user ? homeFor(user) : '/');

    // Na tela de login/cadastro fica só a logo.
    nav.hidden = route.page === 'auth';
    nav.innerHTML = nav.hidden ? '' : NAVS[navKey].map((item) => `<a class="navlink ${item.key === active ? 'active' : ''}" href="${item.href}" data-link>${esc(item.label)}</a>`).join('');

    if (!user) {
        // Na própria tela de login/cadastro não faz sentido mostrar os botões.
        actions.innerHTML = route.page === 'auth' ? '' : `
            <a class="btn outline sm nav-login" href="/entrar" data-link>Entrar</a>
            <a class="btn lime nav-register" href="/cadastro" data-link>Cadastrar</a>`;
    } else {
        actions.innerHTML = `
            <div id="userbadge" class="user">
                <button id="chattrigger" type="button" title="Mensagens" aria-label="Abrir conversas" aria-expanded="false">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/></svg>
                    <span class="chat-count" id="chat-count" hidden></span>
                </button>
                <button class="profile-pill" id="profiletrigger" type="button" aria-haspopup="true" aria-expanded="false">
                    ${avatar(user, 30)}<span>${esc(user.first_name)}</span>
                </button>
                <div class="profilemenu" id="profilemenu" hidden>${profileMenuItems(user)}</div>
                <div id="chatmenu" role="dialog" aria-label="Conversas" hidden></div>
            </div>`;
        bindUserMenus();
        refreshChatBadge();
    }

    renderFooter();
}

function bindUserMenus() {
    const profileButton = document.getElementById('profiletrigger');
    const profileMenu = document.getElementById('profilemenu');
    const chatButton = document.getElementById('chattrigger');
    const chatMenu = document.getElementById('chatmenu');

    profileButton.addEventListener('click', (event) => {
        event.stopPropagation();
        chatMenu.hidden = true;
        profileMenu.hidden = !profileMenu.hidden;
        profileButton.setAttribute('aria-expanded', String(!profileMenu.hidden));
    });

    chatButton.addEventListener('click', (event) => {
        event.stopPropagation();
        profileMenu.hidden = true;
        profileButton.setAttribute('aria-expanded', 'false');
        const opening = chatMenu.hidden;
        chatMenu.hidden = !opening;
        chatButton.setAttribute('aria-expanded', String(opening));
        if (opening) {
            renderChatMenu(chatMenu);
        }
    });

    profileMenu.addEventListener('click', async (event) => {
        if (event.target.closest('a')) {
            profileMenu.hidden = true;
        }
        const switchButton = event.target.closest('[data-switch-mode]');
        if (switchButton) {
            await switchMode(switchButton.dataset.switchMode);
        }
        if (event.target.closest('[data-logout]')) {
            await logout();
        }
    });
}

document.addEventListener('click', (event) => {
    const profileMenu = document.getElementById('profilemenu');
    const chatMenu = document.getElementById('chatmenu');
    if (profileMenu && !event.target.closest('#profilemenu')) {
        profileMenu.hidden = true;
        document.getElementById('profiletrigger')?.setAttribute('aria-expanded', 'false');
    }
    if (chatMenu && !event.target.closest('#chatmenu') && !event.target.closest('#chattrigger')) {
        chatMenu.hidden = true;
    }
});

async function switchMode(mode) {
    try {
        const data = await api('/auth/mode', { method: 'POST', body: { mode } });
        setUser(data.user);
        toast(mode === 'athlete' ? 'Você está navegando como aluno.' : 'Você voltou para a área do treinador.');
        navigate(homeFor(data.user));
    } catch (error) {
        toast(error.message);
    }
}

export async function logout() {
    try {
        await api('/auth/logout', { method: 'POST' });
    } catch {
        // Mesmo se a sessão já tiver expirado, limpamos a tela.
    }
    resetCsrf();
    setUser(null);
    toast('Você saiu da sua conta.');
    navigate('/');
}

let cachedRequests = [];

async function refreshChatBadge() {
    const badge = document.getElementById('chat-count');
    if (!badge || store.user?.mode === 'admin') {
        return;
    }
    try {
        const data = await api('/requests');
        cachedRequests = data.requests;
        const pending = cachedRequests.filter((request) => store.user.mode === 'coach'
            ? request.status === 'new'
            : request.status === 'offered').length;
        badge.hidden = !pending;
        badge.textContent = pending > 9 ? '9+' : String(pending);
    } catch {
        badge.hidden = true;
    }
}

async function renderChatMenu(menu) {
    menu.innerHTML = '<div class="chatmenu-empty">Carregando conversas…</div>';
    try {
        const data = await api('/requests');
        cachedRequests = data.requests;
    } catch (error) {
        menu.innerHTML = `<div class="chatmenu-empty">${esc(error.message)}</div>`;
        return;
    }
    const chats = cachedRequests.filter((request) => ['new', 'ongoing', 'offered', 'active', 'paused'].includes(request.status));
    menu.innerHTML = `<div class="chatmenu-head"><b>Conversas</b><span>${chats.length ? `${chats.length} conversa${chats.length === 1 ? '' : 's'}` : 'Suas mensagens e solicitações'}</span></div>
        ${chats.length ? chats.map((request) => `
            <a class="chatmenu-item" href="/conversas/${request.id}" data-link>
                ${avatar(request.other_person, 38, 'chatmenu-photo')}
                <span class="chatmenu-copy">
                    <span class="chatmenu-topline"><b>${esc(request.other_person.name)}</b><span class="chatmenu-status">${esc(STATUS_LABELS[request.status] || request.status)}</span></span>
                    <span class="chatmenu-preview">${esc(request.last_message || 'Conversa iniciada')}</span>
                </span>
            </a>`).join('') : '<div class="chatmenu-empty">Você ainda não tem conversas.<br>Quando houver uma solicitação ou mensagem, ela aparecerá aqui.</div>'}`;
    menu.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => { menu.hidden = true; }));
}

const LEGAL_TEXT = {
    termos: ['Termos de uso', 'A MUV é um projeto acadêmico que conecta alunos e treinadores. Os pagamentos rodam em modo de teste e nenhum valor real é cobrado. Ao usar a plataforma, você concorda em manter seus dados verdadeiros e respeitar as outras pessoas nas conversas e comentários.'],
    privacidade: ['Política de privacidade', 'Usamos nome, e-mail e preferências de treino apenas para manter sua conta e recomendar treinadores. Cada pessoa só acessa os próprios dados e as conversas das quais participa. Comprovantes profissionais são vistos apenas pela equipe de administração. Você pode baixar seus dados em Configurações.'],
    suporte: ['Suporte', 'Encontrou um problema? Escreva para suporte@muv.test contando o que aconteceu e em qual tela. Por ser um projeto acadêmico, este endereço é demonstrativo.'],
};

function renderFooter() {
    const footer = document.getElementById('footer');
    footer.innerHTML = `<b>MUV</b><div class="footerlinks"><a href="/sobre" data-link>Sobre nós</a><a href="#" data-legal="termos">Termos de uso</a><a href="#" data-legal="privacidade">Privacidade</a><a href="#" data-legal="suporte">Suporte</a></div><small>Projeto acadêmico · pagamentos em modo de teste</small>`;
    footer.querySelectorAll('[data-legal]').forEach((link) => link.addEventListener('click', (event) => {
        event.preventDefault();
        const [title, text] = LEGAL_TEXT[link.dataset.legal];
        showModal(`<div class="eyebrow">MUV</div><h2>${esc(title)}</h2><p>${esc(text)}</p>`);
    }));
}
