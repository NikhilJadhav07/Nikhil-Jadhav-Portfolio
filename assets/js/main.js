const $=s=>document.querySelector(s),nav=$('#nav');
$('#menu').onclick=()=>nav.classList.toggle('open');
nav.onclick=()=>nav.classList.remove('open');
$('#theme').onclick=()=>{const d=document.body.classList.toggle('dark');try{localStorage.setItem('dark',d?1:'')}catch(e){}};
try{if(localStorage.getItem('dark'))document.body.classList.add('dark')}catch(e){}
$('#form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);location.href=`mailto:nikhiljadhav2782@gmail.com?subject=${encodeURIComponent('Portfolio message from '+f.get('name'))}&body=${encodeURIComponent(f.get('message')+'\n\nReply to: '+f.get('email'))}`};
// hide resume and certificate links until the files are uploaded
if(location.protocol.startsWith('http'))document.querySelectorAll('a.file').forEach(a=>fetch(a.href,{method:'HEAD'}).then(r=>{if(!r.ok)a.hidden=true}));

// Mobile number: type it here once (example: '+91 98765 43210') and the Contact card appears.
const PHONE='';
if(PHONE){const c=$('#cx-phone');c.href='tel:'+PHONE.replace(/[^+\d]/g,'');c.querySelector('.cv').textContent=PHONE;c.hidden=false}

// Skills filter: All / AI Engineer / Data Analyst ("both" groups always stay)
document.querySelectorAll('.pills button').forEach(b=>b.onclick=()=>{
 document.querySelectorAll('.pills button').forEach(x=>x.classList.toggle('on',x===b));
 const f=b.dataset.f;
 document.querySelectorAll('.sg').forEach(g=>{g.hidden=!(f==='all'||g.dataset.role==='both'||g.dataset.role===f)});
});

// Services cards: 3D tilt + cursor glare (ported from the AI Canvas Glass Card). Skipped on touch and reduced motion.
if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('[data-tilt]').forEach(c=>{
 c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  c.style.setProperty('--ry',((x-.5)*10)+'deg');c.style.setProperty('--rx',((.5-y)*8)+'deg');c.style.setProperty('--mx',(x*100)+'%');c.style.setProperty('--my',(y*100)+'%')});
 c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')});
});
