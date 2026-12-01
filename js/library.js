import { CATALOG, resourceURL, dimensions } from './catalog.js';
import { sheet } from './artifacts.js';
const arrow = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 15 15 5M5 5h10v10" stroke="currentColor" stroke-width="1.6"/></svg>';
const card = r => `<a class="library-item" href="${resourceURL(r.id)}"><div class="library-preview" aria-hidden="true"><div class="library-fit" data-shape="${r.shape}">${sheet(r.id)}</div><span class="library-open">${arrow}</span></div><h3>${r.title}</h3><p>${r.subject} · ${r.format}</p></a>`;
export function fitLibrary(root){
 root.querySelectorAll('.library-fit').forEach(el=>{
  const [w,h]=dimensions(el.dataset.shape), frame=el.parentElement;
  const s=Math.min((frame.clientWidth-64)/w,(frame.clientHeight-48)/h);
  el.style.setProperty('--rw',w+'px');el.style.setProperty('--rh',h+'px');el.style.setProperty('--rs',s.toFixed(4));
  if(el.dataset.shape==='slide'||el.dataset.shape==='card')el.style.top=((frame.clientHeight-h*s)/2)+'px';
 });
}
export function initLibrary(){
 const root=document.getElementById('resource-library');if(!root)return;
 const full=root.hasAttribute('data-full-library');
 const grid=root.querySelector('.library-grid');
 const search=root.querySelector('input[type="search"]');
 const subject=root.querySelector('#subject-filter');
 const format=root.querySelector('#format-filter');
 const count=root.querySelector('.library-count');
 const empty=root.querySelector('.library-empty');
 const curated=['completing-square','circle-geometry','modular-arithmetic','close-reading','climate-data','art-looking'];
 const initial=full?CATALOG:curated.map(id=>CATALOG.find(r=>r.id===id)).filter(Boolean);
 if(subject)[...new Set(CATALOG.map(r=>r.subject))].sort().forEach(s=>subject.add(new Option(s,s)));
 if(format)[...new Set(CATALOG.map(r=>r.format))].sort().forEach(s=>format.add(new Option(s,s)));
 function render(){
  const term=(search?.value||'').trim().toLowerCase();
  const rows=initial.filter(r=>(!subject?.value||r.subject===subject.value)&&(!format?.value||r.format===format.value)&&`${r.title} ${r.subject} ${r.description} ${r.format}`.toLowerCase().includes(term));
  grid.innerHTML=rows.map(card).join('');
  if(count)count.textContent=`${rows.length} ${rows.length===1?'resource':'resources'}${rows.length!==CATALOG.length?' of '+CATALOG.length:''}`;
  if(empty)empty.hidden=!!rows.length;
  fitLibrary(grid);
 }
 [search,subject,format].filter(Boolean).forEach(el=>el.addEventListener(el===search?'input':'change',render));
 render();new ResizeObserver(()=>fitLibrary(grid)).observe(grid);
}
initLibrary();
