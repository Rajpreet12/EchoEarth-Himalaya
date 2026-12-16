import * as T from 'three'
// Fictional riverside plots, ordered downstream. Times use the shared replay clock.
const plots=[[-6.1,-5.8,73.1],[6.35,-2.95,76.1],[-6.45,3.7,79.1],[6.7,6.2,82.1]]
export const destroyedAt=t=>plots.filter(([, ,start])=>t>=start+2.6).length
const swept=[10,13,14,15,17,18,21,22,25,26]
const fallTime=index=>75.5+index*.45
export const enteredAt=t=>swept.filter((_,index)=>t>=fallTime(index)+1.6).length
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
 const batches=new Map(),wrecks=[]
 let batch=batches
 function shape(x,y,z,w,h,d,color,g=cube,rot=0){
 if(!batch.has(g))batch.set(g,[])
 const m=new T.Matrix4().makeRotationZ(rot).scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
 batch.get(g).push([m,color])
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
 shape(sign*9.7,0,0,2.6,.06,90,0xe8cea1)
 shape(sign*3.65,.01,0,1.25,.06,90,0xbbc0ad)
 // Stepped fields follow an irregular valley edge.
 for(let j=0;j<9;j++){
 const y=4+j*1.55
 shape(sign*(26+j*3),y-10,0,3.1,20,90,0x7e7353)
 shape(sign*(26+j*3),y,0,3.1,.25,90,[0xb7bd54,0x739b58,0xabc466][j%3])
 for(let k=0;k<12;k++)tree(sign*(25+random()*2+j*3),y,random()*64-37,2+random()*4)
 }
 const homes=[]
 for(let j=-6;j<=5;j++){
 const z=j*6.6+random()*.9+sign*1.25
 const rise=1.1+1.25*Math.sin(j*1.7+sign)**2
 const edge=11+random()*2.6
 for(let l=0;l<2;l++){
 const left=edge+l*6.4,top=rise+l*(1.9+random()*1.4)
 const width=24.6-left
 shape(sign*(left+width/2),top/2-.08,z,width,top,7.6,0x897358)
 shape(sign*(left+width/2),top,z,width,.18,7.6,[0xaabb66,0x89ac62,0xb9c96a][(j+l+6)%3])
 const cx=sign*(left+3.05)
 if((j+sign+6)%3===0&&l===0 || l===1&&j%2===0){
 tree(cx,top,z,4.5);tree(cx+sign*1.6,top,z-2,3)
 }else{
 homes.push([cx,top+.09,z+random()-.5,null])
 }
 }
 const n=Math.ceil(rise/.24)
 for(let k=0;k<n;k++)shape(sign*(edge-(n-k-.5)*.22),rise*(k+.5)/n,z, .23,.3,1.5,0xd6c099)
 tree(sign*(edge-.4),0,z+2.6,3+random())
 }
 for(const [x,z,start] of plots)if(Math.sign(x)===sign)homes.push([x,0,z,start])
 homes.forEach(([x,base,z,start],j)=>{
 const h=start?2.8:3+Math.floor(random()*3)*1.15
 const house=new T.Group()
 house.position.set(x,base,z);house.rotation.y=(random()-.5)*(start?.12:.36)
 house.scale.setScalar(start?.76:.84+random()*.13)
 scene.add(house)
 batch=new Map()
 function shapeLocal(dx,y,dz,...args){shape(dx-x,y,dz-z,...args)}
 const roof=[0xb9432d,0x236b83,0x376276,0xc76036][(j+6+(sign>0?1:0))%4]
 shapeLocal(x,h/2,z,4,h,4.2,[0xffe0a3,0xfff3cf,0xe6a578,0xd6e5d8][(j+6)%4])
 shapeLocal(x,.24,z,4.1,.48,4.3,0x756856)
 for(const side of [-1,1]){
 shapeLocal(x+side*1.14,h+.54,z,2.65,.2,4.9,roof,cube,-side*.43)
 for(const a of [-1,1])for(let y=1.25;y<h-.2;y+=1.65){
 shapeLocal(x+a,y,z+side*2.12,.84,1,.09,wood)
 shapeLocal(x+a,y,z+side*2.17,.65,.8,.05,ink)
 shapeLocal(x-2.03*sign,y,z+a*1.28,.09,.94,.75,ink)
 }
 }
 shapeLocal(x-2.04*sign,.93,z,.15,1.86,1,wood)
 shapeLocal(x-2.45*sign,2.05,z,.96,.16,3.6,roof)
 shapeLocal(x,h,z,4.36,.23,4.65,wood)
 flush(batch,house)
 batch=batches
 if(start){
 const fragments=new T.Group();scene.add(fragments)
 batch=new Map()
 for(let i=0;i<22;i++){
 const plank=i%3===0
 shape((random()-.5)*3.5,.38+random()*.48,(random()-.5)*3.3,plank?1.8:.72,plank?.18:.55,.55,plank?wood:i%2?roof:0xe7c397,cube,random()*3)
 }
 flush(batch,fragments);batch=batches
 const panel=new T.Group();scene.add(panel)
 batch=new Map()
 shape(0,0,0,2,.19,2.6,roof)
 for(const a of [-1,1])shape(a*.74,.1,0,.09,.1,2.6,wood)
 flush(batch,panel);batch=batches
 wrecks.push({house,fragments,panel,x,z,start})
 }
 })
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
 bridges[1].position.y=.65;bridges[1].scale.x=1.98
 for(const sign of [-1,1])for(let i=0;i<5;i++){const h=.83-.15*i;beam(sign*(8.75+i*.27)/1.98,h/2-.65,-10,.2,h,2,wood,bridges[1])}
 const shelter=new T.Group();scene.add(shelter)
 beam(9,1.6,-6,3.5,.25,3.2,0x118574,shelter)
 for(const x of [7.5,10.5])for(const z of [-7,-5])beam(x,.8,z,.13,1.6,.13,wood,shelter)
 const people=[]
 for(let i=0;i<38;i++){
 const sign=i%2?1:-1,x=sign*(8.95+random()*1.35),z=(Math.floor(i/2)-9)*2.15+random()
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
 // Six adult residents from the fictional story are absent in the aftermath.
 const remembered=new Set([13,15,17,18,21,22])
 const wakes=swept.map(()=>{
 const ring=new T.Mesh(new T.RingGeometry(.88,1,30),new T.MeshBasicMaterial({color:0xd6ffff,transparent:true}))
 ring.rotation.x=-Math.PI/2
 scene.add(ring)
 return ring
 })
 const crowd=new Map()
 for(const g of [cube,ball]){
 const obj=new T.InstancedMesh(g,new T.MeshStandardMaterial({flatShading:true}),500)
 obj.frustumCulled=false;scene.add(obj);crowd.set(g,obj)
 }
 flush(batches,scene)
 function flush(source,parent){
 for(const [g,items] of source){
 const obj=new T.InstancedMesh(g,new T.MeshStandardMaterial({flatShading:true}),items.length)
 items.forEach(([m,col],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(col))});parent.add(obj)
 }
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
 river.position.y=-.58+flood*1.05;river.scale.set(6.3+flood*10.6,90,1)
 river.material.uniforms.phase.value=t*1.8;river.material.uniforms.flood.value=flood
 // Derive every transform from time so seeking backwards reconstructs the houses.
 for(const {house,fragments,panel,x,z,start} of wrecks){
 const age=t-start,sign=Math.sign(x)
 const fall=T.MathUtils.smoothstep(age,0,2.6)
 house.visible=fall<1
 house.position.set(x-sign*fall*.55,-fall*1.55,z+fall*.9)
 house.rotation.x=fall*.72;house.rotation.z=sign*fall*.58
 house.scale.y=.76*(1-.86*fall)
 fragments.visible=panel.visible=age>1.1
 fragments.position.set(x,.04,z+.6)
 fragments.scale.setScalar(T.MathUtils.smoothstep(age,1.1,2.6))
 const drift=Math.max(0,age-1.1)
 panel.position.set(x-sign*(1.25+1.7*(1-Math.exp(-drift))),.69+Math.max(0,1-drift)*1.25+.08*Math.sin(3*age),z+1+drift*1.45)
 panel.rotation.set(.12*Math.sin(age),sign*drift*.53,sign*(.2+Math.max(0,1-drift)))
 }
 const move=Math.min(1,Math.max(0,(t-(projects[0]?44:59))/10))
 for(const obj of crowd.values())obj.count=0
 people.forEach(({x,z,sign,parts,size},i)=>{
 const index=swept.indexOf(i)
 const ring=wakes[index]
 if(ring)ring.visible=false
 if(t>=89 && remembered.has(i))return
 const stride=t>=89?0:Math.sin(t*1.2+i)
 let walk=z+Math.sin(t*.17+i)*.85*(1-move)
 let pos=x+(sign*10.3-x)*move*.78
 let pose
 if(ring){
 // Keep the ten near the edge of the street until the surge reaches them.
 const smooth=T.MathUtils.smoothstep,age=t-fallTime(index)
 const fall=smooth(age,0,1.6),drift=smooth(age,1,5)
 const safe=remembered.has(i)?0:smooth(t,84,89)
 const afloat=fall*(1-safe)
 pos=T.MathUtils.lerp(pos,sign*8.58,smooth(t,54,69))
 pos-=sign*(2.2*fall+(2.6+index%3)*drift)
 pos=T.MathUtils.lerp(pos,sign*9.35,safe)
 walk+=(.6*fall+Math.max(0,Math.min(t,89)-fallTime(index)-1)*.61)*(1-.2*safe)
 const lean=sign*(1.18*afloat+.15*Math.sin(age*3)*afloat)
 const height=.86+afloat*(river.position.y-.69+.08*Math.sin(t*3+i))
 pose=new T.Matrix4().makeRotationZ(lean).setPosition(pos,height,walk)
 ring.visible=afloat>.12
 ring.scale.setScalar(.44+.36*Math.sin(Math.PI*fall)+.08*Math.sin(t*4))
 ring.position.set(pos-sign*.22,river.position.y+.025,walk)
 ring.material.opacity=.75*afloat
 }
 for(const {dx,y,dz,w,h,d,col,g,limb} of parts){
 const obj=crowd.get(g),id=obj.count++
 const m=new T.Matrix4().makeRotationX(stride*limb*.42).scale(new T.Vector3(w*size,h*size,d*size))
 if(pose){
 m.setPosition(dx*size,y*size-.8,dz+stride*limb*.14)
 m.premultiply(pose)
 }else m.setPosition(pos+dx*size,.06+y*size,walk+dz+stride*limb*.14)
 obj.setMatrixAt(id,m);obj.setColorAt(id,new T.Color(col))
 }
 })
 for(const obj of crowd.values()){obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true}
 const v=Math.max(13.5,18/ratio)*1.18/zoom
 camera.top=v;camera.bottom=-v;camera.left=-v*ratio;camera.right=v*ratio
 const a=angle+.26,k=tilt-.18
 camera.position.set(88*Math.cos(k)*Math.sin(a),88*Math.sin(k),88*Math.cos(k)*Math.cos(a))
 camera.lookAt(0,1,0);camera.updateProjectionMatrix();renderer.render(scene,camera)
 }
}
