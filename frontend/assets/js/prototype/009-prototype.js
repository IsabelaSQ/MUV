const homePageBeforeCombinedHow=homePage;
homePage=function(r){
 homePageBeforeCombinedHow(r);
 r.querySelector('.benefits')?.remove();
 const how=r.querySelector('.how');
 if(how)how.innerHTML=`<div><div class="eyebrow" style="color:var(--lime)">Como funciona</div><h2>Da escolha do treinador à sua evolução.</h2><p>Encontre um profissional compatível, converse para alinhar expectativas e acompanhe seus treinos em um só lugar.</p></div><div class="steps"><div class="step"><b>01</b><span>Conte sua modalidade, seus objetivos e sua rotina.</span></div><div class="step"><b>02</b><span>Compare perfis com credenciais verificadas e solicite uma conversa.</span></div><div class="step"><b>03</b><span>Alinhe o plano e acompanhe treinos, feedbacks e evolução.</span></div></div>`;
};
go('home');
