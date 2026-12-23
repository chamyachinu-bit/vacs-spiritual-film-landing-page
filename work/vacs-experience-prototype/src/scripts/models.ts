import * as T from 'three';

export type Petal={pivot:T.Group;mesh:T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;angle:number;ring:number;base:T.Color;service:number};
const grain=makeTexture('paper');
const copper=new T.MeshStandardMaterial({color:0x9d5c32,roughness:.84,metalness:.12});

function makeTexture(type:'paper'|'wood'|'film'){
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;const c=canvas.getContext('2d')!;
 let seed=37;const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
 if(type==='film'){
   c.fillStyle='#4a2b1c';c.fillRect(0,0,256,256);c.fillStyle='#bc8149';c.fillRect(3,41,250,174);
   for(let y=0;y<256;y+=32){c.clearRect(8,y+9,17,14);c.clearRect(231,y+9,17,14)}
 }else{
   c.fillStyle=type==='wood'?'#d7b689':'#fff3df';c.fillRect(0,0,256,256);
   for(let i=0;i<2200;i++){const a=rnd()*.13;c.fillStyle=`rgba(96,56,19,${a})`;const x=rnd()*256,y=rnd()*256;c.fillRect(x,y,type==='wood'?1+rnd()*2:1+rnd()*3,type==='wood'?10+rnd()*65:1+rnd()*3)}
   if(type==='wood'){c.strokeStyle='#78523120';for(let x=0;x<256;x+=7){c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+14,75,x-12,180,x+3,256);c.stroke();}}
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;return t;
}

export function createLotus(serviceMode=false){
 const lotus=createServiceEmblem();lotus.group.name=serviceMode?'Six-service sculpted fan':'Blooming logo-inspired lotus';return lotus;
}

// An original dimensional fan inspired by the logo's silhouette, not a logo replacement.
function createServiceEmblem(){
 const group=new T.Group(),petals:Petal[]=[];group.name='Six-service sculpted fan';
 const geo=new T.BufferGeometry(),positions:number[]=[],colors:number[]=[],uvs:number[]=[],indices:number[]=[];
 const rows=30,cols=14,root=new T.Color('#f57832'),tip=new T.Color('#bd125a'),rim=new T.Color('#ffd1a3');
 for(let i=0;i<=rows;i++){const t=i/rows;for(let j=0;j<=cols;j++){
   const u=j/cols*2-1,w=.52*Math.pow(Math.sin(Math.PI*t),.9);
   positions.push(u*w,t*2.65,.32*Math.sin(Math.PI*t)*(1-u*u)+.12*t*t);
   uvs.push(j/cols,t);const color=root.clone().lerp(tip,t*.95).lerp(rim,Math.pow(Math.abs(u),8)*.27);colors.push(color.r,color.g,color.b);
   if(i<rows&&j<cols){const a=i*(cols+1)+j,b=a+cols+1;indices.push(a,a+1,b,a+1,b+1,b);}
 }}
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(indices);geo.computeVertexNormals();
 const angles=[68,45,23,-23,-45,-68];
 angles.forEach((deg,i)=>{
   const pivot=new T.Group(),angle=T.MathUtils.degToRad(deg);pivot.rotation.z=angle;pivot.position.z=Math.abs(deg)*-.0015;
   const mat=new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.59,metalness:.16,side:T.DoubleSide});
   const mesh=new T.Mesh(geo,mat);mesh.scale.set(1,Math.abs(deg)>60?.72:Math.abs(deg)>40?.85:.96,1);mesh.userData.service=i;pivot.add(mesh);group.add(pivot);
   const vein=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:24},(_,n)=>{const t=n/23;return new T.Vector3(0,t*2.65,.32*Math.sin(Math.PI*t)+.12*t*t+.008)})),new T.LineBasicMaterial({color:0xffc18b,transparent:true,opacity:.65}));mesh.add(vein);
   petals.push({pivot,mesh,angle,ring:0,base:mat.color.clone(),service:i});
 });
 const crown=new T.Mesh(geo,new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:.64,metalness:.12,side:T.DoubleSide}));crown.scale.set(.8,1.13,1);crown.position.z=-.22;group.add(crown);
 const seed=new T.Mesh(new T.SphereGeometry(.105,20,12),copper.clone());seed.position.set(0,-.17,.08);group.add(seed);
 return {group,petals,crown};
}

// Baked radial contact shadow: one quad, no shadow maps or extra render passes.
export function createContactShadow(){
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
 const context=canvas.getContext('2d')!,gradient=context.createRadialGradient(64,64,3,64,64,64);
 gradient.addColorStop(0,'rgba(65,35,20,.38)');gradient.addColorStop(.3,'rgba(65,35,20,.24)');gradient.addColorStop(.65,'rgba(65,35,20,.08)');gradient.addColorStop(1,'rgba(65,35,20,0)');
 context.fillStyle=gradient;context.fillRect(0,0,128,128);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,toneMapped:false});
 const mesh=new T.Mesh(new T.PlaneGeometry(1,1),material);mesh.rotation.x=-Math.PI/2;mesh.renderOrder=-1;
 return mesh;
}

export function disposeObjects(root:T.Object3D){
 const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();
 root.traverse(o=>{const m=o as T.Mesh;if(m.geometry)geometries.add(m.geometry);if(m.material)(Array.isArray(m.material)?m.material:[m.material]).forEach(mat=>materials.add(mat));});
 materials.forEach(mat=>Object.values(mat).forEach(v=>{if(v instanceof T.Texture)textures.add(v);}));
 geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());
}
