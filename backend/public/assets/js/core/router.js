// Roteador simples baseado no endereço (History API).
// Cada página é um módulo em /assets/js/pages que exporta render(root, params, query).
import { store, homeFor } from './state.js';
import { renderLayout } from './layout.js';
import { closeModal, toast } from './ui.js';

// access: public (todos), guest (só deslogado), auth (logado), athlete, coach, admin.
const routes = [
    { path: '/', page: 'home', access: 'public' },
    { path: '/sobre', page: 'about', access: 'public' },
    { path: '/entrar', page: 'auth', access: 'guest', props: { mode: 'login' } },
    { path: '/cadastro', page: 'auth', access: 'guest', props: { mode: 'register' } },
    { path: '/redefinir-senha', page: 'reset-password', access: 'public' },
    { path: '/match', page: 'match', access: 'public' },
    { path: '/aluno', page: 'athlete', access: 'athlete' },
    { path: '/treino', page: 'workout', access: 'athlete' },
    { path: '/conversas/:id', page: 'conversation', access: 'auth' },
    { path: '/proposta/:id', page: 'offer', access: 'coach' },
    { path: '/pagamento/:id', page: 'checkout', access: 'athlete' },
    { path: '/pagamentos', page: 'payments', access: 'athlete' },
    { path: '/cancelar/:id', page: 'cancel', access: 'athlete' },
    { path: '/avaliar/:id', page: 'review', access: 'athlete' },
    { path: '/blog', page: 'blog', access: 'public' },
    { path: '/blog/novo', page: 'compose', access: 'coach' },
    { path: '/blog/:id/editar', page: 'compose', access: 'coach' },
    { path: '/blog/:id', page: 'article', access: 'public' },
    { path: '/perfil', page: 'profile', access: 'auth' },
    { path: '/configuracoes', page: 'settings', access: 'auth' },
    { path: '/treinador', page: 'coach', access: 'coach' },
    { path: '/financeiro', page: 'finance', access: 'coach' },
    { path: '/credencial', page: 'credential', access: 'coach' },
    { path: '/admin', page: 'admin', access: 'admin' },
];

function match(pathname) {
    const clean = pathname.replace(/\/+$/, '') || '/';
    for (const route of routes) {
        const keys = [];
        const pattern = new RegExp('^' + route.path.replace(/:(\w+)/g, (_, key) => {
            keys.push(key);
            return '([^/]+)';
        }) + '$');
        const result = clean.match(pattern);
        if (result) {
            const params = Object.fromEntries(keys.map((key, index) => [key, decodeURIComponent(result[index + 1])]));
            return { route, params };
        }
    }
    return null;
}

function allowed(route) {
    const user = store.user;
    switch (route.access) {
        case 'guest':
            return !user ? true : homeFor(user);
        case 'auth':
            return user ? true : '/entrar';
        case 'athlete':
            return user?.mode === 'athlete' ? true : (user ? homeFor(user) : '/entrar');
        case 'coach':
            return user?.mode === 'coach' ? true : (user ? homeFor(user) : '/entrar');
        case 'admin':
            return user?.mode === 'admin' ? true : (user ? homeFor(user) : '/entrar');
        default:
            return true;
    }
}

let renderToken = 0;

export async function navigate(path, { replace = false } = {}) {
    if (path === location.pathname + location.search && !replace) {
        return render();
    }
    history[replace ? 'replaceState' : 'pushState']({}, '', path);
    await render();
}

export async function render() {
    const token = ++renderToken;
    closeModal();
    const found = match(location.pathname);

    if (!found) {
        return navigate('/', { replace: true });
    }

    const permission = allowed(found.route);
    if (permission !== true) {
        if (found.route.access !== 'guest' && !store.user) {
            sessionStorage.setItem('muv-after-login', location.pathname + location.search);
            toast('Entre na sua conta para continuar.');
        }
        return navigate(permission, { replace: true });
    }

    renderLayout(found.route);

    // Troca o <main> por um novo para descartar ouvintes de eventos da tela anterior.
    const old = document.getElementById('screen');
    const root = old.cloneNode(false);
    root.className = 'main';
    root.innerHTML = '<div class="page-loading">Carregando…</div>';
    old.replaceWith(root);
    window.scrollTo({ top: 0 });

    try {
        const module = await import(`../pages/${found.route.page}.js`);
        if (token !== renderToken) {
            return;
        }
        await module.render(root, found.params, new URLSearchParams(location.search), found.route.props || {});
    } catch (error) {
        console.error(error);
        if (token === renderToken) {
            root.innerHTML = `<section class="deck-empty"><h2>Algo deu errado</h2><p>${error.message || 'Tente recarregar a página.'}</p><a class="btn light" href="/" data-link>Voltar ao início</a></section>`;
        }
    }
}

export function initRouter() {
    window.addEventListener('popstate', render);
    document.addEventListener('click', (event) => {
        const link = event.target.closest('a[data-link], [data-href]');
        if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) {
            return;
        }
        const href = link.getAttribute('href') || link.dataset.href;
        if (!href || href.startsWith('http')) {
            return;
        }
        event.preventDefault();
        navigate(href);
    });
}

export function afterLoginPath() {
    const saved = sessionStorage.getItem('muv-after-login');
    sessionStorage.removeItem('muv-after-login');
    return saved && !saved.startsWith('/entrar') && !saved.startsWith('/cadastro') ? saved : homeFor();
}
