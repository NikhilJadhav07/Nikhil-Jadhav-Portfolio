/* Image viewer adapted from the AI Canvas Glass Modal (aicanvas.me): deep glass blur, spring scale-in,
   staggered caption, rotating close button, focus returns to the trigger. Plain JS, no dependencies. */
(()=>{
 const gm=document.createElement('div');gm.className='gm';gm.setAttribute('role','dialog');gm.setAttribute('aria-modal','true');gm.setAttribute('aria-labelledby','gm-t');
 gm.innerHTML=`<div class="gm-card"><button type="button" class="gm-x" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button>
 <figure><img alt=""></figure><div class="gm-meta"><div><div class="gm-t" id="gm-t"></div><div class="gm-s"></div></div><a class="gm-open" target="_blank" rel="noopener">Open full image</a></div></div>`;
 document.body.append(gm);
 const q=s=>gm.querySelector(s),img=q('img'),x=q('.gm-x'),open=q('.gm-open');
 let last=null;

 function show(src,title,sub,trigger){
  last=trigger||document.activeElement;
  img.src=src;img.alt=title;q('.gm-t').textContent=title;q('.gm-s').textContent=sub||'';open.href=src;
  document.body.classList.add('gm-lock');
  requestAnimationFrame(()=>{gm.classList.add('open');x.focus({preventScroll:true})});
 }
 function hide(){
  gm.classList.remove('open');document.body.classList.remove('gm-lock');
  if(last&&last.focus)last.focus({preventScroll:true});
 }
 x.onclick=hide;
 gm.addEventListener('click',e=>{if(e.target===gm)hide()});
 addEventListener('keydown',e=>{
  if(!gm.classList.contains('open'))return;
  if(e.key==='Escape'){e.preventDefault();hide()}
  else if(e.key==='Tab'){ // keep focus inside the dialog
   const f=[x,open],i=f.indexOf(document.activeElement);
   e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus();
  }
 });
 window.GlassViewer={open:show};

 // certificate / achievement thumbnails: the normal link still works without JavaScript
 document.querySelectorAll('a.proof').forEach(a=>a.addEventListener('click',e=>{
  e.preventDefault();show(a.href,a.dataset.title,a.dataset.sub,a);
 }));
})();
