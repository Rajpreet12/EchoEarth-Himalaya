import * as T from 'three'
export function makeTown(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,300)
 scene.background=new T.Color(0xbce1ef)
 scene.fog=new T.Fog(0xcce3e6,103,154)
 scene.add(new T.HemisphereLight(0xfff5e5,0xbbcbd6,1.75))
 const sun=new T.DirectionalLight(0xffeccd,2.15)
 sun.position.set(-32,55,24);scene.add(sun)
 let seed=52
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1),pine=new T.ConeGeometry(1,1,7)
 const batches=new Map()
 function shape(x,y,z,w,h,d,color,g=cube,rot=0){
 if(!batches.has(g))batches.set(g,[])
 const m=new T.Matrix4().makeRotationZ(rot).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 batches.get(g).push([m,color])
 }
 const grass=0x94b76d,ink=0x273748,wood=0x835333
 function tree(x,y,z,h){
 shape(x,y+h*.27,z,.18,h*.54,.18,wood)
 for(let i=0;i<3;i++)shape(x,y+h*(.48+i*.19),z,h*(.27-i*.048),h*.57,h*(.27-i*.048),[0x15524b,0x217460,0x44966b][i],pine)
 }
 for(let i=-8;i<=8;i++){
 const h=20+random()*25
 shape(i*8,h*.5-6,-52-random()*9,19,h,21,0x648384,pine)
 shape(i*8,h*.5,-39,13,h*.72,10,0x507468,pine)
 }
 for(const sign of [-1,1]){
 shape(sign*23,-2,0,40,4,90,0x887159)
 shape(sign*23,-.1,0,40,.2,90,grass)
 shape(sign*7,0,0,4,.06,90,0xe8cea1)
 shape(sign*4.1,.01,0,1.8,.06,90,0xbbc0ad)
 for(let j=0;j<10;j++){
 const y=j*1.5+1
 shape(sign*(18+j*3),y-5,0,3.1,10,90,0x7e7353)
 shape(sign*(18+j*3),y,0,3.1,.25,90,[0xb7bd54,0x739b58,0xabc466][j%3])
 for(let k=0;k<12;k++)tree(sign*(17+random()*2+j*3),y,random()*64-37,2+random()*4)
 }
 for(let j=-6;j<=5;j++){
 const x=sign*(11.6+random()),z=j*5.6,h=3+Math.floor(random()*3)*1.3
 const roof=[0xb9432d,0x236b83,0x376276,0xc76036][(j+6+(sign>0?1:0))%4]
 shape(x,h/2,z,4,h,4.2,[0xffe0a3,0xfff3cf,0xe6a578,0xd6e5d8][(j+6)%4])
 shape(x,.24,z,4.1,.48,4.3,0x756856)
 for(const side of [-1,1]){
 shape(x+side*1.14,h+.54,z,2.65,.2,4.9,roof,cube,-side*.43)
 for(const a of [-1,1])for(let y=1.25;y<h-.2;y+=1.65){
 shape(x+a,y,z+side*2.12,.84,1,.09,wood)
 shape(x+a,y,z+side*2.17,.65,.8,.05,ink)
 shape(x-2.03*sign,y,z+a*1.28,.09,.94,.75,ink)
 }
 }
 shape(x-2.04*sign,.93,z,.15,1.86,1,wood)
 shape(x-2.45*sign,2.05,z,.96,.16,3.6,roof)
 shape(x,h,z,4.36,.23,4.65,wood)
 tree(sign*9.55,0,z+2.72,2.5+random()*2)
 if(j%2&&Math.abs(j)>0)tree(sign*4.6,0,z+1,2.8)
 }
 for(let i=0;i<120;i++){const k=.1+random()*.53;shape(sign*(2.7+random()*.6),-.34,random()*50-25,k,k,k,0x88877a,ball)}
 }
 const beam=(x,y,z,w,h,d,col,parent)=>{
 const o=new T.Mesh(cube,new T.MeshStandardMaterial({color:col}))
 o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o
 }
 const bridges=[]
 for(const z of [0,-10]){
 const group=new T.Group();scene.add(group);bridges.push(group)
 beam(0,.13,z,9,.28,2.2,wood,group)
 for(const sign of [-1,1]){
 for(let i=-4;i<=4;i++)beam(i,.67,z+sign,.095,1,.095,ink,group)
 beam(0,1.16,z+sign,8.8,.1,.1,0x8a311d,group)
 for(let i=0;i<19;i++)beam(-4+i*.44,.92,z+sign,.32,.36,.05,[0xd53527,0xf6ce38,0x2977bb,0xeae8cb,0x138955][i%5],group)
 }
 }
 bridges[1].position.y=.65;bridges[1].scale.x=1.48
 for(const sign of [-1,1])for(let i=0;i<5;i++){const h=.83-.15*i;beam(sign*(6.55+i*.27)/1.48,h/2-.65,-10,.2,h,2,wood,bridges[1])}
 const shelter=new T.Group();scene.add(shelter)
 beam(7,1.6,-6,3.5,.25,3.2,0x118574,shelter)
 for(const x of [5.5,8.5])for(const z of [-7,-5])beam(x,.8,z,.13,1.6,.13,wood,shelter)
 const people=[]
 for(let i=0;i<38;i++){
 const sign=i%2?1:-1,x=sign*(5.35+random()*3.1),z=(Math.floor(i/2)-9)*2.15+random()
 const colors=[0xe74930,0x2a67b4,0xe59110,0x912661,0x23867b],skin=[0xad6844,0xd08a5c,0x905335][i%3]
 const jacket=colors[i%5]
 const parts=[]
 function part(dx,y,dz,w,h,d,col,g=cube,limb=0){
 parts.push({dx,y,dz,w,h,d,col,g,limb})
 }
 part(0,1.36,0,.216,.25,.218,skin,ball)
 part(0,1.48,-.025,.228,.18,.23,0x30241f,ball)
 part(0,.91,0,.47,.63,.33,jacket)
 part(0,1.16,0,.51,.11,.35,i%2?0xf7e9b6:0xf3c145)
 for(const a of [-1,1]){
 part(a*.127,.35,0,.18,.65,.21,ink,cube,a)
 part(a*.295,.91,0,.12,.48,.16,jacket,cube,-a)
 part(a*.295,.63,0,.12,.13,.14,skin,ball,-a)
 }
 people.push({x,z,sign,parts,size:i%4===0?.74:1})
 }
 const crowd=new Map()
 for(const g of [cube,ball]){
 const obj=new T.InstancedMesh(g,new T.MeshStandardMaterial({flatShading:true}),500)
 obj.frustumCulled=false;scene.add(obj);crowd.set(g,obj)
 }
 for(const [g,items] of batches){
 const obj=new T.InstancedMesh(g,new T.MeshStandardMaterial({flatShading:true}),items.length)
 items.forEach(([m,col],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(col))});scene.add(obj)
 }
 const river=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 uniforms:{phase:{value:0},flood:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 q;uniform float phase;uniform float flood;
 void main(){float f=sin(q.y*270.+phase+sin(q.x*21.+q.y*90.))*cos(q.x*67.+q.y*16.);vec3 col=mix(vec3(.08,.65,.73),vec3(.19,.44,.51),flood);gl_FragColor=vec4(col+pow(abs(f),7.)*.43,1.);}`}))
 river.rotation.x=-Math.PI/2;scene.add(river)
 return function draw(renderer,t,projects,angle,tilt,zoom,ratio){
 const flood=Math.max(0,Math.min(1,(t-69.76)/6))
 bridges[0].visible=flood<.4;bridges[1].visible=projects[1];shelter.visible=projects[2]
 river.position.y=-.58+flood*1.05;river.scale.set(6.3+flood*5.2,90,1)
 river.material.uniforms.phase.value=t*1.8;river.material.uniforms.flood.value=flood
 const move=Math.min(1,Math.max(0,(t-(projects[0]?44:59))/10))
 for(const obj of crowd.values())obj.count=0
 people.forEach(({x,z,sign,parts,size},i)=>{
 const stride=Math.sin(t*1.2+i)
 const walk=z+Math.sin(t*.17+i)*.85*(1-move)
 const pos=x+(sign*8.65-x)*move*.78
 for(const {dx,y,dz,w,h,d,col,g,limb} of parts){
 const obj=crowd.get(g),id=obj.count++
 const m=new T.Matrix4().makeRotationX(stride*limb*.42).scale(new T.Vector3(w*size,h*size,d*size))
 m.setPosition(pos+dx*size,.06+y*size,walk+dz+stride*limb*.14)
 obj.setMatrixAt(id,m);obj.setColorAt(id,new T.Color(col))
 }
 })
 for(const obj of crowd.values()){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
 const v=Math.max(9.4,11.7/ratio)*1.18/zoom
 camera.top=v;camera.bottom=-v;camera.left=-v*ratio;camera.right=v*ratio
 const a=angle+.26,k=tilt-.18
 camera.position.set(88*Math.cos(k)*Math.sin(a),88*Math.sin(k),88*Math.cos(k)*Math.cos(a))
 camera.lookAt(0,1,0);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
}
