const muvCoachPortraits=[
 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=1000&h=600&q=85',
 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1000&h=600&q=85'
];
const paintDeckBeforePhotosAndActions=paintDeck;
paintDeck=function(){
 paintDeckBeforePhotosAndActions();
 const mount=document.getElementById('deckmount');if(!mount)return;
 mount.querySelectorAll('.deck-card').forEach(card=>{const title=card.querySelector('.swipe-title h2')?.textContent||'';const coach=MUV.pool.find(c=>c.name===title);const person=card.querySelector('.swipe-person');if(person){const index=Math.max(0,MUV.pool.indexOf(coach))%muvCoachPortraits.length;person.outerHTML=`<img class="coach-photo" src="${esc(coach?.photo||muvCoachPortraits[index])}" alt="Foto de ${esc(title)}" loading="lazy">`}});
 const actions=mount.querySelector('.deck-actions');const info=mount.querySelector('.deck-card.center .swipe-info');if(actions&&info)info.appendChild(actions);
};
const searchPageBeforeBadgeRemoval=searchPage;
searchPage=function(r){searchPageBeforeBadgeRemoval(r);r.querySelector('.hero .coachbadge')?.remove()};
