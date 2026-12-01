import { CATALOG,findResource,dimensions } from './catalog.js';
import { sheet } from './artifacts.js';
const id=document.body.dataset.resource || new URLSearchParams(location.search).get('id') || 'linear-graphs';
const entry=findResource(id), base=document.body.dataset.base || '';
const title=document.getElementById('resource-title'),desc=document.getElementById('resource-meta'),paper=document.getElementById('resource-paper'),stage=document.getElementById('viewer-stage'),space=document.getElementById('resource-space'),zoom=document.getElementById('resource-zoom');
if(!entry){
 document.getElementById('viewer-content').innerHTML='<div class="viewer-fallback"><h1>That resource could not be found.</h1><p><a href="'+base+'examples.html">Choose a resource from the library</a>.</p></div>';
}else{
 document.title=entry.title+' — Forma teaching example';title.textContent=entry.title;desc.textContent=entry.subject+' · '+entry.format+' · Prepared example';
 paper.innerHTML=sheet(id);paper.setAttribute('aria-label',entry.title);paper.setAttribute('role','document');
 const [w,h]=dimensions(entry.shape);let scale=1;
 function fit(){
  const availableW=stage.clientWidth-(innerWidth<=650?32:48);
  const availableH=Math.max(260,innerHeight-stage.getBoundingClientRect().top-44);
  scale=zoom.value==='page'?Math.min(availableW/w,availableH/h,1):zoom.value==='width'?Math.min(availableW/w,1.5):Number(zoom.value);
  space.style.setProperty('--scaled-w',Math.ceil(w*scale)+'px');space.style.setProperty('--scaled-h',Math.ceil(h*scale)+'px');paper.style.setProperty('--natural-w',w+'px');paper.style.setProperty('--natural-h',h+'px');paper.style.setProperty('--scale',scale);
 }
 zoom.addEventListener('change',fit);addEventListener('resize',fit);
 document.getElementById('resource-print').addEventListener('click',()=>print());
 const key=document.getElementById('resource-key');if(entry.key){key.href=base+'examples/'+entry.key+'.html';key.hidden=false;}
 const i=CATALOG.indexOf(entry);
 for(const [name,offset]of[['previous',-1],['next',1]]){const r=CATALOG[(i+offset+CATALOG.length)%CATALOG.length],a=document.getElementById('resource-'+name);a.href=base+'examples/'+r.id+'.html';a.title=r.title;}
 if(entry.shape==='card'){
  const style=document.createElement('style');style.textContent='@media print{@page{size:111.125mm 79.375mm;margin:0}}';document.head.append(style);
 }
 if(entry.shape==='slide'){
  const style=document.createElement('style');style.textContent='@media print{@page{size:169.333mm 95.25mm;margin:0}.resource-paper>.art-slide{width:640px;height:360px}}';document.head.append(style);
 }
 fit();document.fonts.ready.then(fit);
 document.documentElement.dataset.resourceReady=id;
}
