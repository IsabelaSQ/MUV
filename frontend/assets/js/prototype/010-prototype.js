const homePageBeforeHeroCleanup=homePage;
homePage=function(r){
 homePageBeforeHeroCleanup(r);
 r.querySelector('.landinghero .heroart')?.remove();
 r.querySelector('.landinghero > div:first-child > div[style*="font-size:11px"]')?.remove();
};
go('home');
