import * as T from 'three';

// Original browser-native prop. References inform its silhouette, not copied pixels or meshes.
export function createProjector(){
 const group=new T.Group(),body=new T.Group(),tripod=new T.Group(),feet:T.Vector3[]=[];
 group.name='Original vintage cinema projector';group.add(body,tripod);
 const paint=new T.MeshStandardMaterial({color:0x303638,roughness:.57,metalness:.4});
 const ivory=new T.MeshStandardMaterial({color:0xd8cbb5,roughness:.44,metalness:.55});
 const brass=new T.MeshStandardMaterial({color:0xa98651,roughness:.35,metalness:.7});
 const steel=new T.MeshStandardMaterial({color:0x737a78,roughness:.36,metalness:.75});
 const black=new T.MeshStandardMaterial({color:0x151a1b,roughness:.72,metalness:.12});
 const glass=new T.MeshStandardMaterial({color:0x101e22,roughness:.14,metalness:.58});
 function box(parent:T.Group,w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material,round=false){
   let geometry:T.BufferGeometry;
   if(round){const s=new T.Shape(),r=Math.min(.09,w*.12,h*.12),l=-w/2,b=-h/2;
     s.moveTo(l+r,b);s.lineTo(l+w-r,b);s.quadraticCurveTo(l+w,b,l+w,b+r);s.lineTo(l+w,b+h-r);s.quadraticCurveTo(l+w,b+h,l+w-r,b+h);s.lineTo(l+r,b+h);s.quadraticCurveTo(l,b+h,l,b+h-r);s.lineTo(l,b+r);s.quadraticCurveTo(l,b,l+r,b);
     geometry=new T.ExtrudeGeometry(s,{depth:d-.025,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:2,steps:1,curveSegments:4});geometry.translate(0,0,-(d-.025)/2);
   }else geometry=new T.BoxGeometry(w,h,d);
   const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 function cylinder(parent:T.Group,r:number,len:number,x:number,y:number,z:number,mat:T.Material){const m=new T.Mesh(new T.CylinderGeometry(r,r,len,40),mat);m.rotation.x=Math.PI/2;m.position.set(x,y,z);parent.add(m);return m;}
 function torus(parent:T.Group,r:number,tube:number,x:number,y:number,z:number,mat:T.Material){const m=new T.Mesh(new T.TorusGeometry(r,tube,6,48),mat);m.position.set(x,y,z);parent.add(m);return m;}
 function bar(parent:T.Group,a:T.Vector3,b:T.Vector3,r:number,mat:T.Material){const d=b.clone().sub(a),m=new T.Mesh(new T.CylinderGeometry(r*.8,r,d.length(),10),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());parent.add(m);return m;}
 function plate(text:string,w:number,h:number,x:number,y:number,z:number){
   const canvas=document.createElement('canvas');canvas.width=640;canvas.height=128;const c=canvas.getContext('2d')!;
   c.fillStyle='#272f30';c.fillRect(0,0,640,128);c.strokeStyle='#baa079';c.lineWidth=2;c.strokeRect(8,8,624,112);c.fillStyle='#f0e0c7';c.font='400 48px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,320,65,590);
   const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));m.position.set(x,y,z);body.add(m);return m;
 }
 box(body,1.38,1.32,.76,0,.72,0,paint,true);
 box(body,1.42,.07,.81,0,.1,0,ivory,true);box(body,1.42,.065,.8,0,1.35,0,ivory,true);
 box(body,1.1,.96,.035,0,.72,.397,black,true);
 plate('About Us',.79,.16,0,1.08,.425);
 // Multi-ring lens, optical glints, and a restrained engraved phrase from approved copy.
 cylinder(body,.27,.14,0,.76,.47,steel);cylinder(body,.235,.39,0,.76,.72,black);cylinder(body,.265,.09,0,.76,.96,brass);
 cylinder(body,.218,.02,0,.76,1.016,glass);torus(body,.235,.012,0,.76,1.025,ivory);
 torus(body,.185,.004,0,.76,1.032,steel);torus(body,.15,.003,0,.76,1.033,steel);
 const glint=new T.Mesh(new T.TorusGeometry(.15,.006,5,24,1.15),new T.MeshBasicMaterial({color:0xccd6c7,transparent:true,opacity:.38}));glint.position.set(0,.76,1.037);glint.rotation.z=1.1;body.add(glint);
 plate('creative mind',.75,.12,0,.35,.425);
 // Two genuinely perforated reel faces, with a dark wound-film core between them.
 const outer=new T.Shape();outer.absarc(0,0,.63,0,Math.PI*2,false);
 const centre=new T.Path();centre.absarc(0,0,.09,0,Math.PI*2,true);outer.holes.push(centre);
 for(let i=0;i<5;i++){const a=i/5*Math.PI*2,hole=new T.Path();hole.moveTo(Math.cos(a-.38)*.22,Math.sin(a-.38)*.22);hole.lineTo(Math.cos(a-.38)*.51,Math.sin(a-.38)*.51);hole.absarc(0,0,.51,a-.38,a+.38,false);hole.lineTo(Math.cos(a+.38)*.22,Math.sin(a+.38)*.22);hole.absarc(0,0,.22,a+.38,a-.38,true);outer.holes.push(hole);}
 const reelGeo=new T.ExtrudeGeometry(outer,{depth:.018,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:1,curveSegments:24});
 const reels=[new T.Group(),new T.Group()];
 reels.forEach((reel,i)=>{
   reel.position.set(i===0?-.66:.66,1.89,.02);body.add(reel);
   bar(body,new T.Vector3(i===0?-.3:.3,1.22,0),reel.position,.055,steel);
   cylinder(reel,.51,.13,0,0,0,black);
   for(const z of [-.085,.085]){const face=new T.Mesh(reelGeo,i===0?ivory:steel);face.position.z=z;reel.add(face);torus(reel,.61,.01,0,0,z,brass);}
   cylinder(reel,.115,.25,0,0,0,brass);cylinder(reel,.055,.28,0,0,0,black);
 });
 // Continuous film curves through the gate. Sprockets are actual transparent cut-outs.
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const c=canvas.getContext('2d')!;
 c.fillStyle='#181c1d';c.fillRect(0,0,128,256);
 for(let y=0;y<256;y+=32){c.clearRect(5,y+7,13,17);c.clearRect(110,y+7,13,17);c.fillStyle='#514b3c';c.fillRect(23,y+2,82,28);c.strokeStyle='#8a7854';c.strokeRect(23,y+2,82,28);}
 const filmTexture=new T.CanvasTexture(canvas);filmTexture.colorSpace=T.SRGBColorSpace;filmTexture.wrapT=T.RepeatWrapping;
 const path=new T.CatmullRomCurve3([new T.Vector3(-.95,1.47,.21),new T.Vector3(-1.01,1.13,.44),new T.Vector3(-.75,.67,.48),new T.Vector3(-.87,.32,.49),new T.Vector3(.48,.3,.49),new T.Vector3(.76,.68,.49),new T.Vector3(1.01,1.18,.44),new T.Vector3(.95,1.47,.21)]);
 const positions:number[]=[],uvs:number[]=[],indices:number[]=[];
 for(let i=0;i<=96;i++){const t=i/96,p=path.getPoint(t),side=path.getTangent(t).cross(new T.Vector3(0,0,1)).normalize().multiplyScalar(.095);positions.push(...p.clone().sub(side).toArray(),...p.clone().add(side).toArray());uvs.push(0,t*9,1,t*9);if(i<96){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(positions,3));ribbon.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));ribbon.setIndex(indices);ribbon.computeVertexNormals();
 body.add(new T.Mesh(ribbon,new T.MeshStandardMaterial({map:filmTexture,roughness:.43,metalness:.16,side:T.DoubleSide,transparent:true,alphaTest:.5})));
 const gate=new T.Group();gate.position.set(.72,.76,.03);gate.rotation.y=Math.PI/2;body.add(gate);
 box(gate,.4,.58,.035,0,0,0,black,true);box(gate,.16,.27,.025,0,0,.04,brass);box(gate,.08,.16,.028,0,0,.065,glass);
 const rollers=[cylinder(gate,.07,.34,0,.22,.07,steel),cylinder(gate,.07,.34,0,-.22,.07,steel)];rollers.forEach(r=>r.rotation.y=Math.PI/2);
 const shuttle=box(gate,.035,.17,.04,-.13,0,.07,ivory);
 // Exposed small gears provide the requested readable mechanical movement.
 const gearShape=new T.Shape();for(let i=0;i<64;i++){const a=i/64*Math.PI*2,r=i%4<2?.14:.165;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)gearShape.moveTo(x,y);else gearShape.lineTo(x,y);}gearShape.closePath();
 const gearGeo=new T.ExtrudeGeometry(gearShape,{depth:.025,bevelEnabled:false});
 const gears=[[-.42,.7],[-.15,.83],[-.4,.99]].map(([x,y])=>{const g=new T.Mesh(gearGeo,brass);g.position.set(x,y,.43);body.add(g);return g;});
 for(let i=0;i<5;i++)box(body,.36,.022,.025,-.34,.3+i*.045,-.399,steel);
 cylinder(body,.105,.04,.43,1.06,.426,steel);cylinder(body,.038,.055,.43,1.06,.46,black);
 box(body,1.6,.13,.95,0,-.045,0,paint,true);
 // Tripod retained so the existing pillars remain spatially anchored to its three legs.
 cylinder(tripod,.27,.14,0,-.18,0,brass).rotation.x=0;
 for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.4,top=new T.Vector3(Math.cos(a)*.16,-.24,Math.sin(a)*.16),foot=new T.Vector3(Math.cos(a)*1.18,-2.2,Math.sin(a)*1.18);feet.push(top.clone().lerp(foot,.82));bar(tripod,top,foot,.045,steel);bar(tripod,top.clone().lerp(foot,.6),new T.Vector3(0,-.65,0),.015,brass);const shoe=new T.Mesh(new T.SphereGeometry(.067,12,6),black);shoe.position.copy(foot);shoe.scale.y=.45;tripod.add(shoe);}
 return {group,body,tripod,feet,gate,reels,gears,filmTexture,
   animate(time:number){reels[0].rotation.z=-time*.48;reels[1].rotation.z=time*.4;gears.forEach((g,i)=>g.rotation.z=time*(i%2?-1:1)*1.4);filmTexture.offset.y=-time*.38;shuttle.position.y=Math.sin(time*12)*.018;rollers.forEach(r=>r.rotation.z=time*2);}
 };
}
