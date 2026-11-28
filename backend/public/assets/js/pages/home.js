import { api } from '../core/api.js';
import { store } from '../core/state.js';
import { esc, arrow } from '../core/ui.js';

const FEEDBACKS = [
    { name: 'Ana Carolina', sport: 'Atleta de corrida', quote: 'Ter um plano que cabe na minha rotina me ajudou a manter a constância.', photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=160&h=160&q=80' },
    { name: 'Rafael Moreira', sport: 'Atleta de força', quote: 'A conversa inicial alinhou os objetivos antes de começar.', photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=160&h=160&q=80' },
    { name: 'Mariana Costa', sport: 'Praticante de natação', quote: 'Consegui organizar meus treinos de acordo com a minha semana.', photo: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&h=160&q=80' },
    { name: 'Felipe Rocha', sport: 'Ciclista amador', quote: 'O acompanhamento me ajudou a entender como evoluir com consistência.', photo: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=160&h=160&q=80' },
];

export async function render(root) {
    root.className = 'landing';
    const loggedIn = Boolean(store.user);

    root.innerHTML = `
        <section class="landinghero">
            <div>
                <div class="eyebrow">Treino com propósito. Evolução com parceria.</div>
                <h1>Encontre quem<br>vai levar você <em>mais longe.</em></h1>
                <p>Conectamos atletas a treinadores qualificados para criar planos alinhados aos seus objetivos, rotina e orçamento.</p>
                <div class="landactions">
                    <a class="btn lime" href="/match" data-link>Explorar treinadores ${arrow()}</a>
                    ${loggedIn ? '' : '<a class="btn outline" href="/cadastro?perfil=treinador" data-link>Sou treinador</a>'}
                </div>
            </div>
        </section>

        <section class="how">
            <div><div class="eyebrow" style="color:var(--lime)">Como funciona</div><h2>Da escolha do treinador à sua evolução.</h2><p>Encontre um profissional compatível, converse para alinhar expectativas e acompanhe seus treinos em um só lugar.</p></div>
            <div class="steps">
                <div class="step"><b>01</b><span>Conte sua modalidade, seus objetivos e sua rotina.</span></div>
                <div class="step"><b>02</b><span>Compare perfis com credenciais verificadas e solicite uma conversa.</span></div>
                <div class="step"><b>03</b><span>Alinhe o plano e acompanhe treinos, feedbacks e evolução.</span></div>
            </div>
        </section>

        <div class="section-head"><div><h2>Segurança e confiança</h2><p>Credenciais profissionais são analisadas antes do perfil aparecer na busca.</p></div></div>
        <section class="trustgrid">
            <article class="benefit"><div class="icon">✓</div><h3>Credenciais verificadas</h3><p>O status da validação fica visível no perfil.</p></article>
            <article class="benefit"><div class="icon">♡</div><h3>Avaliações confiáveis</h3><p>Alunos avaliam depois de uma experiência real de acompanhamento.</p></article>
            <article class="benefit"><div class="icon">⌑</div><h3>Privacidade</h3><p>Cada pessoa vê só os próprios dados. Dados de saúde só quando necessários.</p></article>
        </section>

        <div class="section-head"><div><h2>Histórias que inspiram</h2><p>Relatos fictícios para apresentar a experiência desejada.</p></div>
            <div class="testimonial-controls" aria-label="Navegar pelos depoimentos"><button type="button" data-feedback="-1" aria-label="Depoimentos anteriores">${arrow('prev')}</button><button type="button" data-feedback="1" aria-label="Mais depoimentos">${arrow('next')}</button></div>
        </div>
        <section class="publictestimonials" id="testimonials"></section>

        <div class="section-head"><div><h2>Dicas para sua jornada</h2><p>Orientações gerais e publicações de treinadores.</p></div><a class="btn dark sm see-all" href="/blog" data-link>Ver todos os posts ${arrow()}</a></div>
        <section class="home-featured-posts" id="home-posts"><p class="tiny">Carregando publicações…</p></section>

        <section class="publiccta">
            <div><h2>Pronto para dar o próximo passo?</h2><p>Explore os perfis ou crie sua conta para solicitar uma conversa.</p></div>
            <a class="btn lime" href="${loggedIn ? '/match' : '/cadastro'}" data-link>${loggedIn ? 'Encontrar treinador' : 'Criar minha conta'} ${arrow()}</a>
        </section>`;

    let page = 0;
    const grid = root.querySelector('#testimonials');
    const paint = () => {
        grid.innerHTML = FEEDBACKS.slice(page * 2, page * 2 + 2).map((item) => `
            <article class="benefit testimonial-card">
                <img class="testimonial-photo" src="${item.photo}" alt="Foto ilustrativa de ${esc(item.name)}" loading="lazy">
                <div class="testimonial-copy"><div class="eyebrow">Relato fictício</div><p>“${esc(item.quote)}”</p><b>${esc(item.name)}</b><small>${esc(item.sport)}</small></div>
            </article>`).join('');
    };
    paint();
    root.querySelectorAll('[data-feedback]').forEach((button) => button.addEventListener('click', () => {
        const pages = Math.ceil(FEEDBACKS.length / 2);
        page = (page + Number(button.dataset.feedback) + pages) % pages;
        paint();
    }));

    try {
        const data = await api('/posts');
        const tags = ['Mais lido', 'Popular', 'Em destaque'];
        root.querySelector('#home-posts').innerHTML = data.popular.slice(0, 3).map((post, index) => `
            <article class="home-featured-post">
                <div class="home-featured-art">${post.cover_url ? `<img src="${esc(post.cover_url)}" alt="" loading="lazy">` : ''}</div>
                <div class="home-featured-body"><span class="tag">${tags[index]} · ${esc(post.category)}</span><h3>${esc(post.title)}</h3><p>${esc(post.excerpt)}</p>
                <a class="btn read-more sm" href="/blog/${post.id}" data-link>Ler publicação ${arrow()}</a></div>
            </article>`).join('');
    } catch {
        root.querySelector('#home-posts').innerHTML = '';
    }
}
