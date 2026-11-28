// Match: carrossel de treinadores validados, ordenados por compatibilidade.
import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { navigate } from '../core/router.js';
import { esc, avatar, toast, showModal, closeModal, money, stars, setBusy, shortDate, arrow } from '../core/ui.js';


export async function render(root) {
    const user = store.user;
    const isAthlete = user?.mode === 'athlete';
    const profile = user?.athlete_profile || {};
    const state = { coaches: [], index: 0 };

    root.innerHTML = `<div class="eyebrow">Match por objetivos e compatibilidade</div>
        <section class="hero"><div><h1>Encontre seu treinador</h1><p>${isAthlete && !profile.missing?.length ? 'Os perfis mais compatíveis com suas preferências aparecem primeiro.' : 'Use as setas para navegar pelos perfis.'} Gostou de alguém? Veja o perfil completo e solicite uma conversa.</p></div></section>
        <div id="match-notice"></div>
        <section class="grid filters match-filters">
            <div><label for="f-sport">Modalidade</label><select id="f-sport"><option value="">Todas</option></select></div>
            <div><label for="f-format">Formato</label><select id="f-format"><option value="">Qualquer</option><option>Remoto</option><option>Presencial</option><option>Híbrido</option></select></div>
            <div><label for="f-budget">Orçamento</label><select id="f-budget" ${user ? '' : 'disabled'}>${user ? '<option value="">Qualquer valor</option><option value="180">Até R$ 180</option><option value="220">Até R$ 220</option><option value="280">Até R$ 280</option><option value="350">Até R$ 350</option>' : '<option value="">Entre para filtrar por valor</option>'}</select></div>
            <div><label for="f-level">Nível</label><select id="f-level"><option value="">Qualquer nível</option><option>Iniciante</option><option>Intermediário</option><option>Avançado</option></select></div>
            <div><label for="f-availability">Disponibilidade</label><select id="f-availability"><option value="">Qualquer horário</option><option>Manhã</option><option>Tarde</option><option>Noite</option><option>Fins de semana</option></select></div>
            <div id="f-city-wrap" hidden><label for="f-city">Cidade (presencial)</label><input id="f-city" placeholder="Ex.: Joinville"></div>
        </section>
        <div class="section-head"><div><h2>Perfis compatíveis</h2><p id="match-count">Buscando treinadores…</p></div></div>
        <section id="deckmount"></section>`;

    const $ = (selector) => root.querySelector(selector);

    if (isAthlete && profile.missing?.length) {
        showModal(`<div class="eyebrow">Personalize sua busca</div><h2>Complete seu perfil primeiro</h2>
            <p>Assim ordenamos os treinadores pela compatibilidade com seus objetivos e rotina. Faltam: <b>${esc(profile.missing.join(', '))}</b>.</p>
            <a class="btn lime" href="/perfil" data-link>Completar perfil ${arrow()}</a><button class="btn light modal-back-action" type="button" data-close-modal>Agora não</button>`);
    }

    if (isAthlete) {
        const { requests } = await api('/requests');
        const current = requests.find((request) => request.status === 'active' && !request.cancel_at_period_end);
        if (current) {
            $('#match-notice').innerHTML = `<div class="offerbox match-current"><div class="modalcoach" style="margin:0;background:none;padding:0">${avatar(current.coach, 42)}<div><b>Você já treina com ${esc(current.coach.name)}</b><div class="tiny">Para contratar outro profissional, cancele a próxima renovação. Seu acesso continua até ${shortDate(current.paid_until)}.</div></div></div><a class="btn light sm" href="/cancelar/${current.id}" data-link>Gerenciar acompanhamento</a></div>`;
        }
    }

    async function load() {
        const params = new URLSearchParams();
        const add = (key, value) => value && params.set(key, value);
        add('sport', $('#f-sport').value);
        add('format', $('#f-format').value);
        add('max_price', $('#f-budget').value);
        add('level', $('#f-level').value);
        add('availability', $('#f-availability').value);
        if ($('#f-format').value !== 'Remoto') {
            add('city', $('#f-city').value.trim());
        }
        $('#f-city-wrap').hidden = !['Presencial', 'Híbrido'].includes($('#f-format').value);

        try {
            const data = await api(`/coaches?${params}`);
            state.coaches = data.coaches;
            state.index = 0;
            const sportSelect = $('#f-sport');
            if (sportSelect.options.length === 1) {
                sportSelect.insertAdjacentHTML('beforeend', data.sports.map((sport) => `<option>${esc(sport)}</option>`).join(''));
            }
            paint();
        } catch (error) {
            $('#deckmount').innerHTML = `<div class="deck-empty">${esc(error.message)}</div>`;
        }
    }

    function card(coach, position) {
        if (!coach) {
            return '';
        }
        return `<article class="deck-card ${position}" ${position !== 'center' ? `data-jump="${position === 'left' ? -1 : 1}"` : ''}>
            <div class="swipe-photo">
                <div class="swipe-topline"><span class="pill">${esc(coach.sport)}</span><span class="pill">✓ Credencial validada</span></div>
                ${coach.avatar_url ? `<img class="coach-photo" src="${esc(coach.avatar_url)}" alt="Foto de ${esc(coach.name)}" loading="lazy">` : ''}
            </div>
            <div class="swipe-info">
                <div class="swipe-title"><div><h2>${esc(coach.name)}</h2><p>${esc(coach.headline || '')}</p></div>
                    <div class="swipe-price">${coach.price ? money(coach.price) : 'Entre'}<small>${coach.price ? 'por mês' : 'para ver valores'}</small></div></div>
                <div class="rating">${stars(coach.rating)} <span style="color:var(--muted)">(${coach.reviews_count} avaliações)</span>${coach.city ? ` · <span style="color:var(--muted)">${esc(coach.city)}</span>` : ''}</div>
                <p class="swipe-bio">${esc(coach.about || '')}</p>
                <div class="swipe-tags">${coach.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}${coach.availability ? `<span class="tag">${esc(coach.availability)}</span>` : ''}</div>
                ${position === 'center' ? `<button class="btn profile-view" type="button" data-profile="${coach.id}">Ver perfil</button>
                <div class="deck-actions"><button class="btn lime" type="button" data-request="${coach.id}">Solicitar conversa</button></div>` : ''}
            </div>
        </article>`;
    }

    function paint() {
        const { coaches } = state;
        $('#match-count').textContent = coaches.length
            ? `${coaches.length} ${coaches.length === 1 ? 'perfil encontrado' : 'perfis encontrados'}, do mais ao menos compatível.`
            : 'Nenhum perfil com esses filtros.';
        if (!coaches.length) {
            $('#deckmount').innerHTML = '<div class="deck-empty"><h3>Nenhum perfil compatível</h3><p>Ajuste os filtros e tente outra combinação.</p><button class="btn light sm" type="button" id="clear-filters">Limpar filtros</button></div>';
            $('#clear-filters').addEventListener('click', () => {
                root.querySelectorAll('.match-filters select, .match-filters input').forEach((field) => { field.value = ''; });
                load();
            });
            return;
        }
        const i = state.index;
        $('#deckmount').innerHTML = `<div class="deck-shell">
            ${card(coaches[i - 1], 'left')}${card(coaches[i + 1], 'right')}${card(coaches[i], 'center')}
            <button class="deck-nav prev" type="button" data-move="-1" aria-label="Perfil anterior" ${i === 0 ? 'disabled' : ''}>${arrow('left')}</button>
            <button class="deck-nav next" type="button" data-move="1" aria-label="Próximo perfil" ${i === coaches.length - 1 ? 'disabled' : ''}>${arrow()}</button>
        </div><p class="deck-position">Perfil ${i + 1} de ${coaches.length}</p>`;
    }

    function move(delta) {
        state.index = Math.max(0, Math.min(state.coaches.length - 1, state.index + delta));
        paint();
    }

    root.querySelectorAll('.match-filters select').forEach((select) => select.addEventListener('change', load));
    let cityTimer;
    $('#f-city').addEventListener('input', () => { clearTimeout(cityTimer); cityTimer = setTimeout(load, 400); });

    root.addEventListener('click', (event) => {
        const mover = event.target.closest('[data-move], [data-jump]');
        if (mover) {
            move(Number(mover.dataset.move || mover.dataset.jump));
            return;
        }
        const profileButton = event.target.closest('[data-profile]');
        if (profileButton) {
            openCoachProfile(Number(profileButton.dataset.profile));
            return;
        }
        const requestButton = event.target.closest('[data-request]');
        if (requestButton) {
            const coach = state.coaches.find((item) => item.id === Number(requestButton.dataset.request));
            askForConversation(coach);
        }
    });

    let touchStart = null;
    root.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch' && event.target.closest('.deck-card')) {
            touchStart = { x: event.clientX, y: event.clientY };
        }
    });
    root.addEventListener('pointerup', (event) => {
        if (!touchStart) {
            return;
        }
        const dx = event.clientX - touchStart.x;
        const dy = event.clientY - touchStart.y;
        touchStart = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.3) {
            move(dx < 0 ? 1 : -1);
        }
    });

    await load();
}

async function openCoachProfile(coachId) {
    showModal('<p class="tiny">Carregando perfil…</p>', { wide: true });
    let data;
    try {
        data = await api(`/coaches/${coachId}`);
    } catch (error) {
        closeModal();
        toast(error.message);
        return;
    }
    const { coach, reviews, posts } = data;

    document.getElementById('modalcontent').innerHTML = `
        <div class="coach-profile-modal">
            <div class="coach-profile-cover" style="${coach.cover_url ? `background-image:url('${esc(coach.cover_url)}')` : ''}"></div>
            <div class="coach-profile-head">${avatar(coach, 84, 'coach-profile-avatar')}
                <div><div class="eyebrow">Perfil profissional</div><h2>${esc(coach.name)}</h2>
                <div class="tiny">${esc(coach.sport)} · ${stars(coach.rating)} (${coach.reviews_count} avaliações)${coach.city ? ` · ${esc(coach.city)}` : ''}</div></div>
            </div>
            <span class="verified">✓ Credencial validada</span>
            <p>${esc(coach.about || '')}</p>
            <div class="tags">${coach.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}${coach.availability ? `<span class="tag">${esc(coach.availability)}</span>` : ''}</div>
            <div class="price-row"><div class="price">${coach.price ? `${money(coach.price)}<small> / mês</small>` : '<small>Entre para consultar o valor</small>'}</div><span class="count">Acompanhamento mensal</span></div>

            <h3 class="coach-profile-section">Feedbacks de alunos</h3>
            ${reviews.length ? `<div class="coach-reviews">${reviews.map((review) => `
                <article class="coach-review">
                    <div class="coach-review-head">${avatar({ name: review.author_name, avatar_url: review.author_avatar_url }, 34)}<div><b>${esc(review.author_name)}</b><div class="review-stars" aria-label="${review.rating} de 5 estrelas">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div></div></div>
                    <p>${esc(review.comment || '')}</p>
                </article>`).join('')}</div>` : '<p class="tiny">Este treinador ainda não recebeu avaliações.</p>'}

            <h3 class="coach-profile-section">Artigos publicados por ${esc(coach.name.split(' ')[0])}</h3>
            ${posts.length ? `<div class="coach-top-posts">${posts.map((post) => `
                <a class="coach-top-post" href="/blog/${post.id}" data-link>
                    <span class="coach-top-post-art">${post.cover_url ? `<img src="${esc(post.cover_url)}" alt="" loading="lazy">` : ''}</span>
                    <span><b>${esc(post.title)}</b><small>${esc(post.category)} · ${shortDate(post.created_at)}</small></span>
                </a>`).join('')}</div>` : '<p class="tiny">Ainda não há publicações deste treinador.</p>'}

            <button class="btn lime" type="button" id="profile-request">Solicitar conversa</button>
        </div>`;
    document.querySelectorAll('#modalcontent [data-link]').forEach((link) => link.addEventListener('click', closeModal));
    document.getElementById('profile-request').addEventListener('click', () => askForConversation(coach));
}

function askForConversation(coach) {
    const user = store.user;
    if (!user) {
        sessionStorage.setItem('muv-after-login', '/match');
        toast('Crie uma conta de aluno ou entre para solicitar uma conversa.');
        navigate('/cadastro');
        return;
    }
    if (user.mode !== 'athlete') {
        toast(user.role === 'coach' ? 'Use "Entrar como aluno" no menu do perfil para contratar um treinador.' : 'Apenas alunos podem solicitar conversas.');
        return;
    }
    showModal(`<form id="request-form">
        <div class="eyebrow">Solicitar conversa</div>
        <div class="modalcoach">${avatar(coach, 46)}<div><b>${esc(coach.name)}</b><div class="tiny">${esc(coach.sport)} · ${coach.price ? money(coach.price) + '/mês' : ''}</div></div></div>
        <div class="field"><label for="request-goal">Conte um pouco do seu objetivo</label><textarea id="request-goal" rows="3" maxlength="300" required placeholder="Ex.: Quero correr meus primeiros 5 km"></textarea></div>
        <button class="btn lime" type="submit">Enviar solicitação</button>
        <p class="tiny" style="text-align:center">A solicitação não gera cobrança. O treinador responde em até 3 dias.</p>
    </form>`);
    document.getElementById('request-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        const goal = document.getElementById('request-goal').value.trim();
        if (!goal) {
            toast('Conte seu objetivo para enviar a solicitação.');
            return;
        }
        const button = event.currentTarget.querySelector('button');
        setBusy(button, true, 'Enviando…');
        try {
            const data = await api('/requests', { method: 'POST', body: { coach_id: coach.id, goal } });
            closeModal();
            toast('Solicitação enviada ao treinador.');
            navigate(`/conversas/${data.request.id}`);
        } catch (error) {
            toast(error.message);
            setBusy(button, false);
        }
    });
}
