/* Effects adapted from AI Canvas (aicanvas.me) and rewritten in plain JS for this static site:
   dot-grid, scramble-text, glass-dock, tilted-coverflow. */
(()=>{
const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const isDark=()=>document.body.classList.contains('dark');

/* ---------- 1. Dot Grid (hero background) ---------- */
(()=>{
 const cv=$('#dots');if(!cv)return;
 const ctx=cv.getContext('2d');
 const SP=20,RADIUS=130,PEAK=.92,ACCENT='149,124,192';
 let dots=[],w=0,h=0,m=null,raf=0,onscreen=true;

 function build(){
  const dpr=window.devicePixelRatio||1,r=cv.getBoundingClientRect();
  w=r.width;h=r.height;if(!w||!h)return;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  dots=[];const cols=Math.floor(w/SP)+2,rows=Math.floor(h/SP)+2,ox=(w%SP)/2,oy=(h%SP)/2;
  for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)dots.push({x:ox+x*SP,y:oy+y*SP,b:0});
  kick();
 }
 function frame(){
  raf=0;if(!onscreen)return;
  ctx.clearRect(0,0,w,h);
  const mx=m?m.x:-99999,my=m?m.y:-99999,r2=RADIUS*RADIUS,dark=isDark();
  const rest=dark?'255,255,255':'28,25,22',baseA=dark?.13:.25;
  const [r0,g0,b0]=rest.split(',').map(Number),[r1,g1,b1]=ACCENT.split(',').map(Number);
  let busy=false;
  for(const d of dots){
   const dx=d.x-mx,dy=d.y-my,dist2=dx*dx+dy*dy;
   const tgt=dist2<r2?Math.pow(1-Math.sqrt(dist2)/RADIUS,1.5):0;
   d.b+=(tgt>d.b?.16:.07)*(tgt-d.b);
   if(d.b<.004)d.b=0;else busy=true;
   const a=baseA+(PEAK-baseA)*d.b,sz=1+d.b*1.2;
   ctx.fillStyle=`rgba(${Math.round(r0+(r1-r0)*d.b)},${Math.round(g0+(g1-g0)*d.b)},${Math.round(b0+(b1-b0)*d.b)},${a.toFixed(2)})`;
   ctx.fillRect(d.x-sz/2,d.y-sz/2,sz,sz);
  }
  if(busy||m)raf=requestAnimationFrame(frame); // idle: stop the loop until the pointer moves again
 }
 function kick(){if(!raf)raf=requestAnimationFrame(frame)}
 function point(x,y){if(reduce.matches)return;const r=cv.getBoundingClientRect();m={x:x-r.left,y:y-r.top};kick()}

 addEventListener('mousemove',e=>point(e.clientX,e.clientY),{passive:true});
 addEventListener('touchmove',e=>{const t=e.touches[0];if(t)point(t.clientX,t.clientY)},{passive:true});
 const clear=()=>{m=null;kick()};
 addEventListener('touchend',clear,{passive:true});addEventListener('touchcancel',clear,{passive:true});
 document.addEventListener('mouseleave',clear);
 new ResizeObserver(build).observe(cv.parentElement);
 new IntersectionObserver(([e])=>{onscreen=e.isIntersecting;if(onscreen)kick()}).observe(cv.parentElement);
 new MutationObserver(kick).observe(document.body,{attributes:true,attributeFilter:['class']}); // redraw on theme change
 build();
})();

/* ---------- 2. Scramble Text (hero heading) ---------- */
(()=>{
 const words=[...document.querySelectorAll('.scr')];if(!words.length)return;
 const CHARS='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&!';
 const rnd=()=>CHARS[Math.floor(Math.random()*CHARS.length)];
 const items=words.map(el=>{
  const real=el.textContent;
  el.textContent='';
  const sr=document.createElement('span');sr.className='sr';sr.textContent=real; // screen readers get the real text
  const vis=document.createElement('span');vis.className='vis';vis.setAttribute('aria-hidden','true');vis.textContent=real;
  el.append(sr,vis);
  return {el,vis,real,timers:[],iv:0};
 });

 // lock each word's width so scrambled glyphs never shift the layout
 const lock=()=>items.forEach(o=>{o.el.style.width='';const prev=o.vis.innerHTML;o.vis.textContent=o.real;o.el.style.width=o.el.getBoundingClientRect().width+'px';o.vis.innerHTML=prev});
 const draw=(o,done)=>{o.vis.innerHTML=[...o.real].map((c,i)=>c===' '?' ':done.has(i)?c:`<span class="u">${rnd()}</span>`).join('')};
 function stop(o){o.timers.forEach(clearTimeout);o.timers=[];clearInterval(o.iv);o.iv=0}
 // each letter resolves left to right, 100 ms apart (as in the original)
 function play(o,delay=0){
  stop(o);
  const done=new Set(),idx=[...o.real].map((c,i)=>c===' '?-1:i).filter(i=>i>=0);
  o.timers.push(setTimeout(()=>{
   draw(o,done);o.iv=setInterval(()=>draw(o,done),60);
   idx.forEach((i,k)=>o.timers.push(setTimeout(()=>{
    done.add(i);draw(o,done);
    if(done.size===idx.length){stop(o);o.vis.textContent=o.real}
   },80+k*100)));
  },delay));
 }
 const run=()=>items.forEach((o,k)=>play(o,k*300));

 (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{
  lock();
  let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(lock,150)});
  if(reduce.matches)return;
  run();
  const h1=items[0].el.closest('h1');
  h1.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run()});
  h1.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')run()});
 });
})();

/* ---------- 3. Glass Dock (section navigation) ---------- */
(()=>{
 const nav=$('#nav');if(!nav)return;
 const links=[...nav.querySelectorAll('a')];
 const desktop=matchMedia('(min-width:851px)');
 const SIZE=44,RANGE=120,SCALE=1.55,LIFT=12;
 const cur=links.map(()=>SIZE);let mx=-1,raf=0;

 function paint(i,s){
  links[i].style.setProperty('--s',s+'px');
  links[i].style.setProperty('--y',-((s-SIZE)/(SIZE*SCALE-SIZE))*LIFT+'px');
 }
 function tick(){
  let busy=false;
  links.forEach((a,i)=>{
   let tgt=SIZE;
   if(mx>=0){const r=a.getBoundingClientRect(),d=Math.abs(mx-(r.left+r.width/2));tgt=SIZE+(SIZE*SCALE-SIZE)*Math.max(0,1-d/RANGE)}
   cur[i]+=(tgt-cur[i])*.25;
   if(Math.abs(tgt-cur[i])<.2)cur[i]=tgt;else busy=true;
   paint(i,cur[i]);
  });
  raf=busy?requestAnimationFrame(tick):0;
 }
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 const reset=()=>{mx=-1;links.forEach((a,i)=>{cur[i]=SIZE;a.style.removeProperty('--s');a.style.removeProperty('--y')})};
 nav.addEventListener('mousemove',e=>{if(!desktop.matches||reduce.matches)return;mx=e.clientX;kick()});
 nav.addEventListener('mouseleave',()=>{mx=-1;kick()});
 desktop.addEventListener('change',reset);

 // active section indicator
 const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
 const io=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;
  links.forEach(a=>a.removeAttribute('aria-current'));
  map.get(e.target.id)?.setAttribute('aria-current','true');
 }),{rootMargin:'-40% 0px -55% 0px'});
 map.forEach((_,id)=>{const s=document.getElementById(id);if(s)io.observe(s)});
})();

/* ---------- 4. Tilted Coverflow (projects) ---------- */
(()=>{
 const sec=$('#projects'),slider=sec&&sec.querySelector('.slider');if(!slider)return;
 const arrows=[...sec.querySelectorAll('[data-dir]')];
 const cards=[...slider.querySelectorAll('.card')];
 if(cards.length<2){arrows.forEach(b=>b.onclick=()=>slider.scrollBy({left:b.dataset.dir*440,behavior:'smooth'}));return}

 const N=cards.length,HALF=Math.floor(N/2);
 const ROT=14,ARC_Y=8,GAP=24,SCALES=[1,.86,.74,.62],STAGGER=90;
 const wide=matchMedia('(min-width:640px)');
 let focus=0,first=true,moved=false;

 // build the DOM
 sec.classList.add('js-flow');
 const flow=document.createElement('div');flow.className='flow';
 const stage=document.createElement('div');stage.className='cf-stage';stage.tabIndex=0;
 stage.setAttribute('role','group');stage.setAttribute('aria-roledescription','carousel');stage.setAttribute('aria-label','Projects');
 const nav=document.createElement('div');nav.className='cf-nav';
 const dotsEl=document.createElement('div');dotsEl.className='cf-dots';
 const hint=document.createElement('p');hint.className='cf-hint';hint.textContent='drag, click, or use the arrow keys';
 const status=document.createElement('p');status.className='sr';status.setAttribute('aria-live','polite');
 let panel=document.createElement('div');

 const titles=cards.map(c=>c.querySelector('h3').textContent);
 const btns=cards.map((c,i)=>{
  const b=document.createElement('button');b.type='button';b.className='cf-card';b.setAttribute('aria-label',titles[i]);
  const inner=document.createElement('div');inner.className='cf-in';inner.style.setProperty('--d',(7+i*.6)+'s');
  const shot=document.createElement('div');shot.className='cf-shot';
  c.querySelector('.shot').childNodes.forEach(n=>shot.append(n.cloneNode(true)));
  const cap=document.createElement('div');cap.className='cf-cap';cap.textContent=titles[i];
  inner.append(shot,cap);b.append(inner);stage.append(b);
  b.addEventListener('click',()=>{
   if(moved){moved=false;return}
   if(i!==focus){go(i);return}
   const im=cards[i].querySelector('.shot img'); // focused card: open the full screenshot
   if(im&&window.GlassViewer)GlassViewer.open(im.getAttribute('src'),titles[i],cards[i].querySelector('.tech').textContent,b);
  });
  return b;
 });
 const dots=cards.map((_,i)=>{
  const d=document.createElement('button');d.type='button';d.setAttribute('aria-label','Show '+titles[i]);
  d.onclick=()=>go(i);dotsEl.append(d);return d;
 });
 const prev=arrows.find(b=>b.dataset.dir==='-1'),next=arrows.find(b=>b.dataset.dir==='1');
 if(prev)prev.onclick=()=>step(-1);
 if(next)next.onclick=()=>step(1);
 nav.append(...[prev,dotsEl,next].filter(Boolean));
 const oldArrows=sec.querySelector('.arrows');if(oldArrows&&!oldArrows.children.length)oldArrows.remove();
 flow.append(stage,nav,hint,status,panel);
 slider.after(flow);

 // layout maths (same idea as the original: wrap offsets, shrinking scales, arc and tilt)
 const off=(i)=>{let o=i-focus;if(o>HALF)o-=N;if(o<-HALF)o+=N;return o};
 function layout(){
  const W=btns[0].offsetWidth,maxSide=Math.min(wide.matches?3:1,Math.floor((N-1)/2));
  const pos=[0];for(let k=1;k<=3;k++)pos[k]=pos[k-1]+(SCALES[k-1]/2+SCALES[k]/2)*W+GAP;
  btns.forEach((b,i)=>{
   const o=off(i),a=Math.abs(o),hide=a>maxSide,s=SCALES[a]??.6;
   b.style.transitionDelay=first?((HALF-a)*STAGGER)+'ms':'0ms';
   b.style.transform=`translate3d(${Math.sign(o)*pos[Math.min(a,3)]}px,${a*ARC_Y}px,0) rotateY(${-o*ROT}deg) scale(${s})`;
   b.style.opacity=hide?0:1;
   b.style.zIndex=N-a;
   b.style.pointerEvents=hide?'none':'auto';
   b.tabIndex=hide?-1:0;
   b.classList.toggle('is-focus',o===0);
   o===0?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current');
  });
 }
 function renderPanel(){
  const c=cards[focus].cloneNode(true);
  c.querySelector('.shot').remove();c.className='cf-panel';
  panel.replaceWith(c);panel=c; // re-created each time so the entrance animation replays
  dots.forEach((d,i)=>d.classList.toggle('on',i===focus));
  status.textContent=`Project ${focus+1} of ${N}: ${titles[focus]}`;
 }
 function go(i){focus=(i+N)%N;layout();renderPanel()}
 function step(d){go(focus+d)}

 // initial state: collapsed and small, then spring into place
 btns.forEach(b=>{b.style.transform='translate3d(0,70px,0) scale(.45)';b.style.opacity=0});
 renderPanel();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{layout();setTimeout(()=>{first=false},600)}));
 addEventListener('resize',layout);wide.addEventListener('change',layout);
 if(window.ResizeObserver)new ResizeObserver(layout).observe(stage);

 // drag / swipe (80 px or a quick flick)
 let sx=null,st=0;
 stage.addEventListener('pointerdown',e=>{sx=e.clientX;st=e.timeStamp;moved=false});
 addEventListener('pointercancel',()=>{sx=null});
 addEventListener('pointerup',e=>{
  if(sx==null)return;
  const dx=e.clientX-sx,v=dx/Math.max(1,e.timeStamp-st)*1000;sx=null;
  if(dx<-80||(v<-500&&dx<-15)){moved=true;step(1)}
  else if(dx>80||(v>500&&dx>15)){moved=true;step(-1)}
  else if(Math.abs(dx)>8)moved=true;
 });

 // keyboard: arrows work while the projects section is on screen
 let visible=false;
 new IntersectionObserver(([e])=>visible=e.isIntersecting,{threshold:.3}).observe(stage);
 addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const t=e.target;
  if(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable)return;
  if(!visible&&t!==stage)return;
  e.preventDefault();step(e.key==='ArrowRight'?1:-1);
 });
})();
})();
