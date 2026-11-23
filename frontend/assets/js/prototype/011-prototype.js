const authPageBeforeRoleCleanup=authPage;
authPage=function(r){
 authPageBeforeRoleCleanup(r);
 r.querySelectorAll('.rolepick button').forEach(button=>{button.innerHTML=button.innerHTML.replace(/^🏃\s*/,'').replace(/^🎓\s*/,'')});
};
