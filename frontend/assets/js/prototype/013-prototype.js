const authPageBeforeConsentNotice=authPage;
authPage=function(r){
 authPageBeforeConsentNotice(r);
 const notice=r.querySelector('#aagree')?.closest('.authnote');
 if(notice){notice.classList.add('consentnote');notice.innerHTML='Ao criar sua conta, você concorda com os <a href="#" onclick="event.preventDefault();toast(\'Termos de uso demonstrativos\')">Termos de Uso</a> e a <a href="#" onclick="event.preventDefault();toast(\'Política de privacidade demonstrativa\')">Política de Privacidade</a>.'}
};
