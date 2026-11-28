import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { esc, toast, confirmModal } from '../core/ui.js';

const ARROW = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11m-4-4.5L15.5 10 11 14.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function readMoreButton(postId, label = 'Ler artigo') {
    return `<a class="btn read-more sm" href="/blog/${postId}" data-link>${label} ${ARROW}</a>`;
}

export function articleCard(post, { managed = false, badge = '' } = {}) {
    return `<article class="article-card">
        <div class="article-art">${post.cover_url ? `<img class="cover-image" src="${esc(post.cover_url)}" alt="" loading="lazy">` : '<div class="coach-cover-empty">MUV</div>'}</div>
        <div class="blogbody">
            <div class="coach-post-meta"><span class="tag">${esc(post.category)} · ${managed ? 'Você' : esc(post.author.name)}</span>${badge ? `<span class="tag">${esc(badge)}</span>` : ''}</div>
            <h3>${esc(post.title)}</h3>
            <p>${esc(post.excerpt)}</p>
            <div class="card-actions">
                ${managed ? `<a class="btn light sm" href="/blog/${post.id}/editar" data-link>Editar</a><button class="btn light sm danger-hover" type="button" data-delete="${post.id}">Excluir</button><a class="btn light sm" href="/blog/${post.id}" data-link>Ver</a>` : readMoreButton(post.id)}
            </div>
        </div>
    </article>`;
}

function shelf(id, title, subtitle, posts, options = {}) {
    return `<section class="blog-shelf">
        <div class="blog-shelf-head"><div><h2>${title}</h2><p>${subtitle}</p></div>
            <div class="blog-shelf-controls"><button type="button" data-scroll="${id}" data-dir="-1" aria-label="Anteriores">‹</button><button type="button" data-scroll="${id}" data-dir="1" aria-label="Próximos">›</button></div></div>
        <div class="blog-carousel" id="${id}">${posts.map((post) => articleCard(post, { badge: options.views ? `${post.views.toLocaleString('pt-BR')} leituras` : '' })).join('')}</div>
    </section>`;
}

export async function render(root) {
    const data = await api('/posts');
    const coachMode = store.user?.mode === 'coach';

    if (coachMode) {
        root.innerHTML = `<div class="eyebrow">Conteúdo e publicações</div>
            <section class="hero"><div><h1>Blog do treinador</h1><p>Publique orientações para seus alunos, atualize seus artigos e acompanhe os conteúdos em alta.</p></div>
                <a class="btn lime" href="/blog/novo" data-link>Nova publicação</a></section>
            <section class="coach-blog-section"><div class="coach-blog-section-head"><div><h2>Minhas publicações <span class="count">(${data.mine.length})</span></h2><p>Gerencie o que seus alunos e a comunidade podem ler.</p></div></div>
                <div class="bloggrid">${data.mine.length ? data.mine.map((post) => articleCard(post, { managed: true, badge: `${post.views} leituras` })).join('') : '<div class="coach-blog-empty"><h3>Você ainda não publicou</h3><p>Compartilhe dicas, orientações e novidades do seu trabalho.</p><a class="btn lime sm" href="/blog/novo" data-link>Criar primeira publicação →</a></div>'}</div></section>
            ${shelf('blog-popular', 'Posts em alta', 'Conteúdos populares da comunidade MUV.', data.popular, { views: true })}`;
    } else {
        // "Do seu treinador" só aparece para quem tem um treinador ativo.
        const myCoach = data.my_coach;
        root.innerHTML = `<div class="eyebrow">Conteúdo para sua jornada</div>
            <section class="hero"><div><h1>Blog</h1><p>Dicas gerais e publicações de treinadores. Conteúdo educativo não substitui orientação individual.</p></div></section>
            ${shelf('blog-popular', 'Artigos mais acessados', 'Conteúdos populares para apoiar sua jornada.', data.popular, { views: true })}
            ${myCoach && myCoach.posts.length ? shelf('blog-coach', 'Do seu treinador', `Publicações de ${esc(myCoach.coach.name)} para acompanhar seus treinos.`, myCoach.posts) : ''}
            ${shelf('blog-recent', 'Publicações recentes de treinadores', 'Novos conteúdos compartilhados pela comunidade MUV.', data.recent)}`;
    }

    root.addEventListener('click', async (event) => {
        const scroller = event.target.closest('[data-scroll]');
        if (scroller) {
            const track = root.querySelector(`#${scroller.dataset.scroll}`);
            track?.scrollBy({ left: Number(scroller.dataset.dir) * Math.max(260, track.clientWidth * 0.82), behavior: 'smooth' });
            return;
        }
        const deleteButton = event.target.closest('[data-delete]');
        if (deleteButton) {
            const confirmed = await confirmModal({ eyebrow: 'Excluir post', title: 'Remover publicação?', text: 'A publicação e os comentários dela serão removidos.', confirmLabel: 'Excluir', danger: true });
            if (!confirmed) {
                return;
            }
            try {
                await api(`/posts/${deleteButton.dataset.delete}`, { method: 'DELETE' });
                toast('Publicação excluída.');
                navigate('/blog', { replace: true });
            } catch (error) {
                toast(error.message);
            }
        }
    });
}
