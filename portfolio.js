import {work,english,translate,setup} from './language.js'; import {chapter,sceneOrder} from './js/projects.js'; setup();
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
$('#projects').innerHTML=work.map(chapter).join(''); translate();
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const captions=$('.gp-hero-caption'),nav=$('.rail'),chapters=all('.gp-chapter'),links=all('.rail-list a');
const headerLinks=all('.gp-header-nav a');
const backup=$('#backup'), glassCards=all('.gp-glass,.gp-scene-intro');
const state={i:0,blend:0,travel:0,timings:[0],changed:true,calm:calm.matches};
let positions=[],ticking=false,contact=0;
// Devices without a 3D context use two prerendered layers per chapter.
const layers=[];
function layer(i){
  if(!layers[i]){
    const group=document.createElement('div');
    const scene=sceneOrder[i];
    group.hidden=true;
    group.className='plate plate-'+scene;
    group.style.zIndex=i;
    group.innerHTML='<img class="sky" alt="" src="assets/sky'+scene+'.webp"><div class="prop"><img alt="" src="assets/model'+scene+'.webp"></div>';
    backup.append(group);layers[i]=group;
  }
  return layers[i];
}
function showBackup(){
  const {i,blend,travel,timings}=state;
  const radius=Math.hypot(innerWidth,innerHeight)*.5;
  if(i<5)layer(i+1);
  layer(i);
  layers.forEach((g,j)=>{
    const incoming=j===i+1 && blend>0;
    g.hidden=j!==i&&!incoming;
    if(g.hidden)return;
    const pan=smooth((travel-.04)/.72);
    g.style.setProperty('--pan',pan);
    g.style.setProperty('--read',smooth((timings[j]-1.05)/1.32));
    g.style.setProperty('--enter',incoming?(1-blend):0);
    g.style.setProperty('--dolly',travel);
    g.style.maskImage=incoming&&!state.calm?'radial-gradient(circle at center,black '+((radius+200)*blend-199)+'px,transparent '+((radius+200)*blend)+'px)':'';
    g.style.opacity=incoming&&state.calm?blend:1;
  });
}
function sync(){
  ticking=false;
  const y=Math.max(scrollY,0),h=innerHeight;
  const ratio=clamp(y/h/.49);
  const fade=smooth(ratio);
  captions.style.setProperty('--pass-fade',1-fade);
  captions.style.setProperty('--pass-offset',(-54*ratio)+'px');
  captions.inert=fade>.97;
  const threshold=positions[0]-h*.38;
  nav.style.opacity=smooth((y-threshold)/(.27*h));nav.inert=y<threshold;
  state.travel=calm.matches?0:Math.min(1.46,y/h);
  state.i=0;state.blend=0;state.changed=true;state.calm=calm.matches;
  for(const [j,pos] of positions.entries()){
    const distance=(y-pos)/h;
    const start=j===0?-.88:-.77,end=-.065;
    const progress=clamp((distance-start)/(end-start));
    if(progress>=1)state.i=j+1;else if(progress>0)state.blend=progress;
    state.timings[j+1]=calm.matches?1.05:distance<0?clamp(1+distance/.88)*1.05:1.05+3.35*clamp(distance/Math.max(1.4,((positions[j+1]||document.body.scrollHeight)-pos)/h-.48));
  }
  const current=Math.max(0,state.i-(state.blend<.52?1:0));
  links.forEach(el=>el.classList.toggle('selected',el.hash==='#'+chapters[current].id));
  const active=scrollY+innerHeight>document.documentElement.scrollHeight-42||scrollY>contact-h*.42?4:
    y<threshold?0:current===0?1:current===4?3:2;
  headerLinks.forEach((el,j)=>{if(j===active)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
  const bar=innerWidth<=600?59:innerWidth<=939?66:78;
  const bounds=glassCards.map(card=>card.getBoundingClientRect());
  glassCards.forEach((card,j)=>{
    const {top,bottom}=bounds[j],limit=bar-top;
    if(top<bar&&bottom>0)card.style.maskImage='linear-gradient(transparent '+limit+'px,black '+(limit+22)+'px)';
    else if(card.style.maskImage)card.style.maskImage='';
  });
  if(!document.documentElement.classList.contains('rendered'))showBackup();
}
function measure(){
  positions=chapters.map(c=>c.getBoundingClientRect().top+scrollY);
  contact=$('#contact').getBoundingClientRect().top+scrollY;
  sync();
}
function scroll(){if(!ticking){ticking=true;requestAnimationFrame(sync)}}
window.addEventListener('scroll',scroll,{passive:true});
window.addEventListener('resize',measure);calm.addEventListener('change',measure);
new ResizeObserver(measure).observe($('main'));
window.addEventListener('pageshow',measure);
// Warm the remaining fallback artwork for direct jumps from the sidebar.
window.addEventListener('load',()=>{
  const idle=window.requestIdleCallback || (fn=>setTimeout(fn,600));
  idle(()=>{
    if(!document.documentElement.classList.contains('rendered') && !navigator.connection?.saveData)
      sceneOrder.forEach((_,i)=>layer(i));
  });
},{once:true});
document.addEventListener('pointermove',e=>{
  if(calm.matches||document.documentElement.classList.contains("rendered")||state.i!==0||e.pointerType==='touch')return;
  backup.style.setProperty('--rx',(0.5-e.clientY/innerHeight)*15+'deg');
  backup.style.setProperty('--ry',(e.clientX/innerWidth-0.5)*25+'deg');
},{passive:true});

all('.gp-project').forEach((article,i)=>{
  const p=work[i],cover=article.querySelector('.gp-project-cover'),img=cover.querySelector('img');
  const buttons=[...article.querySelectorAll('button')];
  let selected=0,x=0,y=0;
  function show(j){
    if(selected!==j&&!calm.matches)img.animate([{opacity:.3},{opacity:1}],{duration:380});
    selected=j;
    const [label,top,height]=p.frames[j];
    cover.style.aspectRatio='1 / '+height;
    img.alt=label;
    img.style.transform='translateY(-'+100*top+'%)';
    buttons.forEach((el,k)=>el.setAttribute('aria-pressed',j===k));
  }
  show(0);
  buttons.forEach((b,j)=>b.onclick=()=>show(j));
  cover.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
  cover.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
    if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.3)){if(e.cancelable)e.preventDefault();show(1-selected)}
  });
});
const strip=$('.life-strip'),pics=all('.life-strip img');
const at=()=>Math.max(0,Math.min(pics.length-1,Math.round(strip.scrollLeft/Math.max(strip.clientWidth,1))));
const move=dir=>strip.scrollTo({left:((at()+dir+pics.length)%pics.length)*strip.clientWidth,behavior:calm.matches?'instant':'smooth'});
all('.life-tools button').forEach(b=>b.onclick=()=>move(Number(b.dataset.dir)));
strip.onscroll=()=>{$('#lifeIndex').textContent=pics[at()].dataset.caption};
strip.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}};
$('.copy').onclick=async function(){
  const status=this.querySelector('small');
  try{await navigator.clipboard.writeText(this.dataset.wechat);status.textContent=(english?'Copied':'已复制')}
  catch{
    const range=document.createRange();range.selectNodeContents(this.querySelector('strong'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
    status.textContent=document.execCommand('copy')?(english?'Copied':'已复制'):(english?'Copy manually':'请手动复制');
  }
  clearTimeout(this.reset);this.reset=setTimeout(()=>status.textContent=(english?'Copy':'点击复制'),2300);
};
measure();
const fail=()=>{document.documentElement.classList.remove('rendered');showBackup()};
if(!calm.matches)import('./js/renderer.js').then(m=>m.start($('#stage'),()=>state,fail)).catch(e=>{console.warn(e);fail()});
if(location.hash&&document.getElementById(location.hash.slice(1)) && scrollY<5){
  document.getElementById(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
}
