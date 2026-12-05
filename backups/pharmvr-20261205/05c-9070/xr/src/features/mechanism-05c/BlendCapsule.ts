import * as T from 'three';
import {add,clamp,dots,lerp,ramp,steel,TAU,tools3D,wrap} from '../particle-b02/ParticleStudioGeometry';
import type {BlendCapsuleId} from './blendCapsuleLessons';
import type {Example,Motion} from './types';

type Blender='lm'|'ibc'|'drum'|'mixer';
type Position=[number,number,number];
const sand='#dcaf61',tracer='#2b8188';
const smooth=(x:number)=>{const a=clamp(x);return a*a*(3-2*a);};
function group(parent:T.Group,name:string){
  const child=new T.Group();child.name=name;parent.add(child);return child;
}
// The existing teaching particle helper uses a much larger fixed bounding box for its original room.
function particles(parent:T.Group,name:string,n:number,color:string){
  const pool=dots(parent,name,n,color,false);
  pool.mesh.boundingBox=new T.Box3(new T.Vector3(-1.05,-.85,-.51),new T.Vector3(1.05,.87,.53));
  pool.mesh.boundingSphere=pool.mesh.boundingBox.getBoundingSphere(new T.Sphere());
  return pool;
}
function section(stage:string,t:number,order:readonly [string,number][]):[string,number]{
  if(stage!=='overview')return [stage,t];
  let begin=0;
  for(const [name,end] of order){if(t<end)return [name,(t-begin)/(end-begin)];begin=end;}
  return [order[order.length-1][0],1];
}
function localPoint(v:Position,angle:number,tilt:number,shift:number,offsetY:number):Position{
  const [x,y,z]=v,ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  const ry=y*ca-z*sa;return [shift+x*ct-ry*st,offsetY+x*st+ry*ct,y*sa+z*ca];
}
function sampleView(parent:T.Group,n:number,kit:ReturnType<typeof tools3D>){
  const root=group(parent,'Blend.Samples'),{wall,ring,cyl,surface}=kit;
  const positions=Array.from({length:n},(_,i)=>(i-(n-1)/2)*.59);
  positions.forEach(x=>{wall(root,x,-.16,0,.25,.20,.17,true,surface.steel);cyl(root,surface.steel,x,-.249,0,.202,.018);ring(root,x,-.075,0,.25,.012);});
  const pools=[particles(root,'Blend.Sample.bulk',n*38,sand),particles(root,'Blend.Sample.tracer',n*38,tracer)];
  const scoop=group(root,'Blend.SamplingScoop');
  const spoon=add(scoop,new T.SphereGeometry(.078,16,8,0,TAU,Math.PI/2,Math.PI/2),surface.bright,0,0,0);
  spoon.scale.set(1,.56,.64);kit.rod(scoop,surface.steel,[.064,0,0],[.28,.075,0],.013);
  function update(t:number,preview:boolean,example:Example){
    scoop.visible=preview;
    if(preview){const k=Math.min(n-1,Math.floor(t*n)),fraction=wrap(t*n);
      scoop.position.set(positions[k],.105+.045*Math.cos(TAU*fraction),0);
      scoop.rotation.z=-.58*Math.sin(Math.PI*fraction);
    }
    pools.forEach((pool,colour)=>{
      let j=0;
      positions.forEach((x,k)=>{
        const share=example==='normal'?.5:lerp(.13,.87,k/(n-1));
        const count=Math.round(38*(colour?share:1-share));
        const show=preview?clamp(t*n-k):1;
        for(let i=0;i<Math.ceil(count*show);i++){
          const q=pool.seeds[(k*38+i+(colour?11:0))%pool.seeds.length],a=q.a*TAU,r=.167*Math.sqrt(q.b);
          pool.put(j++,x+r*Math.cos(a),-.195+.048*(1-r/.17)*q.c,r*Math.sin(a),.032*(.8+q.d*.4),.85,1,q.b*8);
        }
      });pool.mesh.count=j;pool.finish();
    });
  }
  return {root,update};
}
function createBlender(id:Blender):Motion{
  const kit=tools3D(),{root,surface,box,cyl,ring,rod,wall}=kit;
  const work=group(root,'Blend.Assembly'),rotor=group(work,'Blend.Vessel'),frame=group(work,'Blend.Support');
  const lip=group(rotor,'Blend.Lid'),front=group(rotor,'Blend.OuterWall'),inner=group(rotor,'Blend.Cutaway');
  // The portion retained in a section stays lightly translucent as the vessel turns.
  const sectionMetal=steel('#92b6b0',.24,.48);sectionMetal.transparent=true;sectionMetal.opacity=.33;sectionMetal.depthWrite=false;
  const rim=steel('#b9d0ca',.30,.42),dark=surface.dark;
  const rods=id==='mixer'?[-.72,.72]:[-.58,.58];
  rods.forEach(x=>{box(frame,dark,x,-.36,-.014,.082,.82,.11);box(frame,surface.steel,x,-.76,0,.22,.065,.60);
    rod(frame,rim,[x*.42,.05,0],[x,.05,0],.036);});
  function cylinderShell(x:number,y:number,rTop:number,rBottom:number,h:number,tilt=0){
    const closed=wall(front,x,y,0,rTop,rBottom,h,false,surface.steel);
    const open=wall(inner,x,y,0,rTop,rBottom,h,true,sectionMetal);
    closed.rotation.z=tilt;open.rotation.z=tilt;
  }
  function flange(p:T.Group,x:number,y:number,r:number,tilt=0){
    const holder=group(p,'Blend.Rim');holder.position.set(x,y,0);holder.rotation.z=tilt;ring(holder,0,0,0,r,.017,rim);
  }
  if(id==='mixer'){
    for(const sign of [-1,1]){
      const incline=-sign*.66;
      cylinderShell(sign*.198,.08,.195,.195,.66,incline);
      flange(lip,sign*.402,.343,.195,incline);
    }
    cylinderShell(0,-.235,.20,.075,.265);flange(rotor,0,-.39,.077);
  }else if(id==='ibc'){
    // Four sided bin and hopper, with a front face removable independently of the fixed frame.
    const plates=(yt:number,yb:number,top:number,bottom:number)=>{
      for(let k=0;k<4;k++){
        const p=(j:number,r:number,y:number):Position=>[Math.cos(Math.PI*.25+j*Math.PI*.5)*r,y,Math.sin(Math.PI*.25+j*Math.PI*.5)*r];
        const a=p(k,top,yt),b=p(k+1,top,yt),c=p(k+1,bottom,yb),d=p(k,bottom,yb);
        const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));geo.computeVertexNormals();
        front.add(new T.Mesh(geo,surface.steel));if(k!==0)inner.add(new T.Mesh(geo,sectionMetal));
        rod(rotor,rim,a,b,.011);rod(rotor,rim,a,d,.011);
      }
    };
    plates(.34,-.12,.56,.56);plates(-.12,-.42,.56,.09);flange(lip,0,.37,.22);
    cyl(rotor,dark,.115,-.448,0,.029,.055).rotation.z=Math.PI*.5;
    box(rotor,surface.accent,.156,-.448,0,.07,.020,.035);
  }else{
    const drum=id==='drum';cylinderShell(0,drum?0:.075,drum?.35:.37,drum?.35:.37,drum?.78:.48);
    if(!drum){cylinderShell(0,-.26,.37,.075,.19);flange(rotor,0,-.37,.072);
      for(const sign of [-1,1]){const blade=box(rotor,surface.accent,sign*.17,.01,0,.027,.28,.29);blade.rotation.z=sign*.30;}}
    flange(lip,0,drum?.40:.32,drum?.35:.37);
    flange(rotor,0,drum?-.39:-.16,drum?.35:.37);
    if(drum){for(const y of [-.24,.23])flange(rotor,0,y,.355);
      cyl(lip,surface.steel,0,.395,0,.347,.018);}
    else {for(const z of [-.18,.18])box(rotor,dark,0,-.12,z,.81,.04,.035);}
  }
  const mix=[particles(work,'Blend.Powder.A',78,sand),particles(work,'Blend.Powder.B',78,tracer)];
  const receiver=group(work,'Blend.Receiver'),rx=id==='drum'?-.56:0;
  wall(receiver,rx,-.665,.025,.27,.21,.19,true,surface.steel);cyl(receiver,surface.steel,rx,-.765,.025,.21,.018);ring(receiver,rx,-.57,.025,.27,.014);
  const sample=sampleView(root,id==='mixer'?2:3,kit);
  const sequence:readonly [string,number][]=[['input',.18],['motion',.53],['distribution',.68],['discharge',.88],['sample',1]];
  const focus=(s:string):Position=>s==='sample'||s==='result'?[0,-.15,0]:s==='discharge'?[rx,-.52,.02]:s==='input'?[id==='mixer'?.28:0,.26,0]:[0,.03,.03];
  function update(stage:string,phase:number,cutaway:boolean,example:Example){
    const [s,t]=section(stage,phase,sequence);
    const sampling=s==='sample'||s==='result';work.visible=!sampling;sample.root.visible=sampling;
    if(sampling){sample.update(t,s==='sample',s==='result'?example:'normal');return;}
    front.visible=!cutaway;inner.visible=cutaway;
    const spinning=s==='motion'||s==='distribution',unload=s==='discharge';
    const turn=spinning?TAU*t*2:0,tilt=id==='drum'&&unload?1.84*smooth(t/.34):0;
    const shift=id==='drum'&&unload?-.16*smooth(t/.24):0;
    rotor.rotation.order='ZXY';rotor.rotation.x=turn;rotor.rotation.z=tilt;rotor.position.set(shift,.05,0);
    lip.visible=!(id==='drum'&&(unload||s==='input'));receiver.visible=unload;
    const startOut=localPoint([0,id==='drum'?.40:id==='ibc'?-.44:-.39,0],turn,tilt,shift,.05);
    mix.forEach((pool,colour)=>{
      pool.mesh.count=pool.seeds.length;
      for(let i=0;i<pool.seeds.length;i++){
        const q=pool.seeds[i],off=colour?13:0;
        const a=TAU*(q.a+colour*.135),rad=Math.sqrt(q.b);
        let x=0,y=0,z=0;
        if(id==='mixer'){
          const split=(1-Math.cos(turn))*.5;
          const initial=colour?-1:1;
          const arm=(s==='distribution'||t>=.50)&&(i+off)%3===0?-initial:initial;
          const along=spinning?split*(.26+.19*q.b):.07+.20*q.b;
          x=arm*along+.061*rad*Math.cos(a);y=-.20+1.26*along+.058*(q.c-.5);
          z=(.085*rad*Math.sin(a))+.035*Math.sin(turn)*(q.d-.5);
        }else{
          const stream=.035*Math.sin(turn+q.b*TAU)*Math.sin(turn);
          const exchange=s==='input'?0:s==='motion'?smooth(t/.37):1;
          x=lerp((colour?1:-1)*(.10+.10*q.c),.29*rad*Math.cos(a),exchange)+stream;
          const depth=.075+.12*q.c,slip=.15*(q.d-.5);
          y=-Math.cos(turn)*depth+Math.sin(turn)*slip+.025;
          z=Math.sin(turn)*depth+Math.cos(turn)*slip;
          if(id==='drum'){y-=Math.cos(turn)*.035;}
        }
        let p=localPoint([x,y,z],turn,tilt,shift,.05);
        if(s==='input'){
          const arrival=clamp(3*t-1.7*q.d);
          const entryX=id==='mixer'?(colour?.40:-.40):.04*(q.c-.5);
          p=[lerp(entryX+.10*(q.a-.5),p[0],arrival),lerp(.72+.12*q.b,p[1],arrival),lerp(0,p[2],arrival)];
        }
        if(unload){
          const delay=id==='drum'?.31:0,progress=clamp((t-delay)*(2.35/(1-delay))-q.d*1.25);
          const pile:Position=[rx+Math.cos(a)*rad*.18,-.718+.065*(1-rad)+.024*q.b,.025+Math.sin(a)*rad*.16];
          if(progress<.40){const f=progress/.40;p=[lerp(p[0],startOut[0],f),lerp(p[1],startOut[1],f),lerp(p[2],0,f)];}
          else{const f=(progress-.40)/.60;p=[lerp(startOut[0],pile[0],f),lerp(startOut[1],pile[1],f*f),lerp(0,pile[2],f)];}
        }
        pool.put(i,...p,.023*(.80+.47*q.r),.83,1.12,q.a*9+turn);
      }
      pool.finish();
    });
  }
  update('overview',0,true,'normal');return {root,focus,update};
}

type Kit=ReturnType<typeof tools3D>;
function shellPair(parent:T.Group,kit:Kit){
  const pair=group(parent,'Capsule.Pair'),{surface,cyl,ring,wall}=kit;
  const cap=group(pair,'Capsule.Cap'),body=group(pair,'Capsule.Body'),powder=group(body,'Capsule.Dose');
  const capMat=steel('#388878',.14,.45),bodyMat=steel('#e7d8b8',.08,.60);
  const full=group(body,'Capsule.OuterBody'),sectioned=group(body,'Capsule.CutBody');
  wall(full,0,0,0,.111,.110,.215,false,bodyMat);wall(sectioned,0,0,0,.111,.110,.215,true,bodyMat);
  const bottom=add(body,new T.SphereGeometry(.110,24,12,0,TAU,Math.PI/2,Math.PI/2),bodyMat,0,-.107,0);bottom.scale.y=.75;
  ring(body,0,.109,0,.109,.006,bodyMat);
  wall(cap,0,0,0,.119,.121,.158,false,capMat);
  const crown=add(cap,new T.SphereGeometry(.119,24,12,0,TAU,0,Math.PI/2),capMat,0,.077,0);crown.scale.y=.8;
  ring(cap,0,-.073,0,.121,.005,surface.bright);
  const dose=cyl(powder,steel(sand,.03,.84),0,0,0,.092,1);
  function setFill(level:number){
    powder.visible=level>.003;
    dose.scale.y=.224*Math.max(.001,level);dose.position.y=-.103+dose.scale.y/2;
  }
  return {pair,body,cap,setFill,cut:(v:boolean)=>{sectioned.visible=v;full.visible=!v;}};
}
function digit(parent:T.Group,value:number,x:number,y:number,material:T.Material){
  const bits=['','bc','abged','abgcd','fgbc','afgcd','afgecd','abc','abcdefg'][value];
  const template:Record<string,readonly [number,number,number,number]>={a:[0,1,1,0],b:[.5,.5,0,1],c:[.5,-.5,0,1],d:[0,-1,1,0],e:[-.5,-.5,0,1],f:[-.5,.5,0,1],g:[0,0,1,0]};
  const points:number[]=[];
  for(const bit of bits){const [dx,dy,h,v]=template[bit],cx=x+dx*.035,cy=y+dy*.035,w=(h?.033:.007)/2,height=(v?.033:.007)/2;
    points.push(cx-w,cy-height,0,cx+w,cy-height,0,cx+w,cy+height,0,cx-w,cy-height,0,cx+w,cy+height,0,cx-w,cy+height,0);}
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.computeVertexNormals();
  const mesh=add(parent,geometry,material,0,0,.12);mesh.name='Index.'+value;
}
function capsuleSupport(id:'sa'|'aft',parent:T.Group,kit:Kit){
  const {box,cyl,ring,rod,surface}=kit,frame=group(parent,'Capsule.Transport');
  const marked=steel('#d2953a',.16,.45);
  if(id==='aft'){
    const table=group(frame,'Capsule.EightPositions');table.position.set(-.49,.03,-.04);
    const disc=group(table,'Capsule.IndexRotor');
    const platform=cyl(disc,surface.steel,0,0,.015,.343,.068);platform.rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){const a=i*TAU/8,x=.257*Math.sin(a),y=.257*Math.cos(a);
      const segment=cyl(disc,i?surface.dark:marked,x,y,.067,.046,.044);segment.rotation.x=Math.PI/2;
      for(const off of [-.018,.018]){const hole=cyl(disc,surface.bright,x+off,y,.092,.009,.008);hole.rotation.x=Math.PI/2;}
      digit(table,i+1,.444*Math.sin(a),.444*Math.cos(a),surface.dark);
    }
    const hub=cyl(table,surface.accent,0,0,.065,.06,.09);hub.rotation.x=Math.PI/2;
    rod(frame,surface.steel,[-.49,-.27,-.07],[-.49,-.55,-.07],.035);
    box(frame,surface.dark,-.49,-.55,-.06,.61,.045,.28);
    return (s:string,t:number)=>{
      const offsets:Record<string,number>={orient:0,separate:1,dose:3,fill:4,lock:6,eject:7};
      const continuous=s==='index'?t*8:(offsets[s]??0)+t;
      const index=Math.floor(continuous),f=wrap(continuous);
      disc.rotation.z=-(index+smooth(ramp(f,.25,.72)))*TAU/8;
      table.userData.position=Math.min(8,index+1);table.userData.positions=8;
    };
  }
  frame.position.x=-.33;
  box(frame,surface.steel,0,-.30,-.05,1.05,.095,.43);
  for(const x of [-.45,.45])box(frame,surface.dark,x,-.45,-.05,.048,.26,.21);
  const shellX=-.34,doseX=0,lockX=.33;
  kit.wall(frame,shellX,.31,0,.13,.042,.17,false);kit.wall(frame,doseX,.31,0,.145,.035,.18,false);
  for(const x of [shellX,doseX]){rod(frame,surface.bright,[x-.09,-.25,-.09],[x-.09,.32,-.09],.016);}
  const stamp=group(frame,'Capsule.LockingPlate');box(stamp,surface.accent,lockX,.12,0,.18,.035,.15);
  rod(frame,surface.bright,[lockX+.10,-.25,-.08],[lockX+.10,.19,-.08],.017);
  const ringTool=group(frame,'Capsule.ManualRing');ringTool.position.y=-.15;
  cyl(ringTool,surface.bright,0,0,0,.136,.042);
  for(let i=0;i<12;i++){const a=i*TAU/12;cyl(ringTool,surface.dark,Math.cos(a)*.102,.024,Math.sin(a)*.102,.014,.009);}
  ring(ringTool,0,.03,0,.134,.009,surface.steel);
  return (s:string,t:number)=>{
    const transfer=s==='transfer'?smooth(t):0,locked=s==='lock'||s==='eject';
    ringTool.position.x=locked?lockX:s==='dose'||s==='fill'?doseX:lerp(shellX,doseX,transfer);
    ringTool.rotation.y=['orient','dose','fill'].includes(s)?t*TAU:0;
    stamp.position.y=s==='lock'?-.13*smooth(t):0;
  };
}
function createCapsule(id:'sa'|'aft'):Motion{
  const kit=tools3D(),{root,surface,box,cyl,wall,rod}=kit,work=group(root,'Capsule.Stations');
  const support=capsuleSupport(id,work,kit);
  const detail=group(work,'Capsule.WorkingSection');detail.position.set(.43,-.09,.06);
  const {pair,cap,body,setFill,cut}=shellPair(detail,kit);
  const tool=group(detail,'Capsule.DosingTool');
  wall(tool,0,.62,0,.137,.034,.15,false);cyl(tool,surface.steel,0,.53,0,.035,.048);
  const measure=group(detail,'Capsule.MeteringCavity');wall(measure,0,.315,0,.09,.09,.19,true);
  const plug=cyl(measure,steel(sand,.03,.70),0,.31,0,.075,.14);
  const pin=group(detail,'Capsule.TampingPin');cyl(pin,surface.dark,0,.46,0,.059,.15);
  const stream=particles(detail,'Capsule.PowderTransfer',26,sand);
  const tray=group(detail,'Capsule.Outlet');
  box(tray,surface.steel,.205,-.46,0,.43,.043,.26).rotation.z=-.28;
  for(const z of [-.12,.12])rod(tray,surface.bright,[.008,-.39,z],[.409,-.505,z],.013);
  const holder=group(detail,'Capsule.BodySeat');
  kit.ring(holder,0,-.07,0,.129,.018,surface.dark);
  const result=group(root,'Capsule.Comparison');const specimen=shellPair(result,kit);
  result.scale.setScalar(2.05);result.position.y=-.015;
  const semiSequence:readonly [string,number][]=[['orient',.13],['separate',.28],['transfer',.39],['dose',.56],['fill',.70],['lock',.86],['eject',1]];
  const autoSequence:readonly [string,number][]=[['orient',.12],['separate',.24],['index',.47],['dose',.61],['fill',.75],['lock',.88],['eject',1]];
  const focus=(s:string):Position=>s==='result'?[0,.01,.09]:s==='index'?[-.49,.035,.05]:s==='transfer'?[-.36,-.19,.03]:[.43,s==='dose'?.19:s==='eject'?-.25:-.01,.065];
  function update(stage:string,phase:number,cutaway:boolean,example:Example){
    if(stage==='result'){
      work.visible=false;result.visible=true;specimen.cut(cutaway);specimen.setFill(.83);specimen.cap.position.y=example==='normal'?.089:.235;
      return;
    }
    const [s,t]=section(stage,phase,id==='sa'?semiSequence:autoSequence);work.visible=true;result.visible=false;
    support(s,t);cut(cutaway);tool.visible=s==='dose'||s==='fill';measure.visible=s==='dose';pin.visible=s==='dose'&&id==='aft';
    tray.visible=s==='eject';holder.visible=s!=='eject'&&s!=='orient';stream.mesh.count=0;
    pair.position.set(0,0,0);pair.rotation.z=0;body.position.y=0;
    cap.position.x=0;cap.position.y=.089;
    let level=0;
    if(s==='orient'){pair.rotation.z=(1-smooth(t/.8))*1.08;pair.position.y=.20*(1-smooth(t));}
    if(s==='separate'){body.position.y=-.055*smooth(t);cap.position.y=.089+.30*smooth(t);cap.position.x=-.25*smooth(ramp(t,.62,1));}
    if(['transfer','dose','fill','index'].includes(s)){body.position.y=-.055;cap.position.set(-.235,.385,0);}
    if(s==='dose'){
      measure.position.x=id==='aft'?-.10:0;pin.position.set(measure.position.x,-.14*smooth(ramp(t,.33,.74)),0);
      plug.scale.y=.14*(id==='aft'?1-.32*smooth(t):.2+.8*t);plug.position.y=.22+plug.scale.y/2;
      level=0;
    }
    if(s==='fill'){
      level=clamp(t*1.25)*.83;
      if(id==='aft'){
        // The formed plug is transferred as a dose. The tamping pins remain at the dosing station.
        tool.visible=false;measure.visible=true;measure.position.x=0;measure.children.forEach(n=>{n.visible=true;});
        plug.position.y=lerp(.32,-.085,smooth(t));plug.scale.y=.112;plug.visible=t<.90;
        level=.83*ramp(t,.70,1);
      }else{
        stream.mesh.count=t>.91?0:stream.seeds.length;
        for(let i=0;i<stream.mesh.count;i++){const q=stream.seeds[i],f=wrap(t*2+q.a);
          stream.put(i,(q.b-.5)*.070,lerp(.51,-.095+.14*level,f),(q.c-.5)*.065,.010+.005*q.r);}
      }
    }else plug.visible=true;
    if(s==='lock'){
      level=.83;body.position.y=-.055*(1-smooth(t));cap.position.x=-.235*(1-smooth(ramp(t,0,.4)));cap.position.y=lerp(.385,.089,smooth(ramp(t,.4,.93)));
    }
    if(s==='eject'){
      level=.83;const across=smooth(ramp(t,.28,.9));
      pair.position.set(.33*across,.105*Math.sin(Math.PI*t)-.26*across,0);pair.rotation.z=-.99*across;
    }
    setFill(level);stream.finish();
  }
  update('overview',0,true,'normal');return {root,focus,update};
}
export function createBlendCapsule(station:BlendCapsuleId):Motion{
  return station==='sa'||station==='aft'?createCapsule(station):createBlender(station);
}
