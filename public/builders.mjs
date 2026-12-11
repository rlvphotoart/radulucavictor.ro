// Real rigged 3D crew. Microsoft Rocketbox construction avatar (MIT).
// One transparent renderer, no separate animation loop; the presentation owns time.
import * as THREE from 'three';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';

const actors=[];
let renderer=null,scene=null,camera=null,asset=null,ready=null,clock=0,width=0,height=0,failed=false,lastVisible=false;
let qualityPixelRatio=1.5,frameStamp=0,frameIntervals=[],slowWindows=0;
const vector=new THREE.Vector3();
const currentDirection=new THREE.Vector3();
const desiredDirection=new THREE.Vector3();
const worldQuaternion=new THREE.Quaternion();
const parentQuaternion=new THREE.Quaternion();
const modelQuaternion=new THREE.Quaternion();
const deltaQuaternion=new THREE.Quaternion();
const shadowTexture=(()=>{
  const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;
  const context=canvas.getContext('2d');
  if(context){const gradient=context.createRadialGradient(32,32,1,32,32,31);gradient.addColorStop(0,'rgba(0,0,0,.3)');gradient.addColorStop(.5,'rgba(0,0,0,.12)');gradient.addColorStop(1,'rgba(0,0,0,0)');context.fillStyle=gradient;context.fillRect(0,0,64,64);}
  return new THREE.CanvasTexture(canvas);
})();
const ramp=new THREE.DataTexture(new Uint8Array([90,90,90,255,165,165,165,255,220,220,220,255,255,255,255,255]),4,1,THREE.RGBAFormat);
ramp.magFilter=THREE.NearestFilter;ramp.minFilter=THREE.NearestFilter;ramp.needsUpdate=true;

function addStyles(){
  if(document.getElementById('rlv-builder-styles'))return;
  const style=document.createElement('style');style.id='rlv-builder-styles';
  style.textContent=`.crew-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none!important;z-index:2}.builder-actor{position:absolute;left:0;top:0;width:1px;height:1px;pointer-events:none;opacity:0}.worker-layer[data-crew-state=unavailable] .crew-canvas{display:none}`;
  document.head.append(style);
}
function resizeRenderer(){
  if(!renderer)return;
  const w=innerWidth,h=innerHeight;
  if(w===width&&h===height)return;
  width=w;height=h;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,qualityPixelRatio));renderer.setSize(w,h,false);
  document.documentElement.dataset.crewPixelRatio=String(renderer.getPixelRatio());
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.updateProjectionMatrix();
  for(const actor of actors)sizeActor(actor);
}
function sizeActor(actor){
  if(!actor.model)return;
  const pixels=innerWidth<=700?76:104;
  actor.scale=pixels/actor.modelHeight;actor.element.dataset.modelScale=String(actor.scale);actor.element.dataset.targetPixels=String(pixels);
  actor.model.scale.setScalar(actor.scale);
  actor.shadow.scale.set(pixels*.5,pixels*.11,1);
  actor.shadow.position.y=2;
}
function makeTool(){
  const group=new THREE.Group();
  const handle=new THREE.Mesh(new THREE.CylinderGeometry(.018,.023,.3,8),new THREE.MeshToonMaterial({color:0xa0713e,gradientMap:ramp}));handle.position.y=.12;
  const head=new THREE.Mesh(new THREE.BoxGeometry(.15,.065,.07),new THREE.MeshToonMaterial({color:0xc6d3d3,gradientMap:ramp}));head.position.y=.28;
  const face=new THREE.Mesh(new THREE.BoxGeometry(.025,.075,.08),new THREE.MeshToonMaterial({color:0x5e7278,gradientMap:ramp}));face.position.set(.08,.28,0);
  group.add(handle,head,face);group.visible=false;return group;
}
function attachModel(actor){
  if(!asset||actor.model)return;
  const model=cloneSkeleton(asset);
  const bones={};
  model.traverse(object=>{
    if(object.isBone){bones[object.name.replaceAll('_',' ')]=object;object.userData.restQuaternion=object.quaternion.clone();object.userData.restScale=object.scale.clone();}
    if(object.isMesh){
      const convert=material=>new THREE.MeshToonMaterial({
        name:material.name,map:material.map,color:material.color?.clone()||new THREE.Color(0xffffff),gradientMap:ramp,
        alphaMap:material.alphaMap,alphaTest:material.alphaTest||0,transparent:material.transparent,opacity:material.opacity,
        side:material.side,depthWrite:material.depthWrite,
      });
      object.material=Array.isArray(object.material)?object.material.map(convert):convert(object.material);
      object.frustumCulled=false;
    }
  });
  model.updateMatrixWorld(true);model.traverse(object=>{if(object.isSkinnedMesh){object.skeleton.update();object.computeBoundingBox();}});
  const box=new THREE.Box3().setFromObject(model);const dimensions=box.getSize(new THREE.Vector3());
  actor.modelHeight=dimensions.y||1.85;actor.element.dataset.modelHeight=String(actor.modelHeight);actor.element.dataset.boneCount=String(Object.keys(bones).length);actor.offset=new THREE.Vector3(-(box.min.x+box.max.x)/2,-box.min.y,-(box.min.z+box.max.z)/2);
  const content=new THREE.Group();content.add(model);actor.pivot.add(content);actor.model=content;actor.skeletonRoot=model;actor.bones=bones;
  model.position.copy(actor.offset);
  actor.tool=makeTool();actor.sponge=new THREE.Mesh(new THREE.BoxGeometry(.15,.08,.07),new THREE.MeshToonMaterial({color:0xe5cc88,gradientMap:ramp}));actor.sponge.visible=false;
  model.add(actor.tool,actor.sponge);
  // Slightly fuller head/helmet silhouette reads as an illustrated miniature.
  const head=bones['Bip01 Head'];if(head)head.scale.multiplyScalar(1.09);
  sizeActor(actor);
}
export function initializeBuilders(){
  if(ready)return ready;
  addStyles();
  const layer=document.querySelector('.worker-layer');
  try{
    scene=new THREE.Scene();camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,3000);camera.position.set(0,0,1200);camera.lookAt(0,0,0);
    renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
    renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
    renderer.domElement.className='crew-canvas';renderer.domElement.setAttribute('aria-hidden','true');layer?.prepend(renderer.domElement);
    renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();failed=true;if(layer)layer.dataset.crewState='unavailable';});
    scene.add(new THREE.HemisphereLight(0xfff4de,0x32464e,2.7));
    const key=new THREE.DirectionalLight(0xffffff,3.1);key.position.set(-250,450,700);scene.add(key);
    const fill=new THREE.DirectionalLight(0xb9dcea,1.2);fill.position.set(350,100,400);scene.add(fill);
    const rim=new THREE.DirectionalLight(0xffdca1,1.1);rim.position.set(20,280,-200);scene.add(rim);
    for(const actor of actors)scene.add(actor.pivot);
    resizeRenderer();
  }catch(error){console.warn('3D crew initialization:',error);failed=true;if(layer){layer.dataset.crewState='unavailable';layer.dataset.crewError=error.message;}ready=Promise.resolve(false);return ready;}
  const loading=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL('assets/worker.glb',document.baseURI).href).then(gltf=>{
    asset=gltf.scene;for(const actor of actors)attachModel(actor);if(layer)layer.dataset.crewState='ready';renderBuilders(0);return true;
  }).catch(error=>{console.warn('3D crew asset:',error);failed=true;if(layer){layer.dataset.crewState='unavailable';layer.dataset.crewError=error.message;}return false;});
  // Content never waits indefinitely for the optional visual crew.
  ready=Promise.race([loading,new Promise(resolve=>setTimeout(()=>resolve(false),9000))]);return ready;
}
export function makeBuilder(color='#b4d0ae',index=actors.length){
  addStyles();
  const element=document.createElement('div');element.className='builder-actor';element.dataset.pose='idle';element.setAttribute('aria-hidden','true');
  const pivot=new THREE.Group();pivot.visible=false;
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false,opacity:.65}));shadow.position.z=-4;pivot.add(shadow);
  const actor={element,pivot,shadow,index,color,pose:'idle',x:innerWidth/2,y:innerHeight-10,facing:1,angle:.5,model:null,bones:{},scale:1};
  actors.push(actor);scene?.add(pivot);if(asset)attachModel(actor);
  return{
    element,
    setPose(mode){actor.pose=['walk','carry','align','fasten','build','erase','idle'].includes(mode)?mode:'idle';element.dataset.pose=actor.pose;},
    move(x,y,facing){
      if(!Number.isFinite(x)||!Number.isFinite(y))return;
      if(facing!==undefined)actor.facing=facing==='left'||typeof facing==='number'&&facing<0?-1:1;
      else if(Math.abs(x-actor.x)>.4)actor.facing=x<actor.x?-1:1;
      actor.x=x;actor.y=y;element.style.transform=`translate3d(${x}px,${y}px,0)`;
    },
  };
}
// Aim each limb in model space. This handles the imported Biped's nonstandard local axes.
function aim(actor,name,x,y,z){
  const bone=actor.bones[name];if(!bone)return;
  bone.updateWorldMatrix(true,false);bone.getWorldQuaternion(worldQuaternion);
  currentDirection.set(1,0,0).applyQuaternion(worldQuaternion).normalize();
  actor.skeletonRoot.getWorldQuaternion(modelQuaternion);
  desiredDirection.set(x,y,z).normalize().applyQuaternion(modelQuaternion);
  deltaQuaternion.setFromUnitVectors(currentDirection,desiredDirection);
  worldQuaternion.premultiply(deltaQuaternion);
  bone.parent.getWorldQuaternion(parentQuaternion).invert();bone.quaternion.copy(parentQuaternion.multiply(worldQuaternion));bone.updateWorldMatrix(false,false);
}
function poseActor(actor,time){
  const {bones,pose}=actor;
  const cycle=time*6.8+actor.index*.7,swing=Math.sin(cycle);
  for(const bone of Object.values(bones)){bone.quaternion.copy(bone.userData.restQuaternion);bone.scale.copy(bone.userData.restScale);}
  if(bones['Bip01 Head'])bones['Bip01 Head'].scale.multiplyScalar(1.09);
  const moving=pose==='walk'||pose==='carry';
  const stride=moving?swing*.35:0;
  aim(actor,'Bip01 L Thigh',.035,-1,stride);aim(actor,'Bip01 R Thigh',-.035,-1,-stride);
  aim(actor,'Bip01 L Calf',0,-1,-Math.max(0,-swing)*(moving?.3:0));aim(actor,'Bip01 R Calf',0,-1,-Math.max(0,swing)*(moving?.3:0));
  if(pose==='carry'||pose==='align'){
    aim(actor,'Bip01 L UpperArm',.15,-.9,.4);aim(actor,'Bip01 R UpperArm',-.15,-.9,.4);
    const adjustment=pose==='align'?Math.sin(time*7)*.06:0;
    aim(actor,'Bip01 L Forearm',.05,.1+adjustment,1);aim(actor,'Bip01 R Forearm',-.05,.1-adjustment,1);
  }else{
    aim(actor,'Bip01 L UpperArm',.04,-1,moving?-stride*.6:.03);aim(actor,'Bip01 L Forearm',0,-1,.16);
    if(pose==='build'||pose==='fasten'){
      const hammer=Math.sin(time*13);
      aim(actor,'Bip01 R UpperArm',-.08,-.28+hammer*.12,.8);aim(actor,'Bip01 R Forearm',-.1,.55+hammer*.45,.9);
    }else if(pose==='erase'){
      aim(actor,'Bip01 R UpperArm',Math.sin(time*10)*.15,-.3,.85);aim(actor,'Bip01 R Forearm',.15,.35+Math.sin(time*10)*.15,1);
    }else{aim(actor,'Bip01 R UpperArm',-.04,-1,moving?stride*.6:.03);aim(actor,'Bip01 R Forearm',0,-1,.16);}
  }
  const head=bones['Bip01 Head'];if(head&&(pose==='build'||pose==='fasten'||pose==='align'))head.rotateX(-.08);
  actor.skeletonRoot.updateMatrixWorld(true);
  const hand=bones['Bip01 R Hand'];
  if(hand){hand.getWorldPosition(vector);actor.skeletonRoot.worldToLocal(vector);actor.tool.position.copy(vector);actor.sponge.position.copy(vector);actor.tool.rotation.set(-.25+Math.sin(time*13)*.35,0,.15);actor.sponge.rotation.set(0,0,Math.sin(time*10)*.12);}
  actor.tool.visible=pose==='build'||pose==='fasten';actor.sponge.visible=pose==='erase';
  actor.skeletonRoot.position.copy(actor.offset);actor.skeletonRoot.position.y+=(moving?Math.abs(Math.sin(cycle))*0.018:Math.sin(time*2+actor.index)*.003);
}
export function renderBuilders(dtMs=0){
  if(!renderer||failed||!scene)return;
  resizeRenderer();
  const root=document.documentElement;
  const frozen=root.dataset.tourPaused==='true'||root.dataset.pageHidden==='true'||root.dataset.reduced==='true';
  if(!frozen)clock+=Math.min(60,Math.max(0,dtMs))/1000;
  let visible=false;
  const hideAll=root.dataset.reduced==='true'||document.querySelector('.worker-layer')?.hidden;
  for(const actor of actors){
    actor.pivot.visible=!hideAll&&!actor.element.hidden&&!!actor.model;
    if(!actor.pivot.visible)continue;
    visible=true;
    actor.pivot.position.set(actor.x-innerWidth/2,innerHeight/2-actor.y,0);
    const desired=actor.facing>0?.56:-.56;actor.angle+=(desired-actor.angle)*.22;
    actor.model.rotation.y=actor.angle;
    poseActor(actor,clock);
  }
  if(!visible){
    if(lastVisible){renderer.clear();renderer.domElement.style.visibility='hidden';}
    lastVisible=false;frameStamp=0;frameIntervals=[];return;
  }
  // Reduce only the optional 3D layer's resolution after measured sustained slow frames.
  // The six/four workers and semantic page content remain unchanged.
  const stamp=performance.now();
  if(!frozen&&frameStamp){
    const interval=stamp-frameStamp;
    if(interval<120)frameIntervals.push(interval);
    if(frameIntervals.length>=60){
      const average=frameIntervals.reduce((sum,n)=>sum+n,0)/frameIntervals.length;
      slowWindows=average>25?slowWindows+1:0;frameIntervals=[];
      if(slowWindows>=2&&qualityPixelRatio>1){qualityPixelRatio=1;width=0;resizeRenderer();root.dataset.crewQuality='efficient';}
    }
  }
  frameStamp=frozen?0:stamp;
  renderer.domElement.style.visibility='visible';lastVisible=true;renderer.render(scene,camera);
}
export function disposeBuilders(){
  renderer?.dispose();renderer?.domElement.remove();
  for(const actor of actors){actor.skeletonRoot?.traverse(object=>{if(object.isMesh){object.geometry.dispose();for(const material of Array.isArray(object.material)?object.material:[object.material])material.dispose();}});actor.tool?.traverse(object=>{if(object.isMesh){object.geometry.dispose();object.material.dispose();}});}
  shadowTexture.dispose();ramp.dispose();renderer=null;asset=null;
}
