const paintDeckBeforeReferencePreviews=paintDeck;
paintDeck=function(){
 paintDeckBeforeReferencePreviews();
 const mount=document.getElementById('deckmount');if(!mount)return;
 const centralActions=mount.querySelector('.deck-card.center .deck-actions');if(!centralActions)return;
 ['left','right'].forEach(side=>{const info=mount.querySelector(`.deck-card.${side} .swipe-info`);if(!info)return;const preview=centralActions.cloneNode(true);preview.classList.add('preview-actions');preview.querySelectorAll('button').forEach(button=>{button.disabled=true;button.removeAttribute('onclick');button.setAttribute('aria-hidden','true')});info.appendChild(preview)});
};
