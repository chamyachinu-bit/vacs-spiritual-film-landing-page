// Reveals and pointer-led details. styles/motion.css holds the actual motion.
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const all=(s:string)=>[...document.querySelectorAll<HTMLElement>(s)];
 const kinds:[string,string][]=[
  ['m-ink','.section h2,.reading-section>h2,.way-section h2,.member-access h2,.bio-chapter h3'],
  ['m-soak','.about-art img,.purpose-card>img,.value-image,.way-art'],
  ['m-rise','.about-copy>p,.approach>p,.pillars article,.pillar-details article,.why-list article,.values-lines p,.person,.partner-mark,.contribute-item,.footer-grid>div,.join .shell>div'],
  ['m-map','.services-map'],
 ];
 const seen=new IntersectionObserver(entries=>entries.forEach(({isIntersecting,target})=>{
  if(!isIntersecting)return;
  seen.unobserve(target);target.classList.add('m-in');
  // Hand the element back untouched, so hover effects are not slowed by reveal timings.
  setTimeout(()=>{target.classList.remove('m-in','m-ink','m-soak','m-rise','m-map');(target as HTMLElement).style.removeProperty('--wait');},2400);
 }),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 kinds.forEach(([kind,selector])=>all(selector).forEach(el=>{
  if(el.closest('[hidden]')||el.getBoundingClientRect().top<innerHeight*.92)return;
  if(kind==='m-rise')el.style.setProperty('--wait',`${Math.min([...el.parentElement!.children].filter(n=>n.tagName===el.tagName).indexOf(el),6)*80}ms`);
  el.classList.add(kind);seen.observe(el);
 }));

 // A new value soaks into the paper instead of swapping.
 document.querySelectorAll<HTMLImageElement>('[data-value-art]').forEach(img=>new MutationObserver(()=>img.animate([{opacity:0,transform:'scale(.94) rotate(-2deg)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.75,.2,1)'})).observe(img,{attributeFilter:['src']}));

 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  // Button colour spreads from the point where the cursor came in.
  all('.button').forEach(b=>b.addEventListener('pointerenter',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--mx',`${e.clientX-r.left}px`);b.style.setProperty('--my',`${e.clientY-r.top}px`);}));
  // The silk behind the hero leans gently away from the cursor.
  const hero=document.querySelector<HTMLElement>('.hero'),silk=hero?.querySelector<HTMLElement>('.silk');
  if(hero&&silk){let queued=false,x=0,y=0;hero.addEventListener('pointermove',e=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5;if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;silk.style.translate=`${x*-22}px ${y*-14}px`;});}},{passive:true});}
 }
}
