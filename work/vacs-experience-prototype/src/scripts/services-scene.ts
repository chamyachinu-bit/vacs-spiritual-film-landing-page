import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createLotus,createContactShadow,disposeObjects} from './models';

// Services-only renderer. The removed About Us story, projector and VFX are not imported.
export function mountExperience(){
 const slot=document.querySelector<HTMLElement>('#services-stage')!;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setClearColor(0xfff8f1,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 renderer.domElement.setAttribute('aria-hidden','true');renderer.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:pan-y';slot.append(renderer.domElement);
 const scene=new T.Scene(),view=new T.PerspectiveCamera(36,1,.1,60),environment=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),environmentTarget=pmrem.fromScene(environment,.05);
 scene.environment=environmentTarget.texture;scene.environmentIntensity=.7;environment.dispose();pmrem.dispose();
 scene.add(new T.HemisphereLight(0xfff8ed,0xb6a48a,1.15));const key=new T.DirectionalLight(0xfff5e4,2.3);key.position.set(-3,6,5);scene.add(key);const fill=new T.DirectionalLight(0xfff9eb,.8);fill.position.set(4,2,-2);scene.add(fill);
 const lotus=createLotus(true);lotus.group.position.set(0,-1.3,0);lotus.group.rotation.y=-.12;scene.add(lotus.group);const shadow=createContactShadow();shadow.position.set(0,-1.53,0);shadow.scale.set(5.2,2.9,1);scene.add(shadow);
 view.position.set(.6,1.3,7.6);view.lookAt(0,.1,0);
 const raycaster=new T.Raycaster(),pointer=new T.Vector2(),weights=[1,0,0,0,0,0];
 let frame=0,disposed=false,visible=false,dirty=true,selected=0,hover=-1;
 const metrics={frames:0,running:false,triangles:0,drawCalls:0};
 function tick(){frame=0;metrics.running=false;if(disposed||!visible||document.hidden)return;
   let moving=false;for(let i=0;i<6;i++){const goal=i===selected?1:0;if(Math.abs(weights[i]-goal)>.002){weights[i]+=(goal-weights[i])*.2;moving=true;}else weights[i]=goal;}
   if(dirty||moving){lotus.petals.forEach(p=>{const id=p.service,weight=weights[id];p.mesh.rotation.y=(id<3?-1:1)*(.07+weight*.15);p.mesh.position.z=weight*.32;p.mesh.material.color.copy(p.base);p.mesh.material.emissive.setHex(id===hover||weight>.3?0x6b2616:0x000000);p.mesh.material.emissiveIntensity=.08+weight*.12;});renderer.render(scene,view);slot.classList.add('live');metrics.frames++;metrics.triangles=renderer.info.render.triangles;metrics.drawCalls=renderer.info.render.calls;dirty=false;}
   if(moving)invalidate();
 }
 function invalidate(){if(!frame&&visible&&!disposed&&!document.hidden){metrics.running=true;frame=requestAnimationFrame(tick);}}
 function stop(){cancelAnimationFrame(frame);frame=0;metrics.running=false;}
 function resize(){const r=slot.getBoundingClientRect();renderer.setSize(r.width,r.height,false);view.aspect=r.width/Math.max(1,r.height);view.updateProjectionMatrix();dirty=true;invalidate();}
 function visibility(){if(document.hidden)stop();else{dirty=true;invalidate();}}
 function selectedService(e:Event){const i=(e as CustomEvent<number>).detail;if(!Number.isInteger(i)||i<0||i>5)return;selected=i;dirty=true;invalidate();}
 function hit(e:PointerEvent){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,view);const found=raycaster.intersectObjects(lotus.petals.map(p=>p.mesh),false)[0];return found?Number(found.object.userData.service):-1;}
 function move(e:PointerEvent){const i=hit(e);if(i===hover)return;hover=i;renderer.domElement.style.cursor=i>=0?'pointer':'default';dirty=true;invalidate();}
 function click(e:PointerEvent){const i=hit(e);if(i>=0)window.dispatchEvent(new CustomEvent('vacs:service-select',{detail:i}));}
 function lost(e:Event){e.preventDefault();document.documentElement.dataset.scene='fallback';dispose();}
 const sizeObserver=new ResizeObserver(resize);sizeObserver.observe(slot);const visibilityObserver=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){dirty=true;invalidate();}else stop();});visibilityObserver.observe(slot);
 window.addEventListener('vacs:service-change',selectedService);document.addEventListener('visibilitychange',visibility);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',click);renderer.domElement.addEventListener('webglcontextlost',lost);
 function dispose(){if(disposed)return;disposed=true;stop();sizeObserver.disconnect();visibilityObserver.disconnect();window.removeEventListener('vacs:service-change',selectedService);document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',click);renderer.domElement.removeEventListener('webglcontextlost',lost);slot.classList.remove('live');renderer.domElement.remove();disposeObjects(scene);environmentTarget.dispose();renderer.dispose();}
 (window as any).__vacsServices={metrics,dispose,loseContext:()=>renderer.forceContextLoss(),petalTargets(){scene.updateMatrixWorld(true);view.updateMatrixWorld();const r=renderer.domElement.getBoundingClientRect();return lotus.petals.map(p=>{const t=.78,v=p.mesh.localToWorld(new T.Vector3(0,t*2.65,.32*Math.sin(Math.PI*t)+.12*t*t)).project(view);return {index:p.service,x:r.left+(v.x+1)*r.width/2,y:r.top+(1-v.y)*r.height/2};});}};
 document.documentElement.dataset.scene='ready';resize();return {dispose};
}
