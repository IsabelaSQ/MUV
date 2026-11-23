const studentPageSchedule=athletePage;athletePage=function(r){studentPageSchedule(r);if(MUV.pendingNextCoach&&MUV.hasCoach)r.insertAdjacentHTML('beforeend',`<section class="offerbox"><b>Próximo acompanhamento programado</b><p>${esc(MUV.pendingNextCoach.name)} · começa após o fim do seu período atual.</p></section>`)};
go('home');
