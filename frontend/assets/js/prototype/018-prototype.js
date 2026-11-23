function moveBlogCarousel(id,direction){const track=document.getElementById(id);if(track)track.scrollBy({left:direction*Math.max(260,track.clientWidth*.82),behavior:'smooth'})}
blogPage=function(r){
 r.className='main';
 const coachName=MUV.activeCoach?.name||'Marina Costa';
 const popularPosts=[
  {category:'Corrida',title:'Como começar a correr com constância',text:'Metas realistas, descanso e regularidade ajudam a construir uma rotina sustentável.',emoji:'🏃🏻‍♀️'},
  {category:'Planejamento',title:'Como definir metas possíveis para seus treinos',text:'Transforme objetivos grandes em passos menores e acompanhe sua evolução.',emoji:'🧭'},
  {category:'Bem-estar',title:'Hábitos simples para apoiar sua rotina esportiva',text:'Sono, organização e atenção ao corpo também fazem parte do treino.',emoji:'💧'},
  {category:'Recuperação',title:'Por que os dias leves também contam',text:'Alternar estímulos e recuperação ajuda a manter consistência ao longo das semanas.',emoji:'🧘'},
  {category:'Força',title:'Como encaixar o fortalecimento na semana',text:'Uma rotina simples de força pode complementar sua modalidade principal.',emoji:'💪'},
  {category:'Motivação',title:'O que fazer quando a rotina sai do plano',text:'Retomar com pequenos passos costuma funcionar melhor do que tentar compensar tudo.',emoji:'🌱'}
 ];
 const coachPosts=[
  {category:'Corrida',title:'Como ajustar o ritmo nos treinos intervalados',text:'Use o esforço percebido e a recuperação entre séries para manter o treino controlado.',emoji:'⏱️'},
  {category:'Treinamento',title:'Construindo uma semana de treino equilibrada',text:'Distribua sessões intensas, corridas leves e descanso de acordo com sua rotina.',emoji:'📅'},
  {category:'Recuperação',title:'Sinais de que seu corpo precisa de mais recuperação',text:'Sono, disposição e desconfortos persistentes ajudam a orientar os próximos passos.',emoji:'🌿'},
  {category:'Preparação',title:'Da rotina de treino ao dia da prova',text:'Planeje a progressão com antecedência e chegue à prova com confiança.',emoji:'🏅'},
  ...(MUV.posts||[]).filter(post=>post.author===coachName)
 ];
 const card=post=>`<article class="article-card"><div class="article-art">${post.emoji||'✍️'}</div><div class="blogbody"><span class="tag">${esc(post.category||'Treinamento')} · ${esc(post.author||'MUV')}</span><h3>${esc(post.title)}</h3><p>${esc(post.text)}</p><button class="btn light sm" onclick="toast('Artigo demonstrativo aberto')">Ler artigo →</button></div></article>`;
 const shelf=(id,title,subtitle,posts)=>`<section class="blog-shelf"><div class="blog-shelf-head"><div><h2>${title}</h2><p>${subtitle}</p></div><div class="blog-shelf-controls"><button onclick="moveBlogCarousel('${id}',-1)" aria-label="Artigos anteriores">‹</button><button onclick="moveBlogCarousel('${id}',1)" aria-label="Próximos artigos">›</button></div></div><div class="blog-carousel" id="${id}">${posts.map(post=>card(post)).join('')}</div></section>`;
 r.innerHTML=`<div class="eyebrow">Conteúdo para sua jornada</div><section class="hero"><div><h1>Blog</h1><p>Dicas gerais e publicações de treinadores. Conteúdo educativo não substitui orientação individual.</p></div></section>${shelf('blog-popular','Artigos mais acessados','Conteúdos populares para apoiar sua jornada.',popularPosts)}${shelf('blog-coach','Do seu treinador',`Publicações de ${esc(coachName)} para acompanhar seus treinos.`,coachPosts.map(post=>({...post,author:coachName})))}`;
};
