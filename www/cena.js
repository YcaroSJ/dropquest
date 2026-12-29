{ // ilha 3D: o cooler desce de paraquedas conforme a vaquinha enche
const cv=document.getElementById('cv');let R;
try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){cv.style.display='none'}
if(R){
 const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,60),world=new T.Group();sc.add(world);
 R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=T.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
 sc.add(new T.HemisphereLight(0xffffff,0x7fb6d8,.75));const sun=new T.DirectionalLight(0xfff0d0,.85);sun.position.set(4,8,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sc.add(sun);
 const mat=c=>new T.MeshStandardMaterial({color:new T.Color(c).convertSRGBToLinear(),flatShading:true,roughness:.85}),add=(g,c,x,y,z,p=world)=>{const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m};
 add(new T.CylinderGeometry(3.7,3.7,.1,40),0x2b93cf,0,-.5,0);
 add(new T.CylinderGeometry(2.5,2.75,.35,11),0xffdf9a,0,-.32,0);add(new T.CylinderGeometry(2.1,2.3,.35,10),0x58b368,0,-.08,0);
 [[-1.5,-.5,1],[-1.1,-1.2,1.25],[-.4,-1.55,.9],[1.65,-.6,.85],[-1.75,.3,.75]].forEach(([x,z,s])=>{add(new T.CylinderGeometry(.07,.09,.4,6),0x8a5a3c,x,.28,z);add(new T.ConeGeometry(.42*s,.7*s,7),0x2f8a57,x,.42+.35*s,z);add(new T.ConeGeometry(.3*s,.55*s,7),0x3fa468,x,.42+.75*s,z)});
 add(new T.BoxGeometry(1,.62,.8),0xffffff,.75,.4,-.95);const roof=add(new T.ConeGeometry(.88,.55,4),0xff5233,.75,.98,-.95);roof.rotation.y=Math.PI/4;add(new T.BoxGeometry(.24,.4,.05),0x1c1850,.75,.29,-.54);
 add(new T.BoxGeometry(.4,.08,1.5),0xa9744f,-1.2,-.1,2.3).rotation.y=-.45;
 const car=new T.Group();car.position.set(1.45,.17,.5);car.rotation.y=.7;world.add(car);add(new T.BoxGeometry(.75,.22,.38),0xffc928,0,.14,0,car);add(new T.BoxGeometry(.4,.2,.34),0x1c1850,-.04,.34,0,car);
 [[-.24,.2],[.24,.2],[-.24,-.2],[.24,-.2]].forEach(([x,z])=>{const w=add(new T.CylinderGeometry(.09,.09,.07,10),0x222233,x,.04,z,car);w.rotation.x=Math.PI/2});
 const drop=new T.Group(),chute=new T.Group();world.add(drop);drop.add(chute);
 add(new T.BoxGeometry(.72,.42,.48),0xff5233,0,.21,0,drop);add(new T.BoxGeometry(.78,.12,.54),0xffffff,0,.47,0,drop);
 for(let i=0;i<10;i++){const m=add(new T.SphereGeometry(.95,3,5,i*Math.PI/5,Math.PI/5,0,Math.PI/2.1),i%2?0xffffff:0xff5233,0,1.25,0,chute);m.material.side=T.DoubleSide;m.scale.y=.75;
  const a=i*Math.PI/5;chute.add(new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(Math.cos(a)*.94,1.29,Math.sin(a)*.94),new T.Vector3(Math.cos(a)*.3,.53,Math.sin(a)*.2)]),new T.LineBasicMaterial({color:0x1c1850})))}
 let pos=calm?0:-.6,rot=-.35,drag=null,queued=false;
 const hero=document.getElementById('hero');
 const frame=t=>{queued=false;const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h||document.hidden)return;
  R.setSize(w,h,false);cam.aspect=w/h;const tall=hero.className==='tall';cam.position.set(0,4.4,tall?14.5:12.5);cam.lookAt(0,tall?1.5:2,0);cam.updateProjectionMatrix();
  const go=getTarget();pos=calm?go:pos+(go-pos)*.035;const land=Math.max(0,(pos-.93)/.07);
  drop.position.set(0,.1+(1-pos)*1.55,.75);chute.scale.setScalar(Math.max(.001,1-Math.min(1,land)));
  if(!calm){drop.rotation.z=Math.sin(t/900)*.09*(1-Math.min(1,land));if(drag===null)rot+=.0016}
  world.rotation.y=rot;R.render(sc,cam);if(!calm)ask()};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(frame)}};
 cv.addEventListener('pointerdown',e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(drag!==null){rot+=(e.clientX-drag)*.01;drag=e.clientX;ask()}});
 for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
 document.addEventListener('visibilitychange',ask);addEventListener('resize',ask);setScene(ask);
}}
