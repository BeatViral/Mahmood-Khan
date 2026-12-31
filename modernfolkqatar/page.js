'use strict';
const byId=id=>document.getElementById(id);
const menu=byId('menu'), toggle=byId('toggle'), film=byId('film'), opener=byId('startFilm');
const slides=byId('slides'), holder=slides.querySelector('.holder'), frame=slides.querySelector('iframe');
function setMenu(open){
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label',open?'Close menu':'Open menu');
}
toggle.addEventListener('click',()=>setMenu(!menu.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.classList.contains('open')){setMenu(false);toggle.focus()}
  if(slides.open && ['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();
    frame.contentDocument?.getElementById(e.key==='ArrowLeft'?'prev':'next')?.click();
  }
});
function poster(){
  film.controls=false;opener.hidden=false;
}
function playFilm(){
  film.controls=true;
  opener.hidden=true;
  film.play().catch(()=>{
    if(film.error) byId('problem').hidden=false;
    else if(!film.paused) film.controls=true;
  });
}
poster();
film.addEventListener('ended',()=>{film.load();poster()});
film.addEventListener('error',()=>{byId('problem').hidden=false});
opener.addEventListener('click',()=>{playFilm();film.focus({preventScroll:true})});
document.querySelector('.reel-link').addEventListener('click',e=>{
  e.preventDefault();
  film.scrollIntoView({block:'center'});
  playFilm();
});
// Display the original file in its own browsing context, including its original navigation.
function fitFrame(){
  if(!slides.open)return;
  const scale=Math.min(1,holder.clientWidth/445);
  frame.style.transform='scale('+scale+')';
  frame.style.width=(holder.clientWidth/scale)+'px';
  frame.style.height=(holder.clientHeight/scale)+'px';
}
new ResizeObserver(fitFrame).observe(holder);
let watcher;
frame.addEventListener('load',()=>{
  const doc=frame.contentDocument;
  if(!doc || !doc.querySelector('#stage'))return;
  doc.addEventListener('keydown',e=>{if(e.key==='Escape'&&!doc.fullscreenElement)slides.close()});
  const stage=doc.querySelector('#stage');
  function readSlide(){
    const lines=stage.querySelectorAll('h1,h2,p:not(.pair p),.pair>div,.reveal>div:not(.pair):not(:has(video))');
    const copy=[];
    for(const el of lines){
      const p=document.createElement(el.matches('h1')?'strong':'p');
      p.textContent=el.innerText.trim().replace(/\n+/g,' ');
      copy.push(p);
    }
    byId('mirror').replaceChildren(...copy);
  }
  readSlide();
  watcher=new MutationObserver(readSlide);
  watcher.observe(stage,{childList:true});
});
byId('presentation').addEventListener('click',e=>{
  if(!slides.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();film.pause();slides.showModal();fitFrame();
  frame.src=e.currentTarget.href;
});
byId('close').addEventListener('click',()=>slides.close());
slides.addEventListener('click',e=>{if(e.target===slides)slides.close()});
slides.addEventListener('close',()=>{
  watcher?.disconnect();
  frame.removeAttribute('src');
  byId('mirror').replaceChildren();
  byId('presentation').focus({preventScroll:true});
});
