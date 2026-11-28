import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { esc, toast, resizeImage, setBusy } from '../core/ui.js';

const TOPICS = ['Corrida de rua', 'Corrida', 'Musculação', 'Treinamento funcional', 'Yoga', 'Pilates', 'Natação', 'Ciclismo', 'Triatlo', 'Artes marciais', 'Mobilidade', 'Recuperação', 'Planejamento', 'Bem-estar', 'Outro'];

export async function render(root, params) {
    let post = null;
    if (params.id) {
        const data = await api(`/posts/${params.id}`);
        if (!data.post.mine) {
            toast('Esta publicação não está disponível para edição.');
            navigate('/blog', { replace: true });
            return;
        }
        post = { ...data.post };
    }
    let coverUrl = post?.cover_url || null;

    root.innerHTML = `<div class="eyebrow">Blog do treinador</div>
        <section class="hero"><div><h1>${post ? 'Editar publicação' : 'Nova publicação'}</h1><p>Prepare um conteúdo claro e útil para seus alunos e para a comunidade MUV.</p></div></section>
        <form class="coach-editor-grid" id="compose-form">
            <section class="panel coach-editor-panel">
                <div class="field"><label for="coach-post-title">Título da publicação</label><input id="coach-post-title" maxlength="120" required value="${esc(post?.title || '')}" placeholder="Ex.: Como organizar a semana de treinos"></div>
                <div class="field"><label for="coach-post-category">Tema ou modalidade</label><select id="coach-post-category"><option value="">Selecione um tema</option>${TOPICS.map((topic) => `<option ${post?.category === topic ? 'selected' : ''}>${esc(topic)}</option>`).join('')}</select></div>
                <div class="field"><label for="coach-post-image">Foto de capa</label><input id="coach-post-image" type="file" accept="image/jpeg,image/png,image/webp"><small class="tiny">A imagem é ajustada automaticamente para caber no card.</small></div>
                <div class="field"><label for="coach-post-text">Conteúdo</label><textarea id="coach-post-text" maxlength="8000" required placeholder="Escreva sua orientação. Deixe uma linha em branco entre os parágrafos.">${esc(post?.body || '')}</textarea><small class="tiny"><span id="coach-post-charcount">${post?.body?.length || 0}</span>/8000 caracteres</small></div>
                <label class="coach-comments-setting" for="coach-post-comments"><span><b>Permitir comentários</b><small>Leitores poderão comentar nesta publicação.</small></span><input id="coach-post-comments" type="checkbox" ${post?.comments_enabled === false ? '' : 'checked'}></label>
                <div class="coach-editor-actions"><button class="btn lime" type="submit">${post ? 'Salvar alterações' : 'Publicar'}</button><a class="btn light" href="/blog" data-link>Cancelar</a></div>
            </section>
            <aside class="panel coach-editor-preview"><div class="eyebrow">Prévia do card</div>
                <article class="article-card" style="margin-top:12px">
                    <div class="article-art" id="preview-art"></div>
                    <div class="blogbody"><span class="tag" id="preview-category"></span><h3 id="preview-title"></h3><p id="preview-text"></p></div>
                </article>
            </aside>
        </form>`;

    const $ = (selector) => root.querySelector(selector);
    const preview = () => {
        $('#preview-title').textContent = $('#coach-post-title').value.trim() || 'Título da publicação';
        $('#preview-category').textContent = `${$('#coach-post-category').value || 'Treinamento'} · ${store.user.name}`;
        const text = $('#coach-post-text').value.trim();
        $('#preview-text').textContent = text ? text.slice(0, 160) + (text.length > 160 ? '…' : '') : 'A prévia do seu conteúdo aparece aqui.';
        $('#coach-post-charcount').textContent = String($('#coach-post-text').value.length);
        $('#preview-art').innerHTML = coverUrl ? `<img class="cover-image" src="${esc(coverUrl)}" alt="Prévia da capa">` : '<div class="coach-cover-empty">Sua foto de capa aparecerá aqui</div>';
    };
    preview();
    ['#coach-post-title', '#coach-post-text'].forEach((selector) => $(selector).addEventListener('input', preview));
    $('#coach-post-category').addEventListener('change', preview);

    $('#coach-post-image').addEventListener('change', async (event) => {
        const file = event.target.files[0];
        if (!file) {
            return;
        }
        try {
            const resized = await resizeImage(file, 1400);
            const body = new FormData();
            body.append('photo', resized);
            $('#preview-art').innerHTML = '<div class="coach-cover-empty">Enviando foto…</div>';
            coverUrl = (await api('/posts/cover', { method: 'POST', body })).url;
            preview();
        } catch (error) {
            toast(error.message);
            preview();
        }
    });

    $('#compose-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const title = $('#coach-post-title').value.trim();
        const body = $('#coach-post-text').value.trim();
        if (!title || !body) {
            toast('Preencha o título e o conteúdo da publicação.');
            return;
        }
        const button = event.currentTarget.querySelector('button[type="submit"]');
        setBusy(button, true, 'Salvando…');
        const payload = { title, body, category: $('#coach-post-category').value || null, cover_url: coverUrl, comments_enabled: $('#coach-post-comments').checked };
        try {
            const data = await api(post ? `/posts/${post.id}` : '/posts', { method: post ? 'PUT' : 'POST', body: payload });
            toast(post ? 'Publicação atualizada.' : 'Publicação publicada no Blog.');
            navigate(`/blog/${data.post.id}`);
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
