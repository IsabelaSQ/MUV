window.muvFeedbacks=[
 {name:'Ana Carolina',sport:'Atleta de corrida',quote:'Ter um plano que cabe na minha rotina me ajudou a manter a constância.',photo:'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80'},
 {name:'Rafael Mendes',sport:'Atleta de força',quote:'A conversa inicial alinhou os objetivos antes de começar.',photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80'},
 {name:'Mariana Costa',sport:'Praticante de natação',quote:'Consegui organizar meus treinos de acordo com a minha semana.',photo:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=160&h=160&q=80'},
 {name:'Felipe Rocha',sport:'Ciclista amador',quote:'O acompanhamento me ajudou a entender como evoluir com consistência.',photo:'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&h=160&q=80'}
];
window.muvFeedbackPage=0;
function renderMuvFeedbacks(){
 const grid=window.muvFeedbackGrid;if(!grid)return;
 const start=window.muvFeedbackPage*2;
 grid.innerHTML=window.muvFeedbacks.slice(start,start+2).map(x=>`<article class="benefit testimonial-card"><img class="testimonial-photo" src="${x.photo}" alt="Foto ilustrativa de ${x.name}" loading="lazy"><div class="testimonial-copy"><div class="eyebrow">Exemplo demonstrativo</div><p>“${x.quote}”</p><b>${x.name}</b><small>${x.sport} · relato fictício</small></div></article>`).join('');
}
function moveMuvFeedbacks(direction){const pages=Math.ceil(window.muvFeedbacks.length/2);window.muvFeedbackPage=(window.muvFeedbackPage+direction+pages)%pages;renderMuvFeedbacks()}
const homePageBeforeCarousel=homePage;
homePage=function(r){
 homePageBeforeCarousel(r);
 const grid=r.querySelector('.publictestimonials');
 if(grid){window.muvFeedbackGrid=grid;window.muvFeedbackPage=0;renderMuvFeedbacks();const head=grid.previousElementSibling;if(head)head.insertAdjacentHTML('beforeend','<div class="testimonial-controls" aria-label="Navegar pelos depoimentos"><button type="button" onclick="moveMuvFeedbacks(-1)" aria-label="Feedbacks anteriores">‹</button><button type="button" onclick="moveMuvFeedbacks(1)" aria-label="Mais feedbacks">›</button></div>')}
 const tipsHead=[...r.querySelectorAll('.section-head')].find(x=>x.textContent.includes('Dicas para sua jornada'));
 if(tipsHead){tipsHead.querySelector('button')?.replaceChildren(document.createTextNode('Ver todos os posts →'));const posts=document.createElement('section');posts.className='home-featured-posts';posts.innerHTML=`<article class="home-featured-post"><div class="home-featured-art"><img src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?auto=format&fit=crop&w=900&h=500&q=85" alt="Pessoa correndo ao ar livre" loading="lazy"></div><div class="home-featured-body"><span class="tag">Mais lido · Corrida</span><h3>Como voltar a treinar depois de uma pausa</h3><p>Retome aos poucos e organize uma rotina que faça sentido para você.</p><button class="btn light sm" onclick="go('blog')">Ler publicação →</button></div></article><article class="home-featured-post"><div class="home-featured-art"><img src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&h=500&q=85" alt="Treino de força em academia" loading="lazy"></div><div class="home-featured-body"><span class="tag">Popular · Planejamento</span><h3>Como definir metas possíveis para seus treinos</h3><p>Pequenos objetivos ajudam a acompanhar o progresso com consistência.</p><button class="btn light sm" onclick="go('blog')">Ler publicação →</button></div></article><article class="home-featured-post"><div class="home-featured-art"><img src="https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&h=500&q=85" alt="Prática de bem-estar e alongamento" loading="lazy"></div><div class="home-featured-body"><span class="tag">Em destaque · Bem-estar</span><h3>Hábitos simples para apoiar sua rotina esportiva</h3><p>Descanso, organização e atenção ao corpo também fazem parte do treino.</p><button class="btn light sm" onclick="go('blog')">Ler publicação →</button></div></article>`;tipsHead.insertAdjacentElement('afterend',posts)}
};
go('home');
