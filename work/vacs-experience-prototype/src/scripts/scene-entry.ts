const desktop=matchMedia('(min-width:901px) and (orientation:landscape)');
const reduce=matchMedia('(prefers-reduced-motion:reduce)');
const saveData=Boolean((navigator as any).connection?.saveData);
let controller: {dispose:()=>void}|undefined, loading=false;
let inRange=false;
async function maybeStart(){
  if(!inRange||!desktop.matches||reduce.matches||saveData||loading||controller)return;
  loading=true;
  try{const {mountExperience}=await import('./services-scene');if(desktop.matches&&!reduce.matches)controller=mountExperience();}
  catch(error){document.documentElement.dataset.scene='fallback';console.warn('3D unavailable; static artwork retained.',error);}
  finally{loading=false;}
}
const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){inRange=true;void maybeStart();}},{rootMargin:'350px'});
document.querySelectorAll('[data-scene]').forEach(e=>observer.observe(e));
function modeChange(){if((!desktop.matches||reduce.matches)&&controller){controller.dispose();controller=undefined;}void maybeStart();}
desktop.addEventListener('change',modeChange);reduce.addEventListener('change',modeChange);
window.addEventListener('pagehide',()=>{controller?.dispose();controller=undefined;observer.disconnect();desktop.removeEventListener('change',modeChange);reduce.removeEventListener('change',modeChange);},{once:true});
