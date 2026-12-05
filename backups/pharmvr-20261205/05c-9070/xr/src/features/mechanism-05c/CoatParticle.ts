import * as T from 'three';
import {add,clamp,lerp,steel,TAU,tools3D,wrap,type StudioTools} from '../particle-b02/ParticleStudioGeometry';
import {coatParticleLessons} from './coatParticleLessons';
import type {Motion} from './types';

type Method=keyof typeof coatParticleLessons;
type Point=[number,number,number];
type Example='normal'|'deviation';
const colour={
  core:'#e7c790', seal:'#deb883', body:'#e8cfa6', smooth:'#f0dec6', sugar:'#ad6781',
  film:'#568e80', liquid:'#288fac', gas:'#78b7b9', vapour:'#a9d8df', dry:'#d69c50', deviation:'#b37642',
};
const stagesOf=(method:Method)=>coatParticleLessons[method].stages.map(s=>s.id).filter(id=>id!=='overview'&&id!=='result');
function group(parent:T.Object3D,name:string){
  const g=new T.Group();g.name=name;parent.add(g);return g;
}
function tabletMaterial(color:string){return steel(color,.07,.55);}
function visualBatch(parent:T.Object3D,name:string,count:number,material:T.MeshStandardMaterial,geometry:T.BufferGeometry){
  const mesh=new T.InstancedMesh(geometry,material,count),pose=new T.Object3D();
  mesh.name=name;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(mesh);
  const color=new T.Color();
  return {
    mesh,
    put(i:number,x:number,y:number,z:number,rx:number,ry:number,rz:number,turn=0,tilt=0,tint?:string){
      pose.position.set(x,y,z);pose.rotation.set(tilt,turn,Math.sin(turn)*.30);
      pose.scale.set(rx,ry,rz);pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
      if(tint!==undefined)mesh.setColorAt(i,color.set(tint));
    },
    finish(n=count){mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;},
  };
}
function onPath(points:Point[],phase:number):Point{
  const scaled=clamp(phase)*(points.length-1),i=Math.min(points.length-2,Math.floor(scaled)),u=scaled-i,a=points[i],b=points[i+1];
  return [lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];
}
function conveyor(tool:StudioTools,name:string,path:Point[],tint:string,r:number,count:number){
  const pins=visualBatch(tool.root,name,count,steel(tint,.05,.45),new T.SphereGeometry(1,8,6));
  return (active:boolean,t:number)=>{
    if(active)for(let i=0;i<count;i++){
      const [x,y,z]=onPath(path,wrap(t+i/count));pins.put(i,x,y,z,r,r*1.12,r);
    }
    pins.finish(active?count:0);
  };
}
function arrow(tool:StudioTools,from:Point,to:Point,mat:T.Material){
  const {root,rod}=tool;const a=new T.Vector3(...from),b=new T.Vector3(...to),dir=b.clone().sub(a).normalize();
  const neck=b.clone().addScaledVector(dir,-.038);
  rod(root,mat,from,neck.toArray() as Point,.008);
  const head=add(root,new T.ConeGeometry(.022,.055,10),mat);
  head.position.copy(b).addScaledVector(dir,-.022);head.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
  return head;
}
const clearMaterial=()=>new T.MeshStandardMaterial({color:'#c3d5d2',transparent:true,opacity:.56,roughness:.38,metalness:.15,side:T.DoubleSide,depthWrite:false});
function lidPanel(tool:StudioTools,r:number,depth:number,x:number,y:number){
  const panel=add(tool.root,new T.CircleGeometry(r,48),clearMaterial(),x,y,depth);panel.name='TeachingCutaway.Cover';return panel;
}
function phaseFor(method:Method,stages:string[],stage:string,phase:number){
  if(stage!=='overview')return {id:stage,t:phase};
  const place=clamp(phase)*(stages.length-.000001);
  return {id:stages[Math.floor(place)],t:place%1};
}
// Compare isolated specimens at the end while keeping the small pair beside individual coating stages.
function arrangeResult(tool:StudioTools,name:string){
  const comparison=tool.root.getObjectByName(name)!;
  const machine=group(tool.root,'Process apparatus');
  for(const child of [...tool.root.children])if(child!==comparison&&child!==machine)machine.add(child);
  return (result:boolean)=>{
    machine.visible=!result;
    comparison.scale.setScalar(result?1.42:1);
    comparison.position.y=result?1.08:0;
  };
}

type Finish={width:number;thickness:number;colour:string;roughness:number;texture:boolean;coat:boolean};
const core:Finish={width:1,thickness:.42,colour:colour.core,roughness:.77,texture:false,coat:false};
const sugarFinish:Finish[]=[
  core,{...core,colour:colour.seal,coat:true},{width:1.09,thickness:.63,colour:colour.body,roughness:.93,texture:true,coat:true},
  {width:1.12,thickness:.70,colour:colour.smooth,roughness:.53,texture:false,coat:true},
  {width:1.13,thickness:.70,colour:colour.sugar,roughness:.58,texture:false,coat:true},
  {width:1.13,thickness:.70,colour:colour.sugar,roughness:.14,texture:false,coat:true},
];
const sugarPhases=['sealing','subcoating','smoothing','colouring','polishing'];
const filmFinish:Finish={...core,width:1.03,thickness:.45,colour:colour.film,roughness:.44,coat:true};
function comparisonUnits(tool:StudioTools){
  const {root,box,surface}=tool;
  const stand=group(root,'Comparison.BeforeAfter'),left=group(stand,'Before'),right=group(stand,'After');
  left.position.set(-.43,-.72,.22);right.position.set(.40,-.72,.22);
  const sphere=new T.SphereGeometry(1,32,20),halfSphere=new T.SphereGeometry(1,32,20,Math.PI,Math.PI);
  const face=new T.CircleGeometry(1,40),detail=new T.SphereGeometry(1,8,6);
  const glaze=steel('#ece2bc',.08,.06);
  function sample(parent:T.Group){
    box(parent,surface.bright,0,-.117,-.02,.55,.024,.31);
    const sampleGroup=group(parent,'Section');sampleGroup.rotation.x=.24;sampleGroup.rotation.z=.14;
    const material=tabletMaterial(colour.core),sample=add(sampleGroup,sphere,material);
    const sectionGroup=group(sampleGroup,'Coated cross section');
    const back=add(sectionGroup,halfSphere,material),rim=add(sectionGroup,face,material,0,0,.001);
    const interior=add(sectionGroup,face,tabletMaterial(colour.core),0,0,.003);
    const patches=visualBatch(sampleGroup,'Uneven surface',18,tabletMaterial('#d6b486'),detail);
    const highlight=add(sampleGroup,sphere,glaze,.045,.032,.117);highlight.scale.set(.074,.009,.009);
    const twin=add(sampleGroup,sphere,material,.18,-.019,-.005);
    return (f:Finish,deviation=false,section=false)=>{
      const width=.19*f.width;sample.scale.set(width,width*f.thickness,width*.73);
      material.color.set(f.colour);material.roughness=f.roughness;
      sectionGroup.visible=section&&f.coat;sample.visible=!sectionGroup.visible;
      back.scale.copy(sample.scale);rim.scale.set(width,width*f.thickness,1);
      interior.scale.set(width*.82,width*f.thickness*.76,1);
      twin.visible=deviation;twin.scale.copy(sample.scale);twin.rotation.z=-.27;
      highlight.visible=f.roughness<.2&&!deviation&&!sectionGroup.visible;
      if(f.texture)for(let i=0;i<18;i++){
        const a=i*2.4,z=.23+(i%7)/10,ring=Math.sqrt(1-z*z);
        patches.put(i,Math.cos(a)*width*ring,Math.sin(a)*width*f.thickness*ring,z*width*.73,.012,.009,.013);
      }
      patches.finish(f.texture?18:0);
    };
  }
  const setLeft=sample(left),setRight=sample(right);
  let previous='';
  return (active:boolean,a:Finish,b:Finish,problem:boolean,cut:boolean)=>{
    stand.visible=active;if(!active)return;
    const state=[a.colour,a.roughness,b.colour,b.roughness,problem,cut].join('|');if(state===previous)return;previous=state;
    setLeft(a,false,cut);setRight(b,problem,cut);
  };
}
function coatingMotion(method:'film'|'sugar'):Motion{
  const kit=tools3D(),{root,surface:s,cyl,wall,ring,rod,box,line}=kit,film=method==='film';
  root.name='Process05C.'+method;const labels=stagesOf(method);
  const drum=group(root,film?'PerforatedDrum':'SugarPan');
  drum.position.set(.04,.16,0);drum.rotation.x=film?Math.PI/2:Math.PI/2-.22;
  const fullWall=group(drum,'Complete drum wall'),cutWall=group(drum,'Sectioned drum wall');
  for(const [g,cut] of [[fullWall,false],[cutWall,true]] as const){
    const outer=wall(g,0,0,0,.46,film?.46:.23,.35,cut,s.steel);if(cut)outer.rotation.y=Math.PI;
    if(!film){const neck=wall(g,0,.18,0,.34,.46,.11,cut,s.steel);if(cut)neck.rotation.y=Math.PI;}
  }
  ring(drum,0,film?.19:.236,0,film?.46:.34,.017);
  cyl(drum,s.dark,0,-.18,0,film?.46:.23,.016);
  const lip=film?.46:.34;
  const cover=lidPanel(kit,lip,.25,.04,.16);
  const turn=group(drum,'Rotating mixing elements');
  if(film){
    const holes=visualBatch(turn,'Perforation marks',44,steel('#465f62'),new T.SphereGeometry(1,7,5));
    for(let j=0;j<44;j++){
      const angle=(j%22)*TAU/22;
      holes.put(j,.454*Math.cos(angle),-.059+Math.floor(j/22)*.109,.454*Math.sin(angle),.015,.018,.015);
    }holes.finish();
    for(const sign of [-1,1]){const path:Point[]=[];for(let j=0;j<10;j++){
      const a=j/9*1.27+(sign<0?Math.PI:0);path.push([.404*Math.cos(a),-.15+.30*j/9,.404*Math.sin(a)]);
    }line(turn,s.bright,path,.014);}
  }else for(let i=0;i<3;i++){const a=i*TAU/3;rod(turn,s.bright,[.36*Math.cos(a),.05,.36*Math.sin(a)],[.31*Math.cos(a),.13,.31*Math.sin(a)],.015);}
  rod(root,s.dark,[-.30,-.33,-.16],[-.23,-.08,-.15],.037);
  rod(root,s.dark,[.30,-.33,-.16],[.26,-.08,-.15],.037);
  box(root,s.steel,.02,-.345,-.13,.84,.045,.40);
  const fluidMat=steel(film?colour.liquid:'#d4a968',.02,.29);
  wall(root,-.76,.18,.02,.14,.13,.36,true,s.steel);
  const charge=cyl(root,fluidMat,-.76,.14,.02,.124,.18);
  const mixer=group(root,'Suspension paddle');mixer.position.set(-.76,.34,.02);
  if(film){rod(root,s.dark,[-.76,.65,.02],[-.76,.09,.02],.014);box(mixer,s.bright,0,-.18,0,.17,.026,.03);}
  const suspensionPath:Point[]=[[-.76,.11,.04],[-.77,-.08,.12],[-.57,-.08,.13],[-.57,.67,.16],[-.15,.67,.20],[-.02,.47,.19]];
  if(film){line(root,s.dark,suspensionPath,.015);box(root,s.accent,-.64,-.08,.02,.18,.11,.11);
    rod(root,s.bright,[-.11,.62,.20],[-.02,.47,.19],.032);
  }
  const supply=conveyor(kit,'Suspension line markers',suspensionPath,'#4dabb9',.021,10);
  const ladle=group(root,'Dosing ladle');ladle.visible=!film;
  if(!film){rod(ladle,s.steel,[-.30,.14,-.02],[0,0,0],.011);const spoon=add(ladle,new T.SphereGeometry(1,14,9,0,TAU,Math.PI*.48,Math.PI*.50),s.bright);spoon.scale.set(.058,.025,.042);}
  const drops=visualBatch(root,'Coating application',42,steel(film?colour.liquid:'#d7ad6a',.04,.34),new T.SphereGeometry(1,8,7));
  const airPath:Point[]=[[-.41,-.17,.19],[-.27,-.07,.18],[.04,.14,.17],[.31,.31,.15],[.57,.45,.13]];
  const dryAir=conveyor(kit,'Drying air',airPath,colour.gas,.014,12);
  const evaporated=visualBatch(root,'Solvent leaving bed',14,steel(colour.vapour,.02,.55),new T.SphereGeometry(1,7,5));
  const pathOut:Point[]=[[.19,-.02,.28],[.42,-.15,.30],[.61,-.28,.26],[.76,-.37,.20]];
  rod(root,s.bright,pathOut[1],pathOut[2],.032);box(root,s.bright,.76,-.39,.16,.36,.04,.25);
  const bed=visualBatch(root,'Represented tablet cores',52,tabletMaterial('#ffffff'),new T.SphereGeometry(1,12,9));
  const samples=comparisonUnits(kit);
  const arrange=arrangeResult(kit,'Comparison.BeforeAfter');
  const focus:Record<string,Point>={charge:[.03,.39,.15],prepare:[-.75,.28,.05],feed:[-.42,.44,.10],atomize:[-.01,.39,.19],wet:[.06,.03,.15],dry:[.07,.12,.18],build:[0,-.70,.18],unload:[.61,-.26,.20],result:[0,-.70,.18]};
  return {root,focus:id=>id==='result'?[0,.06,.17]:focus[id]??(sugarPhases.includes(id)?[.02,-.17,.17]:[.02,.05,.14]),
    update(stage,phase,cutaway,example){
      const {id,t}=phaseFor(method,labels,stage,phase);const idx=sugarPhases.indexOf(id);
      const result=id==='result',finish=film?filmFinish:sugarFinish[5],before=idx>=0?sugarFinish[idx]:core,after=idx>=0?sugarFinish[idx+1]:finish;
      arrange(result);samples(result||id==='build'||idx>=0,before,after,result&&example==='deviation',cutaway&&(film||id==='sealing'));
      fullWall.visible=!cutaway;cutWall.visible=cutaway;
      cover.visible=!cutaway&&film;turn.rotation.y=t*TAU;
      const depositing=film?['atomize','wet'].includes(id):idx>=0&&t<.52;
      const drying=id==='dry'||!film&&idx>=0&&idx<4&&t>=.50;
      const tumbling=film?['atomize','wet','dry','build','unload'].includes(id):idx>=0||id==='unload';
      mixer.rotation.y=id==='prepare'||id==='feed'?t*TAU*2:.2;
      charge.scale.y=(film?.18:.11)*(id==='prepare'?.55+.45*t:1);
      supply(film&&['feed','atomize','wet'].includes(id),t);dryAir(drying,t);
      const lx=-.75+.68*(idx>=0?Math.min(t*4,1):0);ladle.position.set(lx,idx>=0?.47+.11*Math.sin(Math.PI*Math.min(t*4,1)):.36,.19);
      ladle.rotation.z=idx>=0&&t>.20&&t<.50?-.62:0;
      for(let i=0;depositing&&i<42;i++){
        const u=wrap(t*1.8+i/42),a=i*2.4,spread=film?.20:.036;
        drops.put(i,(film?-.02:lx)+u*(.06+spread*Math.cos(a)),.46-u*.46,.19+u*spread*.52*Math.sin(a),film?.012:.013,idx===4?.013:.019,.012);
      }
      if(!film)drops.mesh.material.color.set(idx===4?'#ead6a8':idx===3?colour.sugar:'#d7ad6a');
      drops.finish(depositing?42:0);
      const vapour=drying&&idx!==4;
      if(vapour)for(let i=0;i<14;i++){const u=wrap(t+i/14);evaporated.put(i,-.11+i%5*.063+.25*u,.025+.46*u,.22-.1*u,.010,.025,.010);}
      evaporated.finish(vapour?14:0);
      const n=result?0:52;
      for(let i=0;i<n;i++){
        const off=(i*.618)%1,u=wrap((tumbling?t:0)+off);
        // The wall lifts cores on one side; the exposed surface cascades back down.
        const a=u*TAU,x=.015+.28*Math.cos(a),y=.045+.11*Math.cos(a)-.10*Math.sin(a),z=.07+(i%5)*.023;
        let px=x,py=y,pz=z;
        if(id==='charge'){const f=clamp(1.55*t-(i/52)*.55);px=lerp(-.06,x,f);py=lerp(.81+.08*off,y,f);}
        if(id==='unload'){const f=clamp(1.6*t-(i/52)*.60),[ox,oy,oz]=onPath(pathOut,f);px=lerp(x,ox,rampOut(f));py=lerp(y,oy,rampOut(f));pz=lerp(z,oz,rampOut(f));}
        const done=id==='unload'||id==='build'||id==='dry'||idx>=0&&t>off;
        const look=done?after:before,rad=(.035+.006*(i%3))*look.width;
        bed.put(i,px,py,pz,rad,rad*look.thickness,rad*.72,tumbling?t*TAU+off:off,.25,look.colour);
      }bed.finish(n);
    }};
}
function rampOut(f:number){return clamp(f*4);}
function particleComparison(tool:StudioTools,method:'wurster'|'spray'){
  const {root,box,surface}=tool,collection=group(root,'Comparison.InputProduct');collection.visible=false;
  const sphere=new T.SphereGeometry(1,24,16),rough=new T.IcosahedronGeometry(1,1);
  for(const x of [-.43,.40])box(collection,surface.bright,x,-.87,.18,.57,.023,.36);
  const feed=add(collection,sphere,steel(method==='spray'?colour.liquid:colour.core,.06,.34),-.43,-.73,.22);feed.scale.setScalar(method==='spray'?.10:.12);
  if(method==='spray'){
    // Transparent aqueous feed highlighting its dissolved or dispersed solids.
    feed.scale.set(.095,.139,.093);
    const water=feed.material as T.MeshStandardMaterial;water.opacity=.69;water.transparent=true;water.depthWrite=false;
    for(let i=0;i<8;i++){const fleck=add(collection,rough,tool.surface.bright,-.46+(i%3)*.031,-.76+Math.floor(i/3)*.033,.24);fleck.scale.setScalar(.009);}
  }
  const product=group(collection,'Product'),abnormal=group(collection,'Illustrative deviation');
  const shell=steel('#ce9763',.05,.48),coreSample=steel(colour.core,.03,.70),powder=steel(colour.dry,.04,.78);
  let central:T.Group|undefined,coatShell:T.Mesh|undefined;
  if(method==='wurster'){
    coatShell=add(product,sphere,shell,.4,-.72,.21);coatShell.scale.setScalar(.145);
    central=group(product,'Pellet cross section');central.position.set(.4,-.72,.21);
    add(central,new T.SphereGeometry(.145,30,18,Math.PI,Math.PI),shell);
    add(central,new T.CircleGeometry(.145,36),shell,0,0,.001);
    add(central,new T.CircleGeometry(.108,36),coreSample,0,0,.003);
    for(const [dx,dy,dz,r] of [[-.09,-.01,.00,.104],[.06,-.02,.025,.110],[0,.09,-.015,.088]]){
      const pellet=add(abnormal,sphere,shell,.4+dx,-.74+dy,.22+dz);pellet.scale.setScalar(r);
    }
  }else{
    for(let i=0;i<24;i++){const a=i*2.4,r=.14*Math.sqrt((i+.5)/24),g=add(product,rough,powder,.4+r*Math.cos(a),-.843+(1-r/.15)*.06,.23+r*Math.sin(a));g.scale.setScalar(.020+.009*((i*13)%17)/17);}
    const patch=add(abnormal,new T.BoxGeometry(.18,.16,.017),tool.surface.steel,.57,-.75,.26);
    for(let i=0;i<11;i++){const g=add(abnormal,rough,steel(i%2?'#a9794b':'#cba572',.02,.8),patch.position.x-.064+(i%4)*.039,patch.position.y-.05+Math.floor(i/4)*.044,.278);g.scale.set(.025,.027,.011);}
  }
  return (visible:boolean,problem:boolean,cut:boolean)=>{
    collection.visible=visible;abnormal.visible=problem;product.visible=method==='spray'||!problem;
    if(central&&coatShell){central.visible=cut;coatShell.visible=!cut;}
  };
}
function particleMotion(method:'wurster'|'spray'):Motion{
  const kit=tools3D(),{root,surface:s,wall,ring,box,cyl,rod,line}=kit,wur=method==='wurster',stages=stagesOf(method);
  root.name='Process05C.'+method;
  const x=wur?.03:-.13;
  const shell=group(root,'Product vessel'),closed=group(shell,'Outer wall'),section=group(shell,'Teaching section');
  for(const [g,opened] of [[closed,false],[section,true]] as const){
    wall(g,x,.38,0,.43,.41,.84,opened);
    wall(g,x,-.17,0,.41,wur?.23:.09,.26,opened);
  }
  ring(shell,x,.80,0,.43,.018);ring(shell,x,-.04,0,.41,.015);
  for(const n of [-1,1])rod(root,s.dark,[x+n*.29,-.20,-.10],[x+n*.34,-.50,-.14],.026);
  const wetMaterial=steel(colour.liquid,.03,.29),dryMat=steel(colour.dry,.03,.78),rawMat=steel(colour.core,.05,.74);
  const baseGeo=new T.SphereGeometry(1,10,7);
  const nozz=group(root,wur?'Bottom spray nozzle':'Co-current two-fluid nozzle');
  const tipY=wur?-.103:.67;rod(nozz,s.dark,[x,wur?-.34:.87,.008],[x,tipY,.008],.027);
  cyl(nozz,s.bright,x,tipY,.008,.035,.035);
  const feedX=-.83;
  wall(root,feedX,.16,.035,.115,.11,.27,true);
  cyl(root,wetMaterial,feedX,.13,.035,.103,.14);
  const blade=group(root,'Feed tank stirrer');blade.position.set(feedX,.16,.035);
  rod(blade,s.bright,[0,-.046,0],[0,.195,0],.010);
  box(blade,s.steel,0,-.029,0,.126,.019,.018);
  const pipe:Point[]=wur?[[feedX,.10,.05],[feedX,-.15,.07],[-.55,-.16,.07],[-.53,-.33,.07],[x,-.33,.07],[x,tipY,.03]]
    :[[feedX,.10,.05],[feedX,-.11,.07],[-.61,-.10,.07],[-.605,.91,.05],[x,.91,.035],[x,tipY,.035]];
  line(root,s.dark,pipe,.013);box(root,s.accent,-.68,-.13,.01,.12,.075,.088);
  const feedFlow=conveyor(kit,'Liquid feed follows tube',pipe,colour.liquid,.018,11);
  const airPath:Point[]=wur?[[-.57,-.31,-.08],[x-.08,-.31,-.05],[x,-.18,0],[x,.12,.04],[x,.54,.04]]
    :[[.44,.85,-.04],[x+.1,.85,-.03],[x+.11,.63,.025],[x+.24,.40,.03],[x+.20,.12,.04]];
  const air=conveyor(kit,'Drying air markers',airPath,colour.gas,.018,11);
  const mist=visualBatch(root,'Atomized liquid',45,steel(colour.liquid,.04,.37),baseGeo);
  const vapour=visualBatch(root,'Evaporated solvent markers',17,steel(colour.vapour,.02,.64),baseGeo);
  const solids=visualBatch(root,wur?'Circulating seeds':'Dry particles',54,wur?rawMat:dryMat,wur?baseGeo:new T.IcosahedronGeometry(1,0));
  const collector=group(root,'Collection sample'),sample=visualBatch(collector,'Represented collected solids',28,dryMat,new T.IcosahedronGeometry(1,1));
  const cx=wur?.64:.75,cy=wur?-.32:-.46;
  wall(root,cx,cy+.035,0,.13,.115,.17,true,s.bright);ring(root,cx,cy+.12,0,.13,.012);
  cyl(root,s.steel,cx,cy-.05,0,.115,.018);
  const compare=particleComparison(kit,method);
  const foc:Record<string,Point>={charge:[x,-.15,.1],prepare:[feedX,.17,.06],feed:[-.55,.45,.1],air:[x,-.10,.13],lift:[x,.14,.1],spray:[x,.01,.1],atomize:[x,.58,.05],
    dry:[x,.28,.12],return:[x+.22,.11,.06],particle:[x,.04,.1],build:[.0,-.72,.21],cyclone:[cx,.13,.12],unload:[cx,cy+.07,.10],result:[0,-.72,.21]};
  const outputPath:Point[]=wur?[[x+.14,-.11,.035],[x+.30,-.14,.05],[cx-.12,-.14,.06],[cx,-.22,.04],[cx,cy-.01,.04]]:
    [[x,-.31,.02],[x,-.40,.02],[.28,-.40,.02],[.48,.37,.02],[cx-.085,.37,.02]];
  line(root,s.steel,outputPath,wur?.021:.033);
  let shellCycle:T.Group|undefined,cutCycle:T.Group|undefined;
  if(wur){
    cyl(root,s.steel,x,-.17,0,.265,.025);
    const plate=visualBatch(root,'Distributor openings',30,s.dark,baseGeo);
    for(let i=0;i<30;i++){const a=i*2.4,r=i<12?.086:.165+.064*(i%3)/2;plate.put(i,x+r*Math.cos(a),-.152,r*Math.sin(a),i<12?.014:.009,.004,i<12?.014:.009);}plate.finish();
    wall(root,x,.12,0,.115,.115,.43,true,s.bright);ring(root,x,.337,0,.115,.011);ring(root,x,-.093,0,.115,.009);
    arrow(kit,[x+.056,.08,.10],[x+.056,.28,.10],s.air);arrow(kit,[x+.295,.33,.11],[x+.295,.12,.11],s.air);
  }else{
    shellCycle=group(root,'Cyclone wall');cutCycle=group(root,'Cyclone teaching section');
    for(const [g,cut] of [[shellCycle,false],[cutCycle,true]] as const){wall(g,cx,.23,0,.14,.14,.28,cut);wall(g,cx,-.045,0,.14,.032,.27,cut);}
    ring(root,cx,.367,0,.14,.010);
    rod(root,s.bright,[cx,.368,-.004],[cx,.58,-.004],.032);
    rod(root,s.bright,[cx,.58,-.004],[.96,.58,-.004],.032);
    arrow(kit,[cx+.026,.405,.055],[cx+.026,.54,.055],s.air);
  }
  const expelled=conveyor(kit,wur?'Discharge of coated cores':'Solids to cyclone',outputPath,colour.dry,.020,10);
  const swirl=visualBatch(root,'Cyclone separation',19,dryMat,new T.IcosahedronGeometry(1,0));
  const patches=visualBatch(root,'Illustrative wall deposits',13,steel('#c3925a',.03,.74),new T.IcosahedronGeometry(1,1));
  const arrange=arrangeResult(kit,'Comparison.InputProduct');
  return {root,focus:id=>id==='result'?[0,.06,.18]:foc[id]??[x,.15,.10],
    update(stage,phase,cutaway,example){
      const {id,t}=phaseFor(method,stages,stage,phase);
      const result=id==='result',poor=result&&example==='deviation';
      arrange(result);
      closed.visible=!cutaway;section.visible=cutaway;
      if(shellCycle&&cutCycle){shellCycle.visible=!cutaway;cutCycle.visible=cutaway;}
      const comparing=result||id==='build';compare(comparing,poor,cutaway);
      const feeding=wur?['spray','dry','build'].includes(id):['feed','atomize','dry','particle'].includes(id);
      const circulating=wur&&['air','lift','spray','dry','return','build'].includes(id);
      const spraying=wur?id==='spray'||id==='dry'||id==='build':id==='atomize'||id==='dry'||id==='particle';
      const toReceiver=id==='unload'||id==='cyclone';
      feedFlow(feeding,t);air(circulating||spraying,t);expelled(toReceiver,t);
      blade.rotation.y=id==='prepare'||feeding?t*TAU*2:0;
      for(let i=0;spraying&&i<45;i++){
        const v=wrap(t*1.3+i/45),a=i*2.40,rad=(wur?.079:.24)*v*(.50+.50*(i%7)/6),r=(wur?.011:.018)*(1-(wur?.15:.58)*v);
        mist.put(i,x+rad*Math.cos(a),tipY+(wur?.29:-.62)*v,.032+rad*Math.sin(a),r,r*1.15,r);
      }mist.finish(spraying?45:0);
      const drying=id==='dry'||id==='particle'||id==='build';
      for(let i=0;drying&&i<17;i++){
        const u=wrap(t+i/17),a=i*2.4;
        const ex=wur?.13:.21;vapour.put(i,x+ex*Math.cos(a)*(.4+u*.85),.10+u*.49,.05+ex*Math.sin(a)*(.4+u*.85),.010,.024,.010);
      }vapour.finish(drying?17:0);
      const n=wur?(result?0:54):(['dry','particle','cyclone','unload'].includes(id)?46:0);
      for(let i=0;i<n;i++){
        const p=wrap(t+i/54),a=i*2.4,drift=(i%7)/7,r=(wur?.024:.015)+.006*drift;
        let px=x,py=0,pz=0;
        if(wur&&circulating){
          if(p<.43){const u=p/.43;px+=.068*Math.cos(a+u);py=-.116+u*.65;pz=.062*Math.sin(a+u);}
          else if(p<.57){const u=(p-.43)/.14;const rr=lerp(.068,.24+.05*drift,u);px+=rr*Math.cos(a+1);py=.534+.16*Math.sin(Math.PI*u);pz=rr*Math.sin(a+1);}
          else if(p<.93){const u=(p-.57)/.36,rr=.24+.05*drift;px+=rr*Math.cos(a+1);py=.534-u*.65;pz=rr*Math.sin(a+1);}
          else{const f=(p-.93)/.07,rr=lerp(.24+.05*drift,.068,f),angle=a+1-f;px+=rr*Math.cos(angle);py=-.116;pz=rr*Math.sin(angle);}
        }else if(wur){
          const re=.21*Math.sqrt((i+.5)/54),initialY=-.125+drift*.056;
          px+=Math.cos(a)*re;pz=Math.sin(a)*re;py=id==='charge'?lerp(.69+.08*drift,initialY,clamp(t*1.55-(i/54)*.50)):initialY;
          if(id==='unload'){const f=clamp(t*1.55-(i/54)*.5),dest=onPath(outputPath,f);px=lerp(px,dest[0],rampOut(f));py=lerp(py,dest[1],rampOut(f));pz=lerp(pz,dest[2],rampOut(f));}
        }else{const rr=(.05+.16*drift)*(1-.78*p);px+=Math.cos(a+p)*rr;py=.089-.37*p;pz=Math.sin(a+p)*rr;}
        solids.put(i,px,py,pz,r,r*.95,r,p,0,wur&&id==='build'?colour.film:wur?colour.core:colour.dry);
      }solids.finish(n);
      const cycles=!wur&&toReceiver?19:0;
      for(let i=0;i<cycles;i++){const f=wrap(t+i/19),a=-f*TAU*2.2,rr=.114*(1-f)+.009;swirl.put(i,cx+rr*Math.cos(a),.36-.72*f,rr*Math.sin(a),.014,.012,.014);}
      swirl.finish(cycles);
      const collected=toReceiver?Math.floor(t*28):result?28:0;
      for(let i=0;i<collected;i++){const a=i*2.4,rr=.081*Math.sqrt((i+.5)/28);
        sample.put(i,cx+Math.cos(a)*rr,cy-.024+(1-rr/.1)*.04,Math.sin(a)*rr,.017,.016,.017);}
      sample.finish(collected);
      const deposits=!wur&&poor?13:0;
      for(let i=0;i<deposits;i++){const a=(i%5)*.11+.65;patches.put(i,x+.405*Math.sin(a),.12+Math.floor(i/5)*.045,.405*Math.cos(a),.038,.030,.019);}
      patches.finish(deposits);
    }};
}

export function createCoatParticle(station:Method):Motion{
  return station==='film'||station==='sugar'?coatingMotion(station):particleMotion(station);
}
