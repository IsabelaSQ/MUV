import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, paragraphs, shortDate, confirmModal, arrow } from '../core/ui.js';

const REACTIONS = [['heart', '❤️', 'Coração'], ['like', '👍', 'Gostei'], ['dislike', '👎', 'Não gostei']];

function commentForm({ parentId = '', editId = '', value = '', label = 'Enviar comentário' } = {}) {
    return `<form class="blog-comment-form" data-parent="${parentId}" data-edit="${editId}">
        <textarea name="body" maxlength="500" required placeholder="${parentId ? 'Escreva sua resposta' : 'Escreva um comentário'}">${esc(value)}</textarea>
        <div class="blog-comment-form-actions"><button class="btn light sm" type="submit">${label}</button>${parentId || editId ? '<button class="btn light sm" type="button" data-cancel-form>Cancelar</button>' : ''}</div>
    </form>`;
}

export async function render(root, params) {
    const ui = { replyTo: null, editing: null };
    let data;

    const load = async () => {
        data = await api(`/posts/${params.id}`);
    };

    const renderComment = (comment) => `<div class="blog-comment">
        <div class="blog-comment-head">${avatar(comment.author, 28)}<b>${esc(comment.author.name)}</b>${comment.edited ? '<span class="blog-comment-edited">editado</span>' : ''}<span class="blog-comment-edited">${shortDate(comment.created_at)}</span></div>
        ${ui.editing === comment.id ? commentForm({ editId: comment.id, value: comment.body, label: 'Salvar edição' }) : `<p class="blog-comment-text">${esc(comment.body)}</p>`}
        <div class="blog-comment-actions">
            <button class="blog-comment-action ${comment.my_vote === 'like' ? 'selected' : ''}" type="button" data-vote="like" data-comment="${comment.id}">👍 ${comment.likes}</button>
            <button class="blog-comment-action ${comment.my_vote === 'dislike' ? 'selected' : ''}" type="button" data-vote="dislike" data-comment="${comment.id}">👎 ${comment.dislikes}</button>
            <button class="blog-comment-action" type="button" data-reply="${comment.id}">Responder</button>
            ${comment.mine && ui.editing !== comment.id ? `<button class="blog-comment-action" type="button" data-edit-comment="${comment.id}">Editar</button><button class="blog-comment-action danger" type="button" data-delete-comment="${comment.id}">Excluir</button>` : ''}
        </div>
        ${ui.replyTo === comment.id ? commentForm({ parentId: comment.id, label: 'Responder' }) : ''}
        ${comment.replies.length ? `<div class="blog-comment-replies">${comment.replies.map(renderComment).join('')}</div>` : ''}
    </div>`;

    const countComments = (comments) => comments.reduce((sum, comment) => sum + 1 + countComments(comment.replies), 0);

    const paint = () => {
        const { post, reactions, comments } = data;
        root.innerHTML = `<article class="blog-article-page">
            <a class="btn light sm" href="/blog" data-link>${arrow('left')} Voltar ao Blog</a>
            <div class="blog-article-cover">${post.cover_url ? `<img src="${esc(post.cover_url)}" alt="Capa: ${esc(post.title)}">` : ''}</div>
            <section class="blog-article-body">
                <div class="eyebrow">${esc(post.category)} · ${esc(post.author.name)}</div>
                <h1>${esc(post.title)}</h1>
                <div class="article-byline">${avatar(post.author, 36)}<span>Publicado por <b>${esc(post.author.name)}</b> · ${shortDate(post.created_at)} · ${post.views.toLocaleString('pt-BR')} leituras</span></div>
                <div class="blog-article-content">${paragraphs(post.body)}</div>
                <div class="article-reactions"><div class="article-reactions-label">O que você achou deste artigo?</div>
                    ${REACTIONS.map(([type, emoji, label]) => `<button class="article-reaction ${reactions.mine === type ? 'active' : ''}" type="button" data-react="${type}" aria-pressed="${reactions.mine === type}"><span class="article-reaction-emoji">${emoji}</span><span>${label}</span><span class="article-reaction-count">${reactions[type]}</span></button>`).join('')}
                </div>
                ${post.mine ? `<a class="btn light sm" href="/blog/${post.id}/editar" data-link>Editar publicação</a>` : ''}
            </section>
            <section class="blog-article-comments">
                ${post.comments_enabled
                    ? `<h2>Comentários (${countComments(comments)})</h2>${comments.length ? comments.map(renderComment).join('') : '<p class="tiny">Seja a primeira pessoa a comentar.</p>'}
                       ${store.user ? commentForm() : '<p class="tiny"><a href="/entrar" data-link class="authswitch">Entre</a> para comentar.</p>'}`
                    : '<h2>Comentários desativados</h2><p class="tiny">O autor optou por não receber comentários nesta publicação.</p>'}
            </section>
        </article>`;
    };

    const refresh = async () => {
        data = await api(`/posts/${params.id}`).catch(() => data);
        paint();
    };

    const requireLogin = () => {
        if (!store.user) {
            sessionStorage.setItem('muv-after-login', location.pathname);
            toast('Entre na sua conta para interagir.');
            navigate('/entrar');
            return true;
        }
        return false;
    };

    try {
        await load();
    } catch (error) {
        root.innerHTML = `<section class="panel"><h1>Artigo não encontrado</h1><p>${esc(error.message)}</p><a class="btn light" href="/blog" data-link>Voltar ao Blog</a></section>`;
        return;
    }
    paint();

    root.addEventListener('click', async (event) => {
        const react = event.target.closest('[data-react]');
        if (react) {
            if (requireLogin()) {
                return;
            }
            data = await api(`/posts/${params.id}/react`, { method: 'POST', body: { type: react.dataset.react } });
            paint();
            return;
        }
        const vote = event.target.closest('[data-vote]');
        if (vote) {
            if (requireLogin()) {
                return;
            }
            await api(`/comments/${vote.dataset.comment}/vote`, { method: 'POST', body: { value: vote.dataset.vote } });
            return refresh();
        }
        const reply = event.target.closest('[data-reply]');
        if (reply) {
            if (requireLogin()) {
                return;
            }
            ui.replyTo = Number(reply.dataset.reply);
            ui.editing = null;
            paint();
            return;
        }
        const edit = event.target.closest('[data-edit-comment]');
        if (edit) {
            ui.editing = Number(edit.dataset.editComment);
            ui.replyTo = null;
            paint();
            return;
        }
        if (event.target.closest('[data-cancel-form]')) {
            ui.editing = null;
            ui.replyTo = null;
            paint();
            return;
        }
        const remove = event.target.closest('[data-delete-comment]');
        if (remove) {
            const confirmed = await confirmModal({ eyebrow: 'Comentários', title: 'Excluir comentário?', text: 'O comentário e as respostas dele serão removidos.', confirmLabel: 'Excluir', danger: true });
            if (confirmed) {
                await api(`/comments/${remove.dataset.deleteComment}`, { method: 'DELETE' });
                toast('Comentário excluído.');
                refresh();
            }
        }
    });

    root.addEventListener('submit', async (event) => {
        const form = event.target.closest('.blog-comment-form');
        if (!form) {
            return;
        }
        event.preventDefault();
        const body = form.body.value.trim();
        if (!body) {
            toast('Escreva um comentário antes de enviar.');
            return;
        }
        try {
            if (form.dataset.edit) {
                await api(`/comments/${form.dataset.edit}`, { method: 'PUT', body: { body } });
                toast('Comentário atualizado.');
            } else {
                await api(`/posts/${params.id}/comments`, { method: 'POST', body: { body, parent_id: form.dataset.parent ? Number(form.dataset.parent) : null } });
                toast(form.dataset.parent ? 'Resposta publicada.' : 'Comentário publicado.');
            }
            ui.editing = null;
            ui.replyTo = null;
            refresh();
        } catch (error) {
            toast(error.message);
        }
    });
}
