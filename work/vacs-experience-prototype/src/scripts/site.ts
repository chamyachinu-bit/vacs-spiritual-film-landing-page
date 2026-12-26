import definitions from '../../content/forms.json';

const pauseFlowers=()=>document.documentElement.classList.toggle('page-hidden',document.hidden);
document.addEventListener('visibilitychange',pauseFlowers);pauseFlowers();

const q = <T extends Element = HTMLElement>(s:string) => document.querySelector<T>(s)!;
const all = <T extends Element = HTMLElement>(s:string) => [...document.querySelectorAll<T>(s)];
const menu = q('#nav-items'), menuToggle = q<HTMLButtonElement>('#menu-toggle');
const disclosures = all<HTMLButtonElement>('.disclosure');
function closeDropdowns(except?:HTMLButtonElement){disclosures.forEach(b=>{if(b!==except){b.setAttribute('aria-expanded','false');q(`#${b.getAttribute('aria-controls')}`).setAttribute('hidden','');}});}
menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menu.classList.toggle('open',open);if(!open)closeDropdowns();});
disclosures.forEach(b=>b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';closeDropdowns(b);b.setAttribute('aria-expanded',String(open));q(`#${b.getAttribute('aria-controls')}`).toggleAttribute('hidden',!open);}));
disclosures.forEach(b=>b.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();if(b.getAttribute('aria-expanded')!=='true')b.click();q(`#${b.getAttribute('aria-controls')}`).querySelector<HTMLAnchorElement>('a')?.focus();}}));
document.addEventListener('focusin',e=>{if(!(e.target as Element).closest('.site-header'))closeDropdowns();});
document.addEventListener('click',e=>{if(!(e.target as Element).closest('.site-header'))closeDropdowns();});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=disclosures.find(b=>b.getAttribute('aria-expanded')==='true');if(open){closeDropdowns();open.focus();}else if(menu.classList.contains('open')){menu.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');menuToggle.focus();}});
all<HTMLAnchorElement>('.items a').forEach(a=>a.addEventListener('click',()=>{closeDropdowns();menu.classList.remove('open');menuToggle.setAttribute('aria-expanded','false');}));

let lastTrigger:HTMLElement|null=null;
all<HTMLDialogElement>('dialog:not([data-family-dialog])').forEach(dialog=>{
  dialog.querySelector('.dialog-close')?.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();const m=e as MouseEvent;if(m.clientX<r.left||m.clientX>r.right||m.clientY<r.top||m.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('close',()=>lastTrigger?.focus({preventScroll:true}));
});
all<HTMLButtonElement>('[data-profile]').forEach(b=>b.addEventListener('click',()=>{lastTrigger=b;q<HTMLDialogElement>(`#${b.dataset.profile}`).showModal();}));

const form = q<HTMLFormElement>('#intent-form'), formDialog=q<HTMLDialogElement>('#intent-dialog');
const submit=q<HTMLButtonElement>('#form-submit'),notice=q('.form-notice');
function setNotice(state:string,text:string){notice.dataset.state=state;notice.textContent=text;}
type Intent=keyof typeof definitions;
all<HTMLButtonElement>('[data-intent]').forEach(b=>b.addEventListener('click',()=>{
  const intent=b.dataset.intent as Intent, definition=definitions[intent];if(!definition)return;
  lastTrigger=b;form.reset();(form.elements.namedItem('intent') as HTMLInputElement).value=intent;
  q('#dialog-title').textContent=definition.title;q('#dialog-description').textContent=definition.description;
  all<HTMLFieldSetElement>('[data-fields]').forEach(f=>{f.hidden=f.dataset.fields!==intent;f.disabled=f.hidden;});
  setNotice('','Your information will be sent securely to our team.');submit.disabled=false;submit.textContent='Send enquiry';
  formDialog.showModal();
}));
// Same Google Sheet and field names as the previous vacstrust.org form (apps-script/Code.gs).
let sending=false;
form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(sending)return;
  const config=(window as unknown as {VACS_FORM_CONFIG?:{enabled:boolean,endpoint:string}}).VACS_FORM_CONFIG;
  const fallback='We could not confirm your enquiry. Please try again or email info@vacstrust.org.';
  if(!config?.enabled||!config.endpoint){setNotice('failed',fallback);return;}
  const data=new FormData(form),v=(name:string)=>String(data.get(name)??'').trim();
  sending=true;submit.disabled=true;submit.textContent='Sending…';
  let message=fallback;
  try{
    const response=await fetch(config.endpoint,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow',body:JSON.stringify({
      formType:v('intent')==='collaborate'?'collaboration':v('intent'),
      fullName:v('name'),email:v('email'),phone:v('phone'),city:v('city'),
      industryRole:v('industry_role'),yearsExperience:v('experience'),areasOfInterest:v('areas_of_interest'),
      skills:v('skills'),availability:v('availability'),preferredContribution:v('preferred_contribution'),
      organisation:v('organization'),collaborationType:v('collaboration_type'),proposalSummary:v('proposal_summary'),
      typeOfSupport:v('support_type'),preferredContactMethod:v('preferred_contact_method'),
      message:v('message'),consent:data.has('consent')})});
    const result=await response.json();
    if(!result.success){message=result.error||fallback;throw new Error(message);}
    form.reset();setNotice('sent',`Thank you. Your enquiry has been received. Reference: ${result.submissionId}`);submit.textContent='Enquiry sent';
  }catch{setNotice('failed',message);submit.disabled=false;submit.textContent='Try again';}
  finally{sending=false;}
});

// Reconnect arrows to the outside edge of each actual button, including wrapped mobile labels.
// Layout is read only on map resize, never in the scroll/render loop.
const serviceMap=document.querySelector<HTMLElement>('.services-map');
if(serviceMap){
 const reconnect=()=>{const r=serviceMap.getBoundingClientRect();if(!r.width||!r.height)return;
   all<SVGPathElement>('[data-service-line]').forEach((line,i)=>{const b=q<HTMLAnchorElement>(`.service-select[data-service="${i}"]`).getBoundingClientRect();
     const start=line.getAttribute('d')!.match(/^M\s+([\d.]+)\s+([\d.]+)/);if(!start)return;
     const sx=Number(start[1]),sy=Number(start[2]),left=i<3;
     const x=((left?b.right+7:b.left-7)-r.left)/r.width*1000,y=(b.top+b.height/2-r.top)/r.height*600;
     line.setAttribute('d',`M ${sx} ${sy} Q ${(sx+x)/2} ${y} ${x} ${y}`);
   });
 };
 const serviceResize=new ResizeObserver(reconnect);serviceResize.observe(serviceMap);reconnect();window.addEventListener('pagehide',()=>serviceResize.disconnect(),{once:true});
}

function selectService(index:number){
  all<HTMLAnchorElement>('.service-select').forEach((b,i)=>{b.classList.toggle('is-current',i===index);q(`#service-description-${i}`).toggleAttribute('hidden',i!==index);});
  all<SVGPathElement>('[data-service-line]').forEach((line,i)=>line.classList.toggle('selected',i===index));
  window.dispatchEvent(new CustomEvent('vacs:service-change',{detail:index}));
}
// Pointing at a service previews it; clicking it, or its petal on the 3D lotus, opens Our Services.
all<HTMLAnchorElement>('.service-select').forEach(b=>['pointerenter','focus'].forEach(n=>b.addEventListener(n,()=>selectService(Number(b.dataset.service)))));
window.addEventListener('vacs:service-select',((e:CustomEvent<number>)=>all<HTMLAnchorElement>('.service-select')[e.detail]?.click()) as EventListener);

// Micro-animations
if(matchMedia('(prefers-reduced-motion:no-preference) and (hover:hover)').matches){
  // Magnetic buttons
  all<HTMLElement>('.button,.cta-button').forEach(btn=>{
    btn.addEventListener('mousemove',(e:MouseEvent)=>{const r=btn.getBoundingClientRect();btn.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.16}px,${(e.clientY-r.top-r.height/2)*.16}px)`;});
    btn.addEventListener('mouseleave',()=>{btn.style.transform='';});
  });
  // 3D card tilt
  all<HTMLElement>('.service-select,.person,.contribute-card').forEach(card=>{
    card.addEventListener('mousemove',(e:MouseEvent)=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;card.style.transform=`perspective(700px) rotateY(${x*7}deg) rotateX(${-y*7}deg) translateZ(5px)`;});
    card.addEventListener('mouseleave',()=>{card.style.transform='';});
  });
  // Cursor glow
  const glow=document.createElement('div');
  glow.style.cssText='position:fixed;left:0;top:0;width:280px;height:280px;border-radius:50%;background:radial-gradient(circle,rgba(201,67,32,.06),transparent 70%);pointer-events:none;z-index:9999;transform:translate(-300px,-300px);transition:transform .16s ease';
  document.body.appendChild(glow);
  document.addEventListener('mousemove',(e:MouseEvent)=>{glow.style.transform=`translate(${e.clientX-140}px,${e.clientY-140}px)`;},{passive:true});
}

// Pause the copied gallery outside the viewport; the production gallery is untouched.
const gallery=q<HTMLIFrameElement>('[data-gallery]');
if(gallery){let visible=false;const update=()=>gallery.contentWindow?.postMessage({type:'vacs:gallery-visibility',active:visible&&!document.hidden},location.origin);const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;update();},{rootMargin:'100px'});observer.observe(gallery);gallery.addEventListener('load',update);document.addEventListener('visibilitychange',update);}
