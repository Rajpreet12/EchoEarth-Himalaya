import lines from './audio/lines.json'
const clips=NARRATION
const speaker=new Audio()
let voiced=false,currentClip='',blocked=false
function syncAudio(){
 const key=town?'town':glacial?'ice':'valley'
 const id=key+stage(t)
 $('voice').setAttribute('aria-pressed',voiced)
 $('voice').textContent=tr(voiced?'Voice on · EN':'Voice off',voiced?'आवाज चालु · EN':'आवाज बन्द')
 $('caption').hidden=!voiced
 if(!voiced){speaker.pause();currentClip='';return}
 if(id!==currentClip){
  currentClip=id;blocked=false;speaker.src=clips[id]
  $('caption').textContent=lines[key][stage(t)]
 }
 if(!playing){speaker.pause();return}
 if(!blocked&&speaker.paused&&!speaker.ended){
  speaker.play().catch(e=>{
   if(currentClip!==id||e.name==='AbortError')return
   blocked=true;$('caption').textContent='Audio unavailable • '+lines[key][stage(t)]
  })
 }
}
import {makeTown,destroyedAt,enteredAt} from './town.js'
let town=document.documentElement.hasAttribute("data-town")||location.hash==="#town",drawTown
import * as T from 'three'
import {dem,r,bed} from './terrain.js'
const $=id=>document.getElementById(id),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,600),renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
scene.background=new T.Color(0x93b8bb)
scene.fog=new T.Fog(0xb9d0cc,230,355)
scene.add(new T.HemisphereLight(0xe5f4ff,0x8ba4b3,1.55))
const sun=new T.DirectionalLight(0xffecc7,2.25)
sun.position.set(-60,50,-22);scene.add(sun)
let seed=4
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const X=x=>(x-96)*.89,Y=h=>(h-800)/23,Z=z=>z-84
function mesh(g,m){const obj=new T.Mesh(g,m);scene.add(obj);return obj}
let glacial=false,tour=!matchMedia('(prefers-reduced-motion: reduce)').matches
const mountain=dem.map((row,z)=>row.map((h,x)=>{
 const u=Math.abs(x-r[z]),basin=Math.hypot((x-r[z])/16,(z-46)/32)
 if(z>=84)return h
 const f=Math.min(1,(84-z)/9)
 const height=basin<1?835+basin**4*45:
 Math.min(2120,880+(basin-1)*230+Math.max(0,27-z)*11+Math.abs(h-bed[z])*.52)
 return h*(1-f)+height*f
}))
function land(grid,ice){
 const g=new T.PlaneGeometry(1,1,192,168),p=g.attributes.position,colors=[]
 grid.forEach((row,z)=>row.forEach((h,x)=>{
 p.setXYZ(z*193+x,X(x),Y(h),Z(z))
 const grade=Math.abs((row[x+1]??h)-h)+Math.abs((dem[z+1]?.[x]??h)-h)
 const col=new T.Color(grade>35?0x948e78:grade>22?0x6a795c:h<900?0x90a55e:0x39705b)
 if(ice&&z<80)col.setHex(h>1240||z<23&&Math.abs(x-r[z])<18?0xe5f5ff:h>930?0x889ba6:0x697e80)
 col.multiplyScalar(.72+rand()*.38)
 colors.push(col.r,col.g,col.b)
 }))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 return mesh(g,new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide}))
}
const plain=land(dem,false),alpine=land(mountain,true)
function batch(g,color,items){
 const obj=new T.InstancedMesh(g,new T.MeshStandardMaterial({color,flatShading:true}),items.length)
 items.forEach(([x,y,z,w,h,d],i)=>obj.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z)))
 scene.add(obj);return obj
}
let trees=[]
for(let i=0;i<15500;i++){
 const z=Math.floor(rand()*168),x=Math.floor(rand()*192),h=dem[z][x],s=.3+rand()*.66
 if(Math.abs(x-r[z])>8&&h<1700&&Math.abs(dem[z][x+1]-h)<19)trees.push([X(x),Y(h)+s*.45,Z(z),s*.44,s*1.65,s*.44])
}
const forest=batch(new T.ConeGeometry(1,1,5),0x245243,trees)
const lower=batch(new T.ConeGeometry(1,1,5),0x245243,trees.filter(p=>p[2]>=0))
const icefall=batch(new T.IcosahedronGeometry(1),0xc4edff,Array.from({length:58},()=>[rand()*6,rand()*3,rand()*4,1.4,1.2,1.6]))
const rocks=batch(new T.DodecahedronGeometry(1),0xb7936d,Array.from({length:105},()=>[rand()*13-6.5,rand()*1.6,rand()*4-2,1+rand(),1+rand(),1+rand()]))
const sites=[[96,5],[110,-7],[126,6],[142,-8],[156,6]]
const homes=[],roofs=[]
for(const [z,d] of sites)for(let j=-2;j<=2;j++){
 const k=z+j,x=r[k]+d,h=Y(dem[k][x])
 homes.push([X(x),h+.35,Z(k),.85,.95,.75]);roofs.push([X(x),h+1,Z(k),.82,.55,.82])
}
batch(new T.BoxGeometry(),0xffedce,homes);batch(new T.ConeGeometry(1,1,4),0xe85d31,roofs)
const bridge=batch(new T.BoxGeometry(),0xffd392,[[X(r[119]),Y(bed[119])+1,Z(119),10,.22,.95]])
const waterG=new T.PlaneGeometry(1,1,1,168)
const water=mesh(waterG,new T.ShaderMaterial({side:T.DoubleSide, uniforms:{clock:{value:0},crest:{value:0}},
 vertexShader:"varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`varying vec3 pt;uniform float clock;uniform float crest;
 void main(){float a=pt.z*3.-clock*3.+sin(pt.x*1.5+pt.z*.7+clock);float glint=pow(max(0.,sin(a)*cos(pt.x*2.+pt.z*.8)),6.);
 vec3 blue=mix(vec3(.035,.47,.60),vec3(.16,.85,.86),.5+.5*sin(pt.x*.44+sin(pt.z*.3)));
 float foam=1.-smoothstep(0.,3.,abs(pt.z-crest+sin(pt.x)));
 gl_FragColor=vec4(mix(blue,vec3(.92,1.,1.),min(1.,glint*.65+foam*.8)),1.);}`}))
water.frustumCulled=false
let angle=.17,tilt=.77,zoom=1.18,t=0,playing=false,ne=false,projects=[false,false,false],previous=0
const tr=(en,np)=>ne?np:en,clamp=v=>Math.min(1,Math.max(0,v))
function frame(w,h){
 const focus=glacial?1:0
 const fly=tour?Math.sin(Math.PI*t/100):0
 const theta=angle+fly*(.34*Math.cos(t*.046))
 const aim=fly*(Math.max(-34,Math.min(38,(t-62)*2.2)))
 const v=Math.max(78,46*h/w)/(zoom*(1+fly*.52))
 cam.top=v;cam.bottom=-v;cam.left=-v*w/h;cam.right=-cam.left
 const x=fly*X(r[Math.round(92+aim)])
 cam.position.set(x+215*Math.sin(theta)*Math.cos(tilt),215*Math.sin(tilt)+6,215*Math.cos(theta)*Math.cos(tilt)+8+aim)
 cam.lookAt(x,6,8+aim);cam.updateProjectionMatrix()
}
function view(){
 const box=$('map'),w=box.clientWidth,h=box.clientHeight
 renderer.setSize(w,h,false);update()
}
const rise=t=>clamp((t-23)/32)*clamp((68-t)/13)
function pulse(t,z){return clamp((t-55-(z-78)*.36)/6)}
function stage(t){return t<15?0:t<25?1:t<55?2:t<89?3:4}
function loss(t,p){
 return sites.map(([z,d],i)=>{
 const flood=bed[z]+6+39*pulse(t,z)>=dem[z][r[z]+d]
 const isolated=d<0&&pulse(t,119)>.4&&!p[1]
 return ((flood&&!(p[2]&&d>0))||isolated)?20:0
 }).reduce((a,b)=>a+b)
}
const costs=[1,2,2],spent=()=>projects.reduce((s,v,i)=>s+costs[i]*v,0)
function update(){
 syncAudio()
 frame($('map').clientWidth,$('map').clientHeight)
 plain.visible=forest.visible=!glacial;alpine.visible=lower.visible=glacial
 const s=stage(t),lake=glacial?clamp((68-t)/13):rise(t),slide=glacial?1:clamp((t-15)/9)
 const slip=clamp((t-15)/12)
 icefall.visible=glacial&&t<32
 icefall.position.set(X(r[23])-3,16-12*slip**2,Z(14+18*slip))
 water.material.uniforms.clock.value=t
 water.material.uniforms.crest.value=glacial&&t<55?Z(30+clamp((t-25)/27)*48):t<55?-200:Z(78+(t-55)/.36)

 rocks.visible=glacial||t>=15;rocks.position.set(X(r[78])-16*(1-slide),Y(bed[78])+8*(1-slide),Z(78))
 rocks.scale.y=t>=55?Math.max(.12,1-(t-55)/5):1.35
 bridge.visible=pulse(t,119)<.4||projects[1]
 const pos=waterG.attributes.position
 for(let z=0;z<=168;z++){
 const extra=glacial&&z<=78?Math.max(0,(918-bed[z])*lake):z<=78?Math.max(0,bed[78]+56*lake-bed[z]):39*pulse(t,z)
 for(let j=0;j<2;j++)pos.setXYZ(2*z+j,X(r[z]+(j?1:-1)*(glacial&&z<78?2.1+16*lake:2.1+extra*.22)),Y(bed[z]+6+extra+(glacial&&z<78?8*Math.max(0,1-Math.abs(Z(z)-water.material.uniforms.crest.value)/5):0)),Z(z))
 }
 pos.needsUpdate=true
 if(town){
 drawTown??=makeTown()
 drawTown(renderer,t,projects,angle,tilt,zoom,$('map').clientWidth/$('map').clientHeight)
 }else renderer.render(scene,cam)
 const labels=$('labels');labels.replaceChildren()
 function pin(z,d,name){
 if(town)return
 const x=r[z]+d,q=new T.Vector3(X(x),Y(dem[z][x])+2,Z(z)).project(cam)
 const el=document.createElement('span');el.textContent=name;el.style.left=(q.x+1)*50+'%';el.style.top=(1-q.y)*50+'%';labels.append(el)
 }
 pin(53,0,glacial?tr("Glacial lake","हिमताल"):lake>.2?tr('Water rising','जलस्तर बढ्दै'):tr('Upstream','माथिल्लो तट'))
 pin(78,0,glacial&&s<3?tr('Moraine','हिमोढ'):s===0?tr('Hillside','भिर'):s<3?tr('River blocked','नदी थुनियो'):tr('Breach','बाँध फुट्यो'))
 pin(119,0,bridge.visible?tr('Crossing','पुल'):tr('Crossing lost','पुल विच्छेद'))
 pin(142,-8,tr('Lower village','तल्लो बस्ती'))
 $('time').value=t
 $('title').textContent=tr(['One valley, one bridge','The slope gives way','A lake forms','The dam breaks','Who lost access?'],['एक उपत्यका, एक पुल','पहिरो खस्छ','ताल बन्छ','बाँध फुट्छ','कसको पहुँच गुम्यो?'])[s]
 $('desc').textContent=tr(['Five fictional settlements share a bridge. A hundred households depend on this valley. Press play to follow the river.','A landslide spills into the channel. Debris forms a temporary dam across the river.','Water collects upstream. A quiet river below can hide a growing hazard above.','The barrier fails. The blue footprint expands downstream. Watch what happens at the crossing.','The water reached both banks. Rewind with a different plan to compare access and warning coverage.'],['पाँच काल्पनिक बस्तीका सय परिवारले एउटै पुल प्रयोग गर्छन्।','पहिरोले नदी थुन्छ र अस्थायी बाँध बन्छ।','माथिल्लो भागमा पानी जम्मा हुन्छ। तल नदी शान्त देखिन सक्छ।','बाँध फुट्छ। निलो भाग तलतिर फैलिन्छ। पुलमा के हुन्छ हेर्नुहोस्।','दुवै किनारमा पानी पुग्यो। योजना बदलेर फेरि हेर्नुहोस्।'])[s]
 if(glacial){
 $('title').textContent=tr(['A lake beneath the ice','Ice falls into the lake','A wave crosses the lake','Water overtops the ridge','One crossing, two hazards'],['हिमनदीमुनि ताल','बरफ तालमा खस्छ','तालमा छाल','हिमोढ फुट्छ','दुई जोखिम, एउटै पुल'])[s]
 $('desc').textContent=tr(['Here a lake already exists behind a ridge of glacial debris called a moraine. This alpine basin is fictional.','In this scenario ice breaks away from the glacier. The falling mass displaces water.','A wave moves toward the moraine. This exercise assumes overtopping leads to erosion.','Water cuts through the moraine. The downstream exercise uses the same flood footprint to isolate the effect of preparation.','Compare the same villages under different plans. Which investment preserves access?'],['हिमोढले थुनेको ताल पहिलेदेखि छ। यो स्थान काल्पनिक हो।','बरफ खसेर पानी विस्थापित हुन्छ।','छाल हिमोढतिर जान्छ।','पानीले हिमोढ खियाउँछ। तल उही काल्पनिक बाढी देखाइन्छ।','फरक योजनाले कस्तो असर पार्छ तुलना गर्नुहोस्।'])[s]
 }
 if(town){
 $('title').textContent=tr(['Market morning','Upstream trouble','Waiting for news','The river rises','A town divided'],['बजारको बिहान','माथि जोखिम','खबरको पर्खाइ','नदी बढ्छ','दुई किनार'])[s]
 $('desc').textContent=tr(t<55?'The market depends on the central bridge. Watch the residents as the upstream hazard develops.':t<72.16?'The flood is moving downstream. Look for the change at the bridge.':projects[1]?'The main bridge is gone. A second crossing remains upstream.':'The main bridge is gone. Try a backup crossing, then rewind.',t<55?'बजारका बासिन्दा बीचको पुलमा निर्भर छन्।':t<72.16?'बाढी तलतिर बढ्दै छ।':projects[1]?'मूल पुल गुम्यो। माथि अर्को पुल छ।':'मूल पुल गुम्यो। वैकल्पिक पुल छानेर फेरि हेर्नुहोस्।')
 }
 if(town&&destroyedAt(t)){
 const count=destroyedAt(t)
 $('desc').textContent=tr(count+' riverside '+(count===1?'home has':'homes have')+' collapsed. '+(projects[1]?'The backup bridge remains open.':'The main bridge is gone.'),'किनारका '+count+' घर भत्किए। '+(projects[1]?'वैकल्पिक पुल खुला छ।':'मुख्य पुल बग्यो।'))
 }
 if(town&&enteredAt(t)){
 const n=enteredAt(t)
 $('desc').textContent+=' '+tr(s===4?'10 fell into the river. 4 reached the bank.':n+' swept into the river.',s===4?'१० जना नदीमा खसे। ४ जना किनारमा पुगे।':n+' जनालाई नदीले बगायो।')
 }
 $('memorial').hidden=!(town && s===4)
 const remembrance=tr('In memory of the six residents who died in the flood.','बाढीमा ज्यान गुमाएका छ जना बासिन्दाको सम्झनामा।')
 if($('remembrance').textContent!==remembrance){
 $('remembrance').textContent=remembrance
 $('fiction').textContent=tr('This loss is fictional. The model does not predict deaths.','यो घटना काल्पनिक हो। यस मोडेलले मृत्युको सङ्ख्या अनुमान गर्दैन।')
 }
 $('chapter').textContent=tr('STAGE ','चरण ')+(s+1)+' / 5'
 $('stats').innerHTML='<div><b>'+loss(t,projects)+'</b> / 100<br>'+tr('Homes cut off','पहुँच गुमेका घर')+'</div><div><b>'+(projects[0]?100:40)+'%</b><br>'+tr('Warning coverage','सूचना पहुँच')+'</div>'
 if(town&&t>=72.16&&projects[1])$('title').textContent=tr('A second crossing','वैकल्पिक पुल')
 $('play').textContent=playing?tr('Ⅱ Pause','रोक्नुहोस्'):tr('▶ Play','चलाउनुहोस्')
 Array.from($('steps').children).forEach((el,i)=>el.className=i===s?'active':'')
}
function ui(){
 $('visit').textContent=town?tr('↑ View valley','↑ उपत्यका हेर्नुहोस्'):tr('↓ Visit town','↓ बस्ती हेर्नुहोस्')

 $('town').textContent=town?tr('← Valley view','← उपत्यका'):tr('Downstream town','तल्लो बस्ती')
 $('town').setAttribute('aria-pressed',town)
 for(const [id,text] of Object.entries({slide:tr('Landslide dam','पहिरो बाँध'),ice:tr('Glacial lake','हिमताल'),cases:tr('Nepal case studies','नेपालका घटना'),tour:tr('Guided camera','स्वचालित दृश्य')}))$(id).textContent=text
 for(const [id,val] of [['slide',!glacial],['ice',glacial],['tour',tour]])$(id).setAttribute('aria-pressed',val)

 document.documentElement.lang=ne?'ne':'en'
 for(const [id,en,np] of [
 ['notes','Model notes','विधि'],['lang','नेपाली','English'],['loc','Bhote Koshi · Nepal','भोटेकोशी · नेपाल'],['mode','Fictional scenario','काल्पनिक अभ्यास'],['drag','Drag to orbit · Scroll to zoom','घुमाउन तान्नुहोस्'],['home','Reset view','दृश्य फर्काउनुहोस्'],['back','↶ Rewind','फर्काउनुहोस्'],['kicker','LANDSLIDE DAM • NEPAL','पहिरोले बनेको बाँध'],['protect','Protect the valley','सुरक्षा योजना'],['credits',4-spent()+' CREDITS LEFT','बाँकी अंक '+(4-spent())],['replay','↶ Rewind & protect','योजनासहित फेरि हेर्नुहोस्'],['compare','Compare outcomes','नतिजा तुलना'],['hint','Choose up to 4 credits. Compare both plans at the end of the same event.','४ अंकसम्म छान्नुहोस्। एउटै घटनाको अन्तिम नतिजा तुलना गर्नुहोस्।'],['warning','Learning exercise only • No flood forecast or evacuation guidance','शैक्षिक अभ्यास मात्र • बाढी पूर्वानुमान वा उद्धार निर्देशन होइन'],['close','Close','बन्द गर्नुहोस्']])$(id).textContent=tr(en,np)
 if(glacial){
 $('loc').textContent=tr('Alpine model','काल्पनिक हिमाली क्षेत्र')
 $('kicker').textContent=tr('GLACIAL LAKE OUTBURST','हिमताल विस्फोट')
 }
 $('source').textContent=glacial?tr('Synthetic basin · adapted lower valley','काल्पनिक ताल र परिमार्जित उपत्यका'):'DEM · AWS Terrain Tiles / N27E085'
 if(town){
 $('loc').textContent=tr('Downstream town','तल्लो बस्ती')
 $('source').textContent=tr('Illustrative residents and buildings · Not to scale','बस्ती र बासिन्दा काल्पनिक हुन्')
 }
 $('steps').replaceChildren()
 ;(glacial?tr(['Lake','Icefall','Wave','Breach','Impact'],['ताल','बरफ','छाल','विस्फोट','असर']):tr(['Valley','Slide','Lake','Breach','Impact'],['बस्ती','पहिरो','ताल','बाँध फुट्ने','असर'])).forEach((v,i)=>{
 const b=document.createElement('button');b.textContent=v;b.onclick=()=>seek([0,23,54,76,100][i]);$('steps').append(b)
 })
 $('choices').replaceChildren()
 tr(['Community alerts','Backup crossing','East bank shelters'],['सामुदायिक सूचना','वैकल्पिक पुल','पूर्वी किनारमा आश्रय']).forEach((name,i)=>{
 const row=document.createElement('label')
 row.innerHTML='<input type=checkbox>'+name+'<span>'+costs[i]+'</span>'
 const box=row.firstChild;box.checked=projects[i];box.disabled=!projects[i]&&spent()+costs[i]>4
 box.onchange=()=>{projects[i]=box.checked;ui();$('choices').children[i].firstChild.focus()}
 $('choices').append(row)
 })
 update()
}
function seek(v,run=false){if(v!==t)currentClip="";t=v;playing=run;previous=performance.now();update()}
function tick(now){
 if(playing){
 const next=Math.min(100,t+Math.min(350,Math.max(0,now-previous))/(voiced?345:225))
 previous=now
 const waiting=voiced&&!blocked&&!speaker.ended&&(stage(next)!==stage(t)||next===100)
 if(!waiting){t=next;if(t===100)playing=false;update()}
}
 requestAnimationFrame(tick)
}
$('voice').onclick=()=>{
 voiced=!voiced
 if(voiced)seek(t===100?0:t,true)
 else syncAudio()
}
$('play').onclick=()=>seek(t===100?0:t,!playing)
$('replay').onclick=()=>seek(0,true)
$('back').onclick=()=>seek(0)
$('time').oninput=e=>seek(+e.target.value)
$('lang').onclick=()=>{ne=!ne;ui()}
$('plus').onclick=()=>{zoom=Math.min(2.5,zoom*1.2);view()}
$('minus').onclick=()=>{zoom=Math.max(.7,zoom/1.2);view()}
$('home').onclick=()=>{angle=.17;tilt=.77;zoom=1.18;view()}
const canvas=renderer.domElement
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle-=e.movementX*.007;tilt=Math.min(1.53,Math.max(.38,tilt+e.movementY*.006));view()}}
canvas.onwheel=e=>{e.preventDefault();$(e.deltaY>0?'minus':'plus').click()}
const dialog=document.querySelector('dialog')
function show(html){seek(t);$('body').innerHTML=html;dialog.showModal()}
$('close').onclick=()=>dialog.close()
$('notes').onclick=()=>show((glacial?tr('<p>The upper basin and icefall are synthetic. Terrain notes below describe the companion landslide scene. Both share fictional downstream consequences.</p>','<p>माथिल्लो हिमताल काल्पनिक हो। तलको भूभाग विवरण पहिरो दृश्यको हो।</p>'):'')+tr(`<h2>Real terrain, fictional event</h2><p>Elevation comes from the <a href="https://registry.opendata.aws/terrain-tiles/">AWS Terrain Tiles</a> Skadi N27E085 grid near the Bhote Koshi in Nepal. Heights are exaggerated about 1.34×. Trees, homes, bridge and dam are invented. This is a landslide dam breach, a different process from a glacial lake outburst.</p><p>The river follows smoothed low points. The scripted lake surface and downstream water ribbon intersect the terrain. Animation stages have no physical time scale. There is no flow solver, measured discharge or calibrated inundation extent.</p><p>Five groups represent 20 homes each. A group loses access when the modeled water reaches its representative elevation or its west bank crossing closes. A backup crossing removes the crossing penalty. Local shelters remove the east bank access penalty. Alerts increase assumed notification coverage from 40% to 100%. All effects and costs are illustrative. No lives saved are estimated.</p>`,`<h2>वास्तविक भूभाग, काल्पनिक घटना</h2><p>भोटेकोशी क्षेत्रको उचाइ AWS Terrain Tiles बाट लिइएको हो। उचाइ १.३४ गुणा देखाइएको छ। बस्ती, पुल र पहिरो काल्पनिक हुन्। यो हिमताल विस्फोट होइन।</p><p>नदी तल्लो भूभागमा देखाइएको छ। पानीको फैलावट र समय अनुमानित दृश्य मात्र हुन्।</p><p>पाँच समूहमा २० घरका दरले छन्। पानीले तोकिएको उचाइ छुँदा वा पश्चिमी किनारको पुल बन्द हुँदा पहुँच गुम्छ। वैकल्पिक पुलले पुलको अवरोध हटाउँछ। पूर्वी आश्रयले त्यहाँको पहुँच कायम गर्छ। सूचना पहुँच ४० बाट १०० प्रतिशत हुन्छ। यी मान्यता काल्पनिक हुन्।</p>`))
$('compare').onclick=()=>{
 const a=loss(100,[false,false,false]),b=loss(100,projects)
 show('<h2>'+tr('After the same flood','एउटै बाढीपछि')+'</h2><p>'+tr('Households with access at the final stage','अन्त्यमा पहुँच भएका घर')+'</p><div id=bar>'+[a,b].map((v,i)=>(i?tr('Your plan','तपाईंको योजना'):tr('Baseline','सुरुमा'))+' · '+(100-v)+' / 100<div><i style="width:'+(100-v)+'%;background:'+(i?'#9cf2d7':'#f4ae72')+'"></i></div>').join('')+'</div><p>'+tr('Additional households with access','थप पहुँच भएका घर')+' · '+(a-b)+'<br>'+tr('Warning coverage','सूचना पहुँच')+' · 40% → '+(projects[0]?100:40)+'%</p><p>'+tr('Illustrative assumptions only. The flood footprint stays the same.','काल्पनिक मान्यता मात्र। पानीको फैलावट उस्तै रहन्छ।')+'</p>')
}
$('cases').onclick=()=>show('<h2>'+tr('Two floods in Nepal','नेपालका दुई घटना')+'</h2><p><b>'+tr('Jure · 2014','जुरे · २०१४')+'</b><br>'+tr('A landslide blocked the Sun Koshi River. The lake formed after the slope failed.','पहिरोले सुनकोशी थुनिएपछि ताल बन्यो।')+' <a href="https://doi.org/10.1061/(ASCE)GT.1943-5606.0002637" target="_blank">ASCE ↗</a></p><p><b>'+tr('Thame · 2024','थामे · २०२४')+'</b><br>'+tr('A glacial lake outburst flood affected Thame in the Everest region. A pre-existing lake was the source.','सगरमाथा क्षेत्रको थामेमा हिमताल विस्फोटबाट बाढी आयो।')+' <a href="https://doi.org/10.53055/icimod.1101" target="_blank">ICIMOD ↗</a></p><p>'+tr('Both exercises are fictional. The icefall illustrates one possible trigger. The animations do not reconstruct either event.','दुवै दृश्य काल्पनिक अभ्यास हुन्। बरफ खस्नु एउटा सम्भावित कारण हो।')+'</p>')
$('town').onclick=()=>{town=!town;angle=.17;tilt=.77;zoom=1.18;ui()}
$('visit').onclick=()=>$('town').click()
$('slide').onclick=()=>{town=false;glacial=false;seek(0);ui()}
$('ice').onclick=()=>{town=false;glacial=true;seek(0);ui()}
$('tour').onclick=()=>{tour=!tour;ui()}
ui();view();new ResizeObserver(view).observe($('map'));requestAnimationFrame(tick)
