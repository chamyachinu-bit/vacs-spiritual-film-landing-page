import * as T from 'three';
import {createLotus,createContactShadow,disposeObjects} from './models';
import {createProjector as createCamera} from './projector';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createStoryVfx} from './story-vfx';

const clamp=T.MathUtils.clamp;
const ease=(a:number,b:number,v:number)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
type Stage='story'|'services';

export function mountExperience(){
 const story=document.querySelector<HTMLElement>('#about')!,storySlot=document.querySelector<HTMLElement>('#story-stage')!,services=document.querySelector<HTMLElement>('#offerings')!,serviceSlot=document.querySelector<HTMLElement>('#services-stage')!;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setClearColor(0xfff8f1,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y';
 const scene=new T.Scene(),view=new T.PerspectiveCamera(36,1,.1,60);
 const environment=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),environmentTarget=pmrem.fromScene(environment,.05);scene.environment=environmentTarget.texture;scene.environmentIntensity=.7;environment.dispose();pmrem.dispose();
 const ambient=new T.HemisphereLight(0xfff8ed,0xb6a48a,1.15);scene.add(ambient);
 const key=new T.DirectionalLight(0xfff5e4,2.3);key.position.set(-3,6,5);scene.add(key);
 const fill=new T.DirectionalLight(0xfff9eb,.8);fill.position.set(4,2,-2);scene.add(fill);
 const storyWorld=new T.Group(),servicesWorld=new T.Group();scene.add(storyWorld,servicesWorld);
 const lotus=createLotus(),camera=createCamera(),serviceLotus=createLotus(true);storyWorld.add(lotus.group,camera.group);servicesWorld.add(serviceLotus.group);
 lotus.group.traverse(object=>{const material=(object as T.Mesh).material;if(material&&!Array.isArray(material))material.transparent=true;});
 const storyVfx=createStoryVfx();camera.group.add(storyVfx.group);
 const projection=new T.Group();camera.group.add(projection);projection.position.set(0,.76,0);
 const beamMaterial=new T.MeshBasicMaterial({color:0xffd59c,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 const beam=new T.Mesh(new T.ConeGeometry(1.1,2.8,32,1,true),beamMaterial);beam.rotation.x=-Math.PI/2;beam.position.z=2.5;projection.add(beam);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=128;glowCanvas.height=128;const glowContext=glowCanvas.getContext('2d')!,glowGradient=glowContext.createRadialGradient(64,64,8,64,64,64);glowGradient.addColorStop(0,'rgba(255,241,214,.95)');glowGradient.addColorStop(.55,'rgba(255,232,189,.5)');glowGradient.addColorStop(1,'rgba(255,232,189,0)');glowContext.fillStyle=glowGradient;glowContext.fillRect(0,0,128,128);const glowTexture=new T.CanvasTexture(glowCanvas);glowTexture.colorSpace=T.SRGBColorSpace;
 const screenMaterial=new T.MeshBasicMaterial({map:glowTexture,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false});
 const screen=new T.Mesh(new T.PlaneGeometry(2.6,2.2),screenMaterial);screen.position.z=3.95;projection.add(screen);
 const logoMaterial=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const logo=new T.Mesh(new T.PlaneGeometry(1.75,1.36),logoMaterial);logo.position.z=3.96;projection.add(logo);
 let logoReady=false;
 new T.TextureLoader().load('/assets/brand/vacs-mark.webp',texture=>{if(disposed){texture.dispose();return;}texture.colorSpace=T.SRGBColorSpace;logoMaterial.map=texture;logoMaterial.needsUpdate=true;logoReady=true;dirty=true;invalidate();},undefined,()=>{projection.visible=false;});
 const storyShadow=createContactShadow(),serviceShadow=createContactShadow();storyWorld.add(storyShadow);servicesWorld.add(serviceShadow);
 serviceShadow.position.set(0,-.39,0);serviceShadow.scale.set(5.1,4.5,1);
 const raycaster=new T.Raycaster(),pointer=new T.Vector2();
 let frame=0,disposed=false,mounted:Stage|null=null,current=0,target=0,selected=0,hover=-1,dirty=true,lastRender=0,settled=true,mechanismTime=0,mechanismLast=0;
 let storyTop=0,storyHeight=1,servicesTop=0,servicesHeight=1,active:Stage|null=null,viewportHeight=innerHeight;
 const weights=Array(6).fill(0);weights[0]=1;
 const metrics={frames:0,triangles:0,drawCalls:0,dpr:renderer.getPixelRatio(),running:false,stage:'none',samples:[] as number[],assetBytes:0};
 const captions=['About Us','Lens','Film path','Projection','Three Pillars'];
 const callouts=[...document.querySelectorAll<HTMLElement>('[data-pillar-callout]')];
 function projectCallouts(show:boolean){
   document.querySelector('.pillar-labels')?.classList.toggle('visible',show);
   if(!show)return;
   camera.group.updateMatrixWorld(true);view.updateMatrixWorld();
   const anchors=camera.feet.map((foot,i)=>({i,v:camera.tripod.localToWorld(foot.clone()).project(view)})).sort((a,b)=>a.v.x-b.v.x);
   const slots=[[16,40],[50,88],[84,40]];
   anchors.forEach(({i,v},n)=>{
     const [x,y]=slots[n],node=callouts[i];if(!node)return;
     node.style.left=`${x}%`;node.style.top=`${y}%`;
     const px=(v.x+1)*500,py=(1-v.y)*500;
     document.querySelector(`#pillar-line-${i}`)?.setAttribute('d',`M ${px} ${py} L ${x*10} ${y*10+30}`);
     const dot=document.querySelector(`#pillar-dot-${i}`);dot?.setAttribute('cx',String(px));dot?.setAttribute('cy',String(py));
   });
 }
 let currentCaption=-1;
 function measure(){
   viewportHeight=innerHeight;const a=story.getBoundingClientRect(),b=services.getBoundingClientRect();storyTop=a.top+scrollY;storyHeight=a.height;servicesTop=b.top+scrollY;servicesHeight=b.height;dirty=true;invalidate();
 }
 function mount(stage:Stage){
   if(mounted===stage&&!dirty)return;
   if(mounted!==stage){storySlot.classList.remove('live');serviceSlot.classList.remove('live');const slot=stage==='story'?storySlot:serviceSlot;slot.append(renderer.domElement);mounted=stage;}
   const slot=stage==='story'?storySlot:serviceSlot;const {width,height}=slot.getBoundingClientRect();renderer.setSize(width,height,false);view.aspect=width/Math.max(1,height);view.updateProjectionMatrix();
 }
 function applyStory(p:number){
   storyWorld.visible=true;servicesWorld.visible=false;
   ambient.intensity=.85;key.intensity=3;fill.intensity=.65;
   const bloom=ease(.02,.23,p),emerge=ease(.21,.34,p),pullback=ease(.71,.86,p);
   lotus.petals.forEach(petal=>{petal.mesh.rotation.x=T.MathUtils.lerp(-1.05,0,bloom);petal.pivot.rotation.z=petal.angle*bloom;});
   lotus.crown.rotation.x=T.MathUtils.lerp(-.85,0,bloom);
   lotus.group.position.set(-.2*(1-bloom),-.9,0);lotus.group.rotation.y=-.25+.15*p;lotus.group.scale.setScalar((1-.85*emerge)*(1-.9*pullback));lotus.group.visible=p<.34;
   lotus.group.traverse(object=>{const material=(object as T.Mesh).material;if(material&&!Array.isArray(material))material.opacity=1-ease(.22,.34,p);});
   camera.group.visible=p>.21;camera.group.scale.setScalar(Math.max(.001,emerge*.95));camera.group.position.set(0,-.45+.7*emerge,0);camera.group.rotation.y=-.3;
   const bounce=Math.sin(emerge*Math.PI*3)*Math.sin(emerge*Math.PI)*.035;camera.body.scale.set(1-bounce*.35,1+bounce,1-bounce*.35);
   camera.tripod.visible=p>.71;camera.tripod.scale.y=Math.max(.01,ease(.71,.84,p));
   const light=ease(.59,.71,p)*(1-ease(.8,.87,p));projection.visible=light>0&&logoReady;beamMaterial.opacity=light*.025;screenMaterial.opacity=light*.75;logoMaterial.opacity=light;
   storyVfx.update(mechanismTime,ease(.32,.49,p)*(1-ease(.8,.88,p)));
   storySlot.style.setProperty('--stage-depth',String(.15+.65*ease(.22,.42,p)*(1-ease(.81,.92,p))));
   // Follow the implied ground from the blooming lotus to the tripod feet.
   storyShadow.position.set(0,T.MathUtils.lerp(-1.12,-1.85,pullback),0);
   storyShadow.scale.set(4.5-.8*emerge+.4*pullback,3.8-.6*emerge+.3*pullback,1);
   storyShadow.material.opacity=.8+.2*pullback;
   const shots=[
     {p:0,eye:[2,1.8,7],at:[0,.7,0]},
     {p:.25,eye:[3.2,2.7,7.5],at:[0,.8,0]},
     {p:.35,eye:[2.5,2,6.8],at:[0,.9,.1]},
     {p:.48,eye:[.2,1.05,3.1],at:[0,.76,1.0]},
     {p:.59,eye:[1.6,1.5,3.7],at:[.2,.95,.7]},
     {p:.73,eye:[4.6,2.1,8.8],at:[0,.76,2.6]},
     {p:.78,eye:[4.6,2.1,8.8],at:[0,.76,2.6]},
     {p:.86,eye:[3.5,2.1,8.6],at:[0,.05,0]},
     {p:1,eye:[3.5,2.1,8.6],at:[0,.05,0]}
   ];
   const next=shots.findIndex(s=>s.p>=p),b=shots[Math.max(1,next)],a=shots[Math.max(1,next)-1],t=ease(a.p,b.p,p);
   const eye=new T.Vector3().fromArray(a.eye).lerp(new T.Vector3().fromArray(b.eye),t),at=new T.Vector3().fromArray(a.at).lerp(new T.Vector3().fromArray(b.at),t);
   camera.group.updateMatrixWorld(true);const localBlend=ease(.21,.34,p);eye.lerp(camera.group.localToWorld(eye.clone()),localBlend);at.lerp(camera.group.localToWorld(at.clone()),localBlend);
   view.position.copy(eye);view.lookAt(at);projectCallouts(p>.85);
   const cap=p<.35?0:p<.5?1:p<.62?2:p<.84?3:4;if(cap!==currentCaption){const label=document.querySelector('#scene-caption');if(label)label.textContent=captions[cap];currentCaption=cap;}
 }
 function applyServices(){
   ambient.intensity=1.15;key.intensity=2.3;fill.intensity=.8;
   storyWorld.visible=false;servicesWorld.visible=true;serviceLotus.group.position.set(0,-1.3,0);serviceLotus.group.rotation.y=-.12;
   serviceShadow.position.set(0,-1.53,0);serviceShadow.scale.set(5.2,2.9,1);
   serviceLotus.petals.forEach(p=>{const id=p.service,weight=weights[id];p.mesh.rotation.y=(id<3?-1:1)*(.07+weight*.15);p.mesh.position.z=weight*.32;p.mesh.material.color.copy(p.base);p.mesh.material.emissive.setHex(id===hover||weight>.3?0x6b2616:0x000000);p.mesh.material.emissiveIntensity=.08+weight*.12;});
   view.position.set(.6,1.3,7.6);view.lookAt(0,.1,0);projectCallouts(false);
 }
 function pickStage(){
   const y=scrollY;if(y+viewportHeight>servicesTop+80&&y<servicesTop+servicesHeight-80)return 'services';if(y+viewportHeight>storyTop&&y<storyTop+storyHeight)return 'story';return null;
 }
 function tick(time:number){
   frame=0;metrics.running=false;if(disposed||document.hidden)return;
   active=pickStage();metrics.stage=active||'none';if(!active){storySlot.classList.remove('live');serviceSlot.classList.remove('live');lastRender=0;mechanismLast=0;return;}
   target=clamp((scrollY-storyTop)/Math.max(1,storyHeight-viewportHeight),0,1);
   const delta=Math.abs(target-current);current=delta<.0004?target:current+(target-current)*.22;
   let moving=delta>.0004;
   const mechanical=active==='story'&&current>.28&&current<.82;
   if(mechanical){const dt=mechanismLast?Math.min((time-mechanismLast)/1000,.05):0;mechanismTime+=dt;camera.animate(mechanismTime);mechanismLast=time;}else mechanismLast=0;
   for(let i=0;i<6;i++){const goal=i===selected?1:0;if(Math.abs(weights[i]-goal)>.002){weights[i]+=(goal-weights[i])*.2;if(active==='services')moving=true;}else weights[i]=goal;}
   if(active!==mounted||dirty||moving||mechanical||!settled){
     mount(active);if(active==='story')applyStory(current);else applyServices();renderer.render(scene,view);(active==='story'?storySlot:serviceSlot).classList.add('live');metrics.frames++;metrics.triangles=renderer.info.render.triangles;metrics.drawCalls=renderer.info.render.calls;
     if(lastRender&&time-lastRender<100&&metrics.frames>10){metrics.samples.push(time-lastRender);if(metrics.samples.length>40)metrics.samples.shift();if(metrics.samples.length===40&&metrics.samples.reduce((a,b)=>a+b,0)/40>22.3&&renderer.getPixelRatio()>1){renderer.setPixelRatio(1);metrics.dpr=1;dirty=true;}}
     lastRender=time;dirty=false;
   }
   settled=!moving;if(moving||mechanical)invalidate();
 }
 function invalidate(){if(!frame&&!document.hidden&&!disposed){metrics.running=true;frame=requestAnimationFrame(tick);}}
 function onScroll(){settled=false;invalidate();}
 function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0;metrics.running=false;lastRender=0;mechanismLast=0;}else{dirty=true;invalidate();}}
 function serviceChanged(e:Event){const n=(e as CustomEvent<number>).detail;if(!Number.isInteger(n)||n<0||n>5)return;selected=n;dirty=true;settled=false;invalidate();}
 function hit(e:PointerEvent){if(mounted!=='services')return -1;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,view);const hit=raycaster.intersectObjects(serviceLotus.petals.filter(p=>p.service>=0).map(p=>p.mesh),false)[0];return hit?Number(hit.object.userData.service):-1;}
 function move(e:PointerEvent){const n=hit(e);if(n===hover)return;hover=n;renderer.domElement.style.cursor=n>=0?'pointer':'default';dirty=true;invalidate();}
 function click(e:PointerEvent){const n=hit(e);if(n>=0)window.dispatchEvent(new CustomEvent('vacs:service-select',{detail:n}));}
 function lost(e:Event){e.preventDefault();document.documentElement.dataset.scene='fallback';dispose();}
 const resize=new ResizeObserver(measure);resize.observe(story);resize.observe(services);
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',measure,{passive:true});window.addEventListener('vacs:service-change',serviceChanged);document.addEventListener('visibilitychange',visibility);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',click);renderer.domElement.addEventListener('webglcontextlost',lost);
 function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(frame);metrics.running=false;resize.disconnect();window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',measure);window.removeEventListener('vacs:service-change',serviceChanged);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',click);renderer.domElement.removeEventListener('webglcontextlost',lost);storySlot.classList.remove('live');serviceSlot.classList.remove('live');renderer.domElement.remove();disposeObjects(scene);environmentTarget.dispose();renderer.dispose();}
 // Local prototype diagnostics and deterministic capture; not production telemetry.
 (window as any).__vacsExperience={metrics,
   mechanismState:()=>({reels:camera.reels.map(r=>r.rotation.z),filmOffset:camera.filmTexture.offset.y,projecting:projection.visible}),
   petalTargets(){servicesWorld.updateMatrixWorld(true);view.updateMatrixWorld();const r=renderer.domElement.getBoundingClientRect();return serviceLotus.petals.filter(p=>p.service>=0).map(p=>{const t=.78,v=p.mesh.localToWorld(new T.Vector3(0,t*2.65,.32*Math.sin(Math.PI*t)+.12*t*t)).project(view);return {index:p.service,x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2};});},
   capture(p:number,stage:Stage='story'){cancelAnimationFrame(frame);frame=0;metrics.running=false;dirty=true;mount(stage);mechanismTime=p*10;camera.animate(mechanismTime);if(stage==='story')applyStory(p);else applyServices();renderer.render(scene,view);(stage==='story'?storySlot:serviceSlot).classList.add('live');},loseContext:()=>renderer.forceContextLoss(),dispose};
 document.documentElement.dataset.scene='ready';measure();return{dispose};
}
