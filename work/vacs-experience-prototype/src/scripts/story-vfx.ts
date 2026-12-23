import * as T from 'three';

// Small, original light treatment: no composer, bloom pass, depth-of-field or video.
export function createStoryVfx(){
 const group=new T.Group();group.position.set(0,.76,1.04);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([-.015,0,0,.015,0,0,-1.05,0,2.9,1.05,0,2.9],3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1,1,1],2));geometry.setIndex([0,1,2,1,3,2]);
 const shaftMaterial=new T.ShaderMaterial({uniforms:{strength:{value:0},glow:{value:new T.Color('#ffd5a0')}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 vUv;uniform float strength;uniform vec3 glow;void main(){float edge=pow(max(0.,1.-abs(vUv.x*2.-1.)),1.8);float fade=smoothstep(0.,.08,vUv.y)*(1.-smoothstep(.45,1.,vUv.y));gl_FragColor=vec4(glow,edge*fade*strength);}'
 });
 for(let i=0;i<3;i++){const ray=new T.Mesh(geometry,shaftMaterial);ray.rotation.z=i*Math.PI/3;group.add(ray);}
 const positions=new Float32Array(48*3),seeds=Array.from({length:48},(_,i)=>({phase:((i*37)%101)/101,angle:i*2.39996,radius:.15+((i*17)%31)/40}));
 const dustGeometry=new T.BufferGeometry();dustGeometry.setAttribute('position',new T.BufferAttribute(positions,3));
 const sprite=document.createElement('canvas');sprite.width=32;sprite.height=32;const c=sprite.getContext('2d')!,g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,240,214,1)');g.addColorStop(.2,'rgba(255,224,174,.65)');g.addColorStop(1,'rgba(255,224,174,0)');c.fillStyle=g;c.fillRect(0,0,32,32);
 const map=new T.CanvasTexture(sprite);map.colorSpace=T.SRGBColorSpace;
 const dustMaterial=new T.PointsMaterial({map,color:0xffdfb4,size:.025,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
 const dust=new T.Points(dustGeometry,dustMaterial);dust.frustumCulled=false;group.add(dust);
 return {group,update(time:number,amount:number){
   group.visible=amount>.001;shaftMaterial.uniforms.strength.value=amount*.10;dustMaterial.opacity=amount*.52;
   seeds.forEach((s,i)=>{const z=.15+((s.phase+time*.025)%1)*2.6,spread=z*.3;positions[i*3]=Math.cos(s.angle+time*.035)*spread*s.radius;positions[i*3+1]=Math.sin(s.angle+time*.035)*spread*s.radius;positions[i*3+2]=z;});
   dustGeometry.attributes.position.needsUpdate=true;
 }};
}
