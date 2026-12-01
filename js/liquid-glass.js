// A restrained glass surface: a faint pointer reflection, with no waves or loop.
export function initLiquidGlass(shell) {
  shell.classList.add('liquid-glass');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  const reset=()=>{
    cancelAnimationFrame(frame);frame=0;
    shell.style.removeProperty('--glass-x');shell.style.removeProperty('--glass-y');
  };
  shell.addEventListener('pointermove',e=>{
    if(reduced.matches||document.hidden||frame)return;
    const x=e.clientX,y=e.clientY;
    frame=requestAnimationFrame(()=>{
      frame=0;const r=shell.getBoundingClientRect();
      shell.style.setProperty('--glass-x',`${Math.max(0,Math.min(100,(x-r.left)/r.width*100))}%`);
      shell.style.setProperty('--glass-y',`${Math.max(0,Math.min(100,(y-r.top)/r.height*100))}%`);
    });
  },{passive:true});
  shell.addEventListener('pointerleave',reset);
  reduced.addEventListener('change',reset);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
}
