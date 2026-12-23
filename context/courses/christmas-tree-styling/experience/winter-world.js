import * as T from './vendor/three.module.js';

// All characters, branches and scenery are built here in three dimensions.
const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const geometries = {
  sphere:new T.SphereGeometry(1,24,16),
  box:new T.BoxGeometry(1,1,1),
  cone:new T.ConeGeometry(1,1,32),
  cylinder:new T.CylinderGeometry(1,1,1,24)
};
const mat=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
const materials={
  snow:mat('#f2f5ef',.9),ice:mat('#a3d4d7',.23,.3),
  red:mat('#9f1737',.3,.22),gold:mat('#d7a353',.25,.78),
  green:mat('#154f3d',.8),bark:mat('#5a3125',1),
  fur:mat('#e6d9bb',.95),brown:mat('#8c5838',.8),
  skin:mat('#e4aa88',.78),black:mat('#1b1b22',.45),
  blue:mat('#367f9c',.4,.15),white:mat('#fff0dd',.8)
};
function mesh(parent,geometry,material,x,y,z,sx=1,sy=sx,sz=sx){
  const m=new T.Mesh(geometry,material);
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
const ball=(p,m,x,y,z,sx,sy=sx,sz=sx)=>mesh(p,geometries.sphere,m,x,y,z,sx,sy,sz);
const box=(p,m,x,y,z,sx,sy,sz)=>mesh(p,geometries.box,m,x,y,z,sx,sy,sz);
function rod(parent,a,b,r,material,r2=r){
  const d=new T.Vector3().subVectors(b,a), geo=new T.CylinderGeometry(r2,r,d.length(),8);
  const object=new T.Mesh(geo,material);
  object.position.copy(a).add(b).multiplyScalar(.5);
  object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  parent.add(object);object.castShadow=true;return object;
}
const v=(x,y,z)=>new T.Vector3(x,y,z);
function curve(parent,points,r,material){
  const object=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>v(...p))),48,r,8,false),material);
  parent.add(object);object.castShadow=true;return object;
}
function glowTexture(){
  const c=document.createElement('canvas');c.width=c.height=64;
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.12,'rgba(255,255,255,.9)');
  g.addColorStop(.35,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
const haloMap=glowTexture();
function halo(parent,color,x,y,z,size=.5){
  const object=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));
  object.position.set(x,y,z);object.scale.setScalar(size);parent.add(object);return object;
}
function ornament(parent,color,x,y,z,r,gloss=true){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);
  const m=mat(color,gloss ? .12 : .78,gloss ? .64 : .05);
  ball(g,m,0,0,0,r);
  mesh(g,geometries.cylinder,materials.gold,0,r+.025,0,r*.26,.06,r*.26);
  const ring=new T.Mesh(new T.TorusGeometry(r*.2,.011,5,12),materials.gold);ring.position.y=r+.08;g.add(ring);
  rod(g,v(0,r+.07,0),v(0,r+.24,0),.006,materials.gold);
  return g;
}
function present(parent,x,y,z,size,color){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);g.rotation.y=x*3;
  box(g,mat(color,.45,.1),0,size*.5,0,size,size,size*.8);
  box(g,materials.gold,0,size*.5,0,size*.15,size*1.012,size*.815);
  box(g,materials.gold,0,size*.5,0,size*1.012,size*1.02,size*.12);
  for(const s of [-1,1]){
    const loop=new T.Mesh(new T.TorusGeometry(size*.2,size*.035,8,24),materials.gold);
    loop.rotation.y=Math.PI/2;loop.rotation.x=s*.45;loop.position.set(0,size*1.1,s*size*.15);g.add(loop);
  }
  return g;
}
function star(parent,x,y,z,size){
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2+Math.PI/2,r=i%2?.42:1;
    if(!i)shape.moveTo(Math.cos(a)*r,Math.sin(a)*r);else shape.lineTo(Math.cos(a)*r,Math.sin(a)*r);
  }
  shape.closePath();
  const g=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.13,bevelEnabled:true,bevelSize:.05,bevelThickness:.03,bevelSegments:2,steps:1}),mat('#ffd181',.2,.7,{emissive:'#ff9d27',emissiveIntensity:.7}));
  g.position.set(x,y,z);g.scale.setScalar(size);parent.add(g);halo(parent,'#ffc471',x,y,z,size*3);return g;
}
function pine(parent,{height=5,rich=false,snow=false,seed=1}={}){
  const g=new T.Group();parent.add(g);
  mesh(g,geometries.cylinder,materials.bark,0,height*.4,0,.13,height*.8,.13);
  const levels=rich?11:6;
  for(let i=0;i<levels;i++){
    const y=height*(.18+i*.68/(levels-1)),radius=(height-y)*.38;
    const b=mesh(g,geometries.cone,materials.green,0,y,0,radius,height*.36,radius);
    b.rotation.y=i*2.39+seed;
    if(snow)mesh(g,geometries.cone,materials.snow,0,y+.13,0,radius*.92,height*.34,radius*.92);
  }
  return g;
}
function deer(parent,x,z,phase){
  const g=new T.Group();g.position.set(x,0,z);parent.add(g);
  const coat=materials.brown,cream=materials.fur;
  ball(g,coat,0,1.64,0,1,.48,.43);
  ball(g,cream,-.8,1.75,0,.3,.38,.34);
  const neck=ball(g,coat,-.76,2,0,.31,.64,.31);neck.rotation.z=-.42;
  ball(g,coat,-1.03,2.5,0,.36,.33,.28);
  ball(g,cream,-1.38,2.4,0,.36,.19,.23);
  ball(g,materials.black,-1.67,2.43,0,.095);
  for(const s of [-1,1]){
    const ear=ball(g,coat,-.93,2.85,s*.24,.15,.29,.11);ear.rotation.x=s*.7;
    ball(g,materials.black,-1.2,2.57,s*.245,.045);
    curve(g,[[-.91,2.78,s*.12],[-.65,3.2,s*.22],[-.78,3.57,s*.3],[-.59,3.9,s*.35]],.044,cream);
    for(let i=0;i<3;i++)rod(g,v(-.73,3.15+i*.23,s*(.22+i*.045)),v(-1.04-i*.08,3.34+i*.25,s*(.24+i*.1)),.027,cream,.014);
  }
  const legs=[];
  for(const front of [-1,1])for(const side of [-1,1]){
    const pivot=new T.Group();pivot.position.set(front*.62,1.57,side*.27);g.add(pivot);
    const knee=new T.Group();knee.position.set(0,-.64,0);pivot.add(knee);
    rod(pivot,v(0,0,0),v(0,-.64,0),.095,coat,.067);
    rod(knee,v(0,0,0),v(.06,-.6,0),.057,coat,.037);
    box(knee,materials.black,.025,-.67,0,.2,.18,.16);
    legs.push({pivot,knee,phase:phase+(front*side>0?0:Math.PI)});
  }
  ball(g,cream,.99,1.85,0,.23,.16,.17);
  // A harness follows the chest, with reins running back to the sleigh.
  const harness=new T.Mesh(new T.TorusGeometry(.45,.047,8,32),materials.red);
  harness.rotation.y=Math.PI/2;harness.position.x=-.48;harness.position.y=1.65;g.add(harness);
  for(const s of [-1,1])for(let i=0;i<4;i++)ball(g,materials.gold,-.53,1.4+i*.16,s*.42,.047);
  return {g,legs,phase};
}
function person(parent,x,y,z,blue=false){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);
  const coat=blue?materials.blue:materials.red,fur=materials.white;
  mesh(g,geometries.cone,coat,0,.45,0,.38,.95,.32);
  const trim=new T.Mesh(new T.TorusGeometry(.34,.075,10,32),fur);trim.rotation.x=Math.PI/2;trim.position.y=.12;g.add(trim);
  ball(g,materials.skin,0,1.05,0,.23,.27,.23);
  if(!blue){
    ball(g,fur,0,.9,.13,.24,.25,.16);
    ball(g,materials.skin,0,1.04,.24,.075);
    for(const s of [-1,1])ball(g,materials.black,s*.08,1.13,.205,.018);
    mesh(g,geometries.cone,coat,0,1.43,0,.26,.45,.25).rotation.z=-.2;
    ball(g,fur,.08,1.64,0,.085);
  } else {
    for(const s of [-1,1]){
      curve(g,[[s*.21,1.15,0],[s*.27,.9,.09],[s*.28,.63,.1]],.07,materials.gold);
      ball(g,materials.black,s*.08,1.1,.21,.019);
    }
    const crown=mesh(g,geometries.cone,coat,0,1.4,0,.28,.3,.14);crown.rotation.x=.1;
    for(let i=0;i<5;i++)ball(g,fur,-.2+i*.1,1.4+Math.sin(i/4*Math.PI)*.17,.13,.035);
  }
  for(const side of [-1,1]){
    rod(g,v(side*.26,.77,0),v(side*.5,.53,.2),.12,coat,.09);
    ball(g,fur,side*.5,.53,.2,.11);
  }
  return g;
}
function sleigh(parent){
  const g=new T.Group();parent.add(g);
  for(const z of [-.68,.68]){
    curve(g,[[-1.95,.4,z],[-1.8,.12,z],[-1.4,.05,z],[1.35,.05,z],[1.8,.4,z],[1.7,.73,z]],.065,materials.gold);
    for(const x of [-.8,.8])rod(g,v(x,.15,z),v(x,.67,z),.065,materials.gold);
  }
  box(g,materials.red,0,.8,0,2.7,.4,1.5);
  // Curved lacquered sides, not a flat billboard.
  const profile=new T.Shape();
  profile.moveTo(-1.5,0);profile.bezierCurveTo(-1.9,.2,-1.6,1,-1.27,.72);
  profile.lineTo(-.85,.3);profile.lineTo(.75,.3);profile.bezierCurveTo(1,.4,1.25,1.4,1.5,1.1);
  profile.lineTo(1.5,0);profile.closePath();
  for(const s of [-1,1]){
    const wall=new T.Mesh(new T.ExtrudeGeometry(profile,{depth:.08,bevelEnabled:true,bevelSize:.06,bevelThickness:.05,bevelSegments:3,steps:1}),materials.red);
    wall.position.set(0,.82,s*.73);g.add(wall);
    curve(g,[[-1.65,1.37,s*.78],[-1.42,1.6,s*.78],[-.88,1.14,s*.78],[.72,1.14,s*.78],[1.3,1.92,s*.78],[1.5,1.9,s*.78]],.044,materials.gold);
    const spiral=new T.Mesh(new T.TorusGeometry(.18,.025,8,28),materials.gold);
    spiral.position.set(.9,1.2,s*.82);g.add(spiral);
  }
  box(g,materials.red,.4,1.18,0,.9,.45,1.2);
  person(g,-.45,1,0,false).rotation.y=-.7;
  person(g,.48,1.1,.1,true).rotation.y=-.5;
  present(g,1.15,1,-.17,.7,'#315a56');
  return g;
}
function setup(container,hero){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=hero?1.45:1.55;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label',hero?'Трёхмерная зимняя сцена с санями, оленями, Дедом Морозом и Снегурочкой':'Трёхмерная ёлка. Поворачивай перетаскиванием, украшай кнопками конструктора.');
  canvas.setAttribute('role','img');container.prepend(canvas);
  const scene=new T.Scene();scene.fog=new T.FogExp2(hero?'#081522':'#081e1c',.026);
  const camera=new T.PerspectiveCamera(hero?40:38,1,.1,120);
  scene.add(new T.HemisphereLight('#a2c9ef','#29473b',2.2));
  const key=new T.DirectionalLight('#ffdfaa',4);key.position.set(-5,10,8);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-13;key.shadow.camera.right=13;key.shadow.camera.top=13;key.shadow.camera.bottom=-13;key.shadow.bias=-.0003;scene.add(key);
  const blue=new T.DirectionalLight('#629ef8',3);blue.position.set(5,7,-6);scene.add(blue);
  const warm=new T.PointLight('#ffae52',30,20,2);warm.position.set(-2,3,4);scene.add(warm);
  const floor=mesh(scene,new T.CircleGeometry(hero?14:4,96),materials.snow,0,-.03,0);
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
  const root=new T.Group();scene.add(root);
  function resize(){
    const w=container.clientWidth,h=container.clientHeight;
    if(!w||!h)return;
    renderer.setSize(w,h,false);camera.aspect=w/h;
    if(hero){camera.position.set(w/h<.9?12:11,w/h<.9?9:7.8,w/h<.9?22:18);camera.lookAt(0,2,0);}
    else {camera.position.set(8,5.2,11);camera.lookAt(0,2.9,0);}
    camera.updateProjectionMatrix();renderer.render(scene,camera);
  }
  const observer=new ResizeObserver(resize);observer.observe(container);resize();
  let active=true;
  const visibility=new IntersectionObserver(([entry])=>active=entry.isIntersecting,{rootMargin:'100px'});
  visibility.observe(container);
  container.classList.add('webgl-ready');
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();container.classList.remove('webgl-ready');active=false;
    if(!hero)$('#studio').classList.remove('has-3d');
    const note=container.querySelector('.world-status');if(note)note.textContent='Графика приостановлена. Перезагрузи страницу или используй обычный конструктор.';
  });
  return {renderer,scene,camera,root,canvas,render:()=>{if(active&&!document.hidden)renderer.render(scene,camera);},isActive:()=>active,dispose:()=>{renderer.dispose();observer.disconnect();visibility.disconnect();}};
}
function heroWorld(host){
  const world=setup(host,true),{root,scene}=world;
  const forest=new T.Group();root.add(forest);
  for(let i=0;i<22;i++){
    const angle=i/22*Math.PI*1.55+.25,radius=7+(i%3)*1.6;
    const t=pine(forest,{height:3+i%5,snow:true,seed:i});
    t.position.set(Math.cos(angle)*radius,0,-3-Math.abs(Math.sin(angle)*radius));
  }
  const decorated=pine(root,{height:7,rich:true});decorated.position.set(3.9,0,-3);
  star(decorated,0,7.34,0,.48);
  for(let i=0;i<64;i++){
    const y=1+i*.082,angle=i*2.399,r=(7-y)*.33+.04;
    ornament(decorated,i%4?'#bf2541':'#e5bf7c',Math.sin(angle)*r,y,Math.cos(angle)*r,.145+(i%3)*.04,i%2===0);
    halo(decorated,'#ffd392',Math.sin(angle+.25)*r,y+.12,Math.cos(angle+.25)*r,.3);
  }
  const s=sleigh(root);s.position.set(1.8,.15,1.35);s.rotation.y=.12;
  const deerTeam=[deer(root,-2.35,.05,0),deer(root,-2.15,2.3,Math.PI*.6)];
  for(const z of [.05,2.3])curve(root,[[-2,1.9,z],[-.7,1.4,z*.7],[.3,1.6,1.4]],.025,materials.gold);
  for(let i=0;i<5;i++)present(root,3+(i%3)*.75,0,2+(i%2)*.7,.55+i%3*.15,['#8d1737','#d6ae5b','#386661'][i%3]);
  const moon=ball(scene,new T.MeshBasicMaterial({color:'#d9e8e4'}),-5,8.8,-16,1.2);
  halo(scene,'#6bafcb',-5,10,-16,8);
  const coords=new Float32Array(1500*3);
  for(let i=0;i<1500;i++){coords[i*3]=(Math.random()-.5)*38;coords[i*3+1]=Math.random()*18;coords[i*3+2]=(Math.random()-.5)*26;}
  const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(coords,3));
  const snow=new T.Points(snowGeo,new T.PointsMaterial({color:'#c7e4f2',size:.07,map:haloMap,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));scene.add(snow);
  let pointer=0;
  host.addEventListener('pointermove',e=>pointer=(e.clientX/innerWidth-.5)*.1);
  return (time,moving)=>{
    if(moving&&world.isActive()){
      root.rotation.y+=(pointer-root.rotation.y)*.025;
      deerTeam.forEach(({g,legs,phase})=>{
        g.position.y=Math.sin(time*1.7+phase)*.035;
        for(const {pivot,knee,phase:p} of legs){
          pivot.rotation.z=Math.sin(time*1.7+p)*.07;
          knee.rotation.z=Math.max(0,Math.sin(time*1.7+p))*.08;
        }
      });
      const positions=snowGeo.attributes.position;
      for(let i=0;i<1500;i++){
        positions.array[i*3+1]-=.012+(i%7)*.001;
        if(positions.array[i*3+1]<0)positions.array[i*3+1]=18;
      }
      positions.needsUpdate=true;
    }
    world.render();
  };
}
function studioWorld(host){
  const world=setup(host,false),{root,canvas}=world;
  const tree=new T.Group();root.add(tree);
  const needleMaterial=mat('#205a41',.9);
  // Shared instanced needles keep the full tree inexpensive to draw.
  const needleGeometry=new T.ConeGeometry(.035,.38,4);
  const needles=new T.InstancedMesh(needleGeometry,needleMaterial,2800);
  const dummy=new T.Object3D();
  for(let i=0;i<2800;i++){
    const y=.65+(i%100)/100*5,angle=i*2.399963;
    const max=(5.9-y)*.36,r=max*(.58+(Math.sin(i*31.7)+1)*.21);
    dummy.position.set(Math.sin(angle)*r,y,Math.cos(angle)*r);
    dummy.rotation.set(Math.cos(angle)*.9,angle,Math.sin(angle)*.9);
    dummy.updateMatrix();needles.setMatrixAt(i,dummy.matrix);
  }
  needles.castShadow=true;tree.add(needles);
  for(let i=0;i<12;i++){
    const y=.8+i*.38,r=(5.9-y)*.37;
    mesh(tree,geometries.cone,materials.green,0,y,0,r,1.25,r);
  }
  mesh(tree,geometries.cylinder,materials.bark,0,.5,0,.14,1,.14);
  const pedestal=mesh(root,geometries.cylinder,materials.gold,0,.03,0,.65,.16,.65);
  const decoration=new T.Group();tree.add(decoration);
  const gift=preset=>present(root,-1.6,0,1.3,.65,preset);gift('#b82a45');present(root,1.3,0,.8,.5,'#c8a05a');
  let state,angle=0,drag=null,spin=false;
  function clear(){
    for(const object of [...decoration.children]){
      decoration.remove(object);
      object.traverse(o=>{
        if(o.geometry&&!Object.values(geometries).includes(o.geometry))o.geometry.dispose();
        if(o.material&&!Object.values(materials).includes(o.material))o.material.dispose();
      });
    }
  }
  function apply(next){
    state=next;clear();
    const spread=next.species==='pine' ? 1.12 : next.species==='fir' ? .94 : 1;
    tree.scale.x=tree.scale.z=spread;
    for(const {index,color,r,shiny} of next.balls){
      const row=Math.floor(index/6),col=index%6;
      const y=5.1-row*.43;
      const azimuth=(col/6*Math.PI*2)+row*.42;
      const radius=(5.9-y)*.37+.08;
      const item=ornament(decoration,color,Math.sin(azimuth)*radius,y,Math.cos(azimuth)*radius,r/50,shiny);
      item.userData.index=index;
      item.traverse(o=>o.userData.index=index);
    }
    if(next.lights)for(let i=0;i<105;i++){
      const y=.85+i*.044,azimuth=i*.4,r=(5.9-y)*.37+.07;
      halo(decoration,'#ffc87a',Math.sin(azimuth)*r,y,Math.cos(azimuth)*r,.21);
      ball(decoration,new T.MeshBasicMaterial({color:'#ffe5ac'}),Math.sin(azimuth)*r,y,Math.cos(azimuth)*r,.028);
    }
    if(next.star)star(decoration,0,5.8,0,.38);
  }
  const raycaster=new T.Raycaster(),mouse=new T.Vector2();
  canvas.style.touchAction='pan-y';
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,last:e.clientX,moved:false};});
  canvas.addEventListener('pointermove',e=>{
    if(!drag)return;
    if(Math.abs(e.clientX-drag.x)>7){drag.moved=true;canvas.setPointerCapture(e.pointerId);}
    if(drag.moved){angle+=(e.clientX-drag.last)*.009;drag.last=e.clientX;root.rotation.y=angle;}
  });
  function up(e){
    if(!drag)return;
    if(!drag.moved&&state){
      const rect=canvas.getBoundingClientRect();
      mouse.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);
      raycaster.setFromCamera(mouse,world.camera);
      const hit=raycaster.intersectObjects(decoration.children,true).find(h=>h.object.userData.index!==undefined);
      if(hit)window.dispatchEvent(new CustomEvent('holiday:remove',{detail:hit.object.userData.index}));
      else {
        const location=raycaster.intersectObjects([needles],false)[0];
        if(location){
          const local=tree.worldToLocal(location.point.clone());
          const row=T.MathUtils.clamp(Math.round((5.1-local.y)/.43),0,9);
          const az=Math.atan2(local.x,local.z)-row*.42;
          const col=((Math.round(az/(Math.PI*2)*6)%6)+6)%6;
          window.dispatchEvent(new CustomEvent('holiday:hang',{detail:row*6+col}));
        }
      }
    }
    if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
    drag=null;
  }
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',()=>drag=null);
  window.addEventListener('holiday:update',e=>apply(e.detail));
  window.dispatchEvent(new Event('holiday:ready'));
  $('#rotate-tree').onclick=()=>{angle+=Math.PI/6;root.rotation.y=angle;};
  $('#auto-tree').onclick=()=>{spin=!spin;$('#auto-tree').setAttribute('aria-pressed',String(spin));};
  return (time,moving)=>{if(spin&&moving&&!drag){angle+=.003;root.rotation.y=angle;}world.render();};
}
let heroRender,studioRender;
try{heroRender=heroWorld($('#hero-world'));}catch(e){$('#hero-world').classList.add('webgl-failed');console.warn('Hero graphics unavailable',e);}
try{studioRender=studioWorld($('#tree-world'));$('#studio').classList.add('has-3d');}
catch(e){$('#tree-world').classList.add('webgl-failed');console.warn('Tree graphics unavailable',e);}
let frame=0,disposed=false,last=0;
function animate(stamp){
  if(disposed)return;
  frame=requestAnimationFrame(animate);
  if(document.hidden||stamp-last<33)return;
  last=stamp;
  const moving=!reduced.matches&&!document.body.classList.contains('still');
  heroRender?.(stamp/1000,moving);studioRender?.(stamp/1000,moving);
}
frame=requestAnimationFrame(animate);
addEventListener('pagehide',()=>{disposed=true;cancelAnimationFrame(frame);});
addEventListener('pageshow',e=>{if(e.persisted){disposed=false;frame=requestAnimationFrame(animate);}});

