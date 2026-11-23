const authPageBeforeFlip=authPage;
authPage=function(r){
 authPageBeforeFlip(r);
 const layout=r.querySelector('.authlayout');
 if(layout)layout.classList.toggle('register-mode',MUV.authMode==='register');
};
go('home');
