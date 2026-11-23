const homePageBeforeTestimonialPhotos=homePage;
homePage=function(r){
  homePageBeforeTestimonialPhotos(r);
  const grid=r.querySelector('.publictestimonials');
  if(!grid)return;
  grid.innerHTML=`
    <article class="benefit testimonial-card">
      <img class="testimonial-photo" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80" alt="Foto ilustrativa de Ana Carolina" loading="lazy">
      <div class="testimonial-copy"><div class="eyebrow">Exemplo demonstrativo</div><p>“Ter um plano que cabe na minha rotina me ajudou a manter a constância.”</p><b>Ana Carolina</b><small>Atleta de corrida · relato ilustrativo</small></div>
    </article>
    <article class="benefit testimonial-card">
      <img class="testimonial-photo" src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80" alt="Foto ilustrativa de Rafael Mendes" loading="lazy">
      <div class="testimonial-copy"><div class="eyebrow">Exemplo demonstrativo</div><p>“A conversa inicial alinhou os objetivos antes de começar.”</p><b>Rafael Mendes</b><small>Atleta de força · relato ilustrativo</small></div>
    </article>`;
};
go('home');
