import * as T from 'three';
import {exampleRaw,METHODS,type Form,type Raw} from '../analytical-c/methods';
import {add,clamp,deposit,dots,flowDots,lerp,ramp,steel,TAU,tools3D,wrap} from '../particle-b02/ParticleStudioGeometry';
import type {Example,Motion} from '../mechanism-05c/types';
import {powderPhysicalLessons,type PowderPhysicalId} from './powderPhysicalLessons';

type Point=[number,number,number];
type Kit=ReturnType<typeof tools3D>;
type Drawing={
  focus:(step:string)=>Point;
  pose:(step:number,phase:number,cutaway:boolean,example:Example)=>void;
};
const pi=Math.PI;
const smooth=(value:number)=>{const t=clamp(value);return t*t*(3-2*t);};
const advance=(step:number,phase:number,at:number)=>smooth(step+phase-at);
function group(parent:T.Object3D,name:string,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g;
}
function material(color:string,roughness=.64){return steel(color,.045,roughness);}
function windowMaterial(){return new T.MeshStandardMaterial({color:'#b9d5d0',roughness:.20,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});}
function base(k:Kit,w:number,d:number,y=-.55){
  k.box(k.root,k.surface.dark,0,y-.045,0,w*.97,.055,d*.97);
  return k.box(k.root,k.surface.bright,0,y,0,w,.085,d);
}
function pan(k:Kit,parent:T.Object3D,x:number,y:number,z:number,r:number){
  const g=group(parent,'Pan',x,y,z);k.cyl(g,k.surface.steel,0,0,0,r*.88,.035);
  k.wall(g,0,.023,0,r,r*.88,.05,false,k.surface.bright);
  return g;
}
function tabletShape(radius:number,thick:number,part:'whole'|'chip'|'left'|'right'){
  const outline=new T.Shape();
  if(part==='left'||part==='right'){
    const sign=part==='right'?1:-1;
    outline.moveTo(0,-radius);outline.lineTo(sign*.12*radius,-radius*.43);
    outline.lineTo(-sign*.08*radius,radius*.19);outline.lineTo(0,radius);
    outline.absarc(0,0,radius,pi/2,part==='right'?-pi/2:pi*1.5,part==='right');
  }else if(part==='chip'){
    outline.moveTo(radius*Math.cos(.38),radius*Math.sin(.38));
    outline.absarc(0,0,radius,.38,TAU-.37,false);outline.lineTo(radius*.58,-radius*.15);
    outline.lineTo(radius*.66,radius*.02);outline.lineTo(radius*.61,radius*.18);
  }else outline.absarc(0,0,radius,0,TAU,false);
  outline.closePath();
  const geometry=new T.ExtrudeGeometry(outline,{depth:thick,bevelEnabled:true,bevelSegments:2,bevelSize:radius*.043,bevelThickness:thick*.14,curveSegments:18});
  return geometry.translate(0,0,-thick/2).rotateX(-pi/2);
}
function tablet(parent:T.Object3D,r:number,h:number,mat:T.Material,kind:'whole'|'chip'|'left'|'right'='whole'){
  return add(parent,tabletShape(r,h,kind),mat);
}
function capsuleHalves(k:Kit,parent:T.Group,r:number){
  const shellBody=group(parent,'Badan cangkang'),shellCap=group(parent,'Tutup cangkang');
  const blue=material('#428780'),ivory=material('#e7c990');
  const bodyH=r*1.72,capH=r*1.20;
  k.wall(shellBody,0,-bodyH*.5,0,r,r,bodyH,false,ivory);
  add(shellBody,new T.SphereGeometry(r,24,12,0,TAU,pi/2,pi/2),ivory,0,-bodyH,0);
  k.wall(shellCap,0,capH*.5,0,r*1.04,r*1.04,capH,false,blue);
  add(shellCap,new T.SphereGeometry(r*1.04,24,12,0,TAU,0,pi/2),blue,0,capH,0);
  return {body:shellBody,cap:shellCap};
}
function specimen(k:Kit,parent:T.Group,form:Form,r:number,mat:T.Material){
  const g=group(parent,form==='capsule'?'Kapsul utuh':'Tablet utuh');
  if(form==='capsule'){const obj=group(g,'Cangkang');capsuleHalves(k,obj,r*.53);obj.rotation.z=pi/2;}
  else tablet(g,r,r*.43,mat);
  return g;
}
const focusAt=(defaultPoint:Point,points:Record<string,Point>={})=>(key:string):Point=>points[key]??defaultPoint;

// The surface of a powder bed is qualitative. Only its explicitly supplied height encodes a volume.
function bed(k:Kit,parent:T.Object3D,r:number,color:string,y:number){
  const g=group(parent,'Permukaan bahan',0,y,0);
  const solid=k.cyl(g,material(color),0,.5,0,r,1);
  const surface=k.ring(g,0,1,0,r*.97,.008,material(color));
  surface.scale.y=.4;
  return (h:number)=>{g.visible=h>.0001;g.scale.y=Math.max(.0001,h);solid.visible=g.visible;};
}
function weighing(k:Kit,form:Form):Drawing{
  base(k,1.28,.81);const {root,surface}=k;
  k.box(root,surface.steel,0,-.40,0,.88,.20,.68);
  k.cyl(root,surface.dark,0,-.27,0,.22,.06);k.cyl(root,surface.bright,0,-.22,0,.34,.05);
  const wind=group(root,'Pelindung angin'),glass=windowMaterial();
  for(const x of [-.43,.43]){
    k.box(wind,glass,x,.075,-.015,.011,.58,.51);
    k.rod(wind,surface.steel,[x,-.22,-.28],[x,.39,-.28],.016);
  }
  k.box(wind,glass,0,.39,-.015,.87,.014,.54);
  const door=k.box(wind,glass,0,.075,.248,.85,.59,.015);
  const grip=k.box(wind,surface.accent,.34,.07,.27,.028,.16,.03);
  const doorRail=k.box(wind,surface.steel,0,-.209,.248,.85,.014,.017);
  const holder=pan(k,root,0,-.173,0,.235);
  const unit=specimen(k,root,form,.112,material('#e4b979'));
  // Three separate status marks, never an invented tare, gross mass or live sensor readout.
  const lcd=group(root,'Terminal timbang',0,-.457,.36);
  k.box(lcd,surface.dark,0,0,0,.47,.077,.035);
  const lamps=[-.135,0,.135].map(x=>k.box(lcd,surface.accent,x,0,.022,.073,.021,.008));
  return {focus:focusAt([0,-.08,.02],{tare:[0,-.20,.13],stabilize:[.10,.03,.20],result:[0,-.30,.14]}),
    pose(step,t,cut,example){
      const v=advance(step,t,0),u=advance(step,t,2),closed=advance(step,t,3);
      holder.position.set(lerp(-.64,0,v),-.173+.24*(1-v),0);
      unit.visible=step>=2;unit.position.set(lerp(.63,0,u),-.115+.47*(1-u),0);
      const open=example==='deviation'&&step>=4?.54:.53*(1-closed);
      door.position.x=doorRail.position.x=-open;grip.position.x=.34-open;door.visible=!cut;
      lamps.forEach((lamp,i)=>{lamp.visible=i===(step===0?0:step<=2?1:2);});
    }};
}
function powderFlow(k:Kit,form:Form,raw:Raw):Drawing{
  const {root,surface}=k;base(k,1.45,.90);
  const x=-.07,hue=form==='granule'?'#bd8148':'#e2c48d',grain=form==='granule'?.033:.025;
  k.rod(root,surface.steel,[.48,-.50,-.24],[.48,.69,-.24],.040);
  k.rod(root,surface.steel,[.48,.48,-.24],[.04,.48,-.14],.034);
  const whole=k.wall(root,x,.48,0,.39,.071,.43,false),section=k.wall(root,x,.48,0,.39,.071,.43,true);
  k.ring(root,x,.695,0,.39,.018);k.wall(root,x,.234,0,.074,.074,.07,false,surface.steel);
  const valve=k.box(root,surface.accent,x,.185,.045,.24,.033,.25);
  const tray=pan(k,root,x,-.45,0,.39);
  const bulk=add(root,new T.ConeGeometry(1,1,36).rotateZ(pi),material(hue),x,.31,0);
  const stream=dots(root,'Bahan melewati orifis',28,hue,false);
  const flare=add(tray,new T.ConeGeometry(.31,1,40),material(hue),0,.04,0);
  const height=.31*Number(raw.height)/Number(raw.radius);
  const markers=group(root,'Tinggi dan jari-jari tumpukan',x,-.404,.011);
  k.rod(markers,surface.accent,[0,0,0],[0,height,0],.009);
  k.rod(markers,surface.accent,[0,.012,.025],[.31,.012,.025],.009);
  const apex=k.box(markers,surface.accent,0,height,0,.06,.014,.025);
  return {focus:focusAt([x,.08,0],{load:[x,.47,0],open:[x,.19,0],heap:[x,-.29,0],result:[x,-.29,0]}),
    pose(step,t,cut,example){
      const filled=advance(step,t,0),gate=advance(step,t,1);
      const draining=step===1?.10*gate:step===2?.10+.90*smooth(t):step>2?1:0;
      const stuck=example==='deviation'&&step>=4;
      const delivered=draining*(stuck?.63:1);
      whole.visible=!cut;section.visible=cut;valve.position.x=x+.23*gate;
      const remaining=(1-delivered)*filled,depth=Math.cbrt(Math.max(.00001,remaining));
      bulk.visible=remaining>.001;
      bulk.scale.set(.30*depth,.39*depth,.30*depth);
      bulk.position.y=.256+.195*depth;
      const active=step===1?gate*.75:step===2?1-ramp(t,.83,1):0;
      flowDots(stream,step+t,active,[[x,.195,0],[x,-.06,0],[x,-.41+height*delivered,0]],grain*.7,.048);
      flare.visible=delivered>.001;const factor=Math.cbrt(Math.max(.0001,delivered));
      flare.scale.set(factor,height*factor,factor);flare.position.y=.040+height*factor/2;
      markers.visible=step>=3&&!stuck;apex.visible=markers.visible;
    }};
}
function tappedDensity(k:Kit,form:Form,raw:Raw):Drawing{
  const {root,surface}=k;base(k,1.07,.82);
  k.box(root,surface.steel,0,-.404,0,.81,.19,.57);
  const plunger=k.cyl(root,surface.dark,0,-.248,0,.16,.15);
  const cylinder=group(root,'Silinder bergerak',0,-.212,0),r=.205;
  k.cyl(cylinder,surface.bright,0,0,0,.27,.055);
  k.wall(cylinder,0,.47,0,r,r,.92,false,windowMaterial());k.ring(cylinder,0,.93,0,r,.013);
  for(let i=1;i<=18;i++)k.box(cylinder,surface.dark,r*.80,.04+i*.045,r*.66,i%3===0?.100:.056,.009,.009);
  const setHeight=bed(k,cylinder,.186,form==='granule'?'#bf8c53':'#ddc294',.027);
  const initial=.73,final=initial*Number(raw.tapped)/Number(raw.bulk);
  const guide=k.ring(cylinder,0,initial+.027,0,.21,.008,surface.accent);
  const cam=group(root,'Penggerak ketuk',.29,-.31,.18);
  k.cyl(cam,surface.accent,0,0,0,.075,.034).rotation.x=pi/2;
  k.box(cam,surface.bright,0,.032,.026,.016,.055,.014);
  return {focus:focusAt([0,.17,0],{tap:[0,-.10,0],settled:[.04,final-.19,.07]}),
    pose(step,t,cut,example){
      const load=advance(step,t,0),settle=advance(step,t,2),drive=step===2;
      setHeight(load*lerp(initial,final,settle));
      const lift=drive?.055*Math.pow(Math.abs(Math.sin(t*pi*7)),.65):0;
      cylinder.position.y=-.212+lift;plunger.position.y=-.248+lift*.55;
      cam.rotation.z=drive?-t*TAU*3:0;cam.visible=cut;
      guide.visible=step>=1&&!(step>=4&&example==='deviation');
    }};
}

function analyticalSieve(k:Kit,raw:Raw):Drawing{
  const {root,surface}=k;base(k,1.28,.85);
  k.box(root,surface.dark,0,-.425,0,.97,.16,.68);
  const shaker=group(root,'Penggerak dan susunan ayakan',0,-.30,0);
  const masses=raw.retained.split(',').map(Number),openings=raw.openings.split(',').map(Number),initial=Number(raw.mass);
  const rows=masses.length,dy=.78/rows,r=.35,colors=['#ae824d','#bf975e','#d4ae75','#e3c38e'];
  const trays=masses.map((mass,i)=>{
    const panLevel=openings[i]===0,g=group(shaker,panLevel?'Pan penerima':'Ayakan '+openings[i]+' µm');
    const whole=k.wall(g,0,.058,0,r,r,.12,false,surface.steel),front=k.wall(g,0,.058,0,r,r,.12,true,surface.steel);
    k.ring(g,0,0,0,r,.014);k.ring(g,0,.12,0,r,.012);
    if(panLevel)k.cyl(g,surface.bright,0,-.007,0,r,.015);
    else{
      // The grating is a schematic of an aperture. Its pitch does not encode a calibrated opening.
      const coords:number[]=[],n=4+i;
      for(let j=1;j<n*2;j++){
        const a=r*(j/n-1),d=Math.sqrt(r*r-a*a);
        coords.push(-d,0,a,d,0,a,a,0,-d,a,0,d);
      }
      // A slender mesh gives the strainer a clear edge even on low-resolution headsets.
      for(let j=0;j<coords.length;j+=6){
        k.rod(g,surface.bright,[coords[j],.002,coords[j+2]],[coords[j+3],.002,coords[j+5]],.004);
      }
    }
    const pool=dots(g,'Fraksi '+(panLevel?'pan':openings[i]),28,colors[Math.min(i,colors.length-1)],false);
    return {g,whole,front,mass,pool};
  });
  const lid=group(shaker,'Tutup dan palang');k.cyl(lid,surface.bright,0,0,0,r,.028);
  k.box(lid,surface.accent,0,.04,0,1.02,.047,.075);
  for(const x of [-.48,.48])k.rod(root,surface.steel,[x,-.34,-.03],[x,.75,-.03],.019);
  const falling=dots(shaker,'Fraksi yang melewati jaring',28,'#cf9d60',false);
  const balance=group(root,'Perbandingan massa awal dan massa pulih',.56,-.35,0);
  const recovery=masses.reduce((a,b)=>a+b,0)/initial;
  k.box(balance,surface.bright,.005,.21,0,.055,.42,.07);
  k.box(balance,surface.accent,.095,.21*recovery,0,.055,.42*recovery,.07);
  return {focus:focusAt([0,.10,0],{stack:[0,.12,.06],shake:[0,.10,0],recover:[0,.09,.05],result:[0,.09,.05]}),
    pose(step,t,cut,example){
      const loaded=advance(step,t,1),running=step===2,progress=advance(step,t,2);
      const scaleUp=1+.43*(step===0?1-t:step>=3?advance(step,t,3):0);
      trays.forEach(({g,whole,front,mass,pool},i)=>{
        g.position.y=(rows-1-i)*dy*scaleUp;
        whole.visible=!cut;front.visible=cut;
        const fraction=(i===0?(1-progress)*loaded:0)+progress*mass/initial;
        // Zero rows stay empty, including the pan. An explicitly positive tiny amount retains one mark.
        const level=fraction>0?Math.max(1/pool.seeds.length,clamp(fraction)):0;
        deposit(pool,level,0,.015,.02,.29,.065,.033-i*.002);
        g.userData.massWhenRecovered=mass;
      });
      const left=1-progress;
      flowDots(falling,t,running&&left>.005?Math.sin(pi*t):0,
        [[0,(rows-1)*dy+.055,.04],[.035,dy+.10,.063],[-.02,.024,.045]],.017,.18);
      lid.position.set(0,(rows-1)*dy*scaleUp+.155+.23*(1-loaded),0);
      lid.visible=step<3&&!cut;
      shaker.position.x=running?.016*Math.sin(TAU*t*7):0;
      shaker.position.y=-.30+(running?.018*Math.sin(TAU*t*9):0);
      balance.visible=step>=4&&example==='deviation';
    }};
}
function dryingLoss(k:Kit,raw:Raw):Drawing{
  const {root,surface}=k;base(k,1.24,.88);
  k.box(root,surface.steel,0,-.41,0,.98,.19,.68);
  const dish=pan(k,root,0,-.255,0,.32);
  const powder=add(dish,new T.CylinderGeometry(.238,.253,1,36),material('#cfad78'),0,.04,0);
  const lid=group(root,'Kap pemanas',0,-.10,-.33);
  const cover=k.box(lid,surface.bright,0,.14,.31,.78,.12,.63);
  const grill=group(lid,'Elemen pemanas',0,.06,.32);
  const amber=material('#bd7746');
  [.15,.19,.23].forEach(rad=>k.ring(grill,0,0,0,rad,.010,amber));
  const hinge=k.cyl(root,surface.dark,0,-.085,-.32,.042,.80);hinge.rotation.z=pi/2;
  const lamp=k.box(root,surface.accent,.39,-.41,.35,.035,.03,.018);
  const rays=group(root,'Lintasan pemanasan');
  [-.16,-.05,.06,.17].forEach(x=>k.rod(rays,amber,[x,-.046,.02],[x,-.13,.02],.006));
  const initial=Number(raw.wet)-Number(raw.tare),residue=Number(raw.dry)-Number(raw.tare);
  return {focus:focusAt([0,-.10,.05],{tare:[0,-.23,0],heat:[0,.02,0],residue:[0,-.20,0]}),
    pose(step,t,cut,example){
      const loaded=advance(step,t,1),dry=advance(step,t,2),premature=step>=4&&example==='deviation';
      dish.position.x=lerp(-.51,0,advance(step,t,0));dish.position.y=-.255+.19*(1-advance(step,t,0));
      powder.visible=loaded>.005;const h=loaded*.083*lerp(1,residue/initial,premature?.46:dry);
      powder.scale.y=Math.max(.001,h);powder.position.y=.041+h/2;
      const closed=step===2?ramp(t,0,.17):step===3?1-ramp(t,.02,.44):premature?1:0;
      lid.rotation.x=-1.12*(1-closed);
      cover.visible=!cut||closed<.98;rays.visible=cut&&(step===2&&closed>.8||premature);
      lamp.visible=step===2||premature;
    }};
}
function dimensions(k:Kit):Drawing{
  const {root,surface}=k;const soft=material('#dcb983');
  // A horizontal caliper: jaw faces are normal to X. Turn the specimen to measure the second axis.
  k.box(root,surface.steel,0,.34,-.04,1.65,.15,.09);
  for(let i=0;i<26;i++)k.box(root,surface.dark,-.71+i*.055,.36,.009,.009,i%5?.036:.073,.009);
  const fixedX=-.43,r=.18,h=.14;
  k.box(root,surface.bright,fixedX-.038,.09,.01,.076,.53,.135);
  k.box(root,surface.bright,fixedX-.041,-.15,.018,.082,.11,.11);
  const moving=group(root,'Rahang geser');k.box(moving,surface.bright,.041,.09,.01,.082,.53,.135);
  k.box(moving,surface.dark,.12,.36,.026,.39,.23,.103);k.box(moving,surface.accent,.12,.37,.083,.26,.096,.017);
  const tabletUnit=tablet(root,r,h,soft);const stand=k.cyl(root,surface.dark,-.25,-.27,.02,.24,.05);
  return {focus:focusAt([-.22,-.07,.04],{zero:[-.34,.10,.02]}),
    pose(step,t,_cut,example){
      const d=advance(step,t,2),th=advance(step,t,3);
      const skew=step>=4&&example==='deviation'?.54:0;
      const contact=step===0?lerp(0,.62,smooth(t)):step===1?.62:step===2?lerp(.62,2*r+.012,d):lerp(2*r+.012,h+.015,th)+.19*Math.sin(pi*th);
      moving.position.x=fixedX+contact+skew*.18;
      const inPlace=advance(step,t,1);
      tabletUnit.visible=step>=1;tabletUnit.rotation.z=th*pi/2+skew;
      tabletUnit.position.set(fixedX+lerp(r,h/2,th)+.006,-.07+.36*(1-inPlace),.014+.21*(1-inPlace));
      stand.position.x=tabletUnit.position.x;stand.position.y=-.07-lerp(h/2,r,th)-.034;
    }};
}
function breaking(k:Kit):Drawing{
  const {root,surface}=k;base(k,1.53,.71);k.box(root,surface.steel,0,-.31,0,1.40,.30,.58);
  const fixed=-.38,r=.18,h=.092;
  k.box(root,surface.dark,fixed-.051,-.035,0,.102,.27,.26);
  const drive=k.box(root,surface.accent,.49,-.005,0,.29,.34,.38);
  const rod=k.cyl(root,surface.bright,0,-.035,0,.044,.25);rod.rotation.z=pi/2;
  const jaw=k.box(root,surface.bright,0,-.04,0,.07,.25,.25);
  const lid=group(root,'Pelindung uji',0,-.10,-.23),glass=windowMaterial();
  k.box(lid,glass,0,.32,.23,1.17,.016,.47);k.box(lid,glass,0,.16,.46,1.17,.32,.014);
  const mat=material('#dfb075'),whole=tablet(root,r,h,mat),l=tablet(root,r,h,mat,'left'),rr=tablet(root,r,h,mat,'right');
  return {focus:focusAt([-.16,-.10,.03],{guard:[0,.12,.03],load:[-.12,-.02,.03]}),
    pose(step,t,cut,example){
      const position=advance(step,t,0),load=advance(step,t,2),fracture=advance(step,t,3);
      const bad=step>=4&&example==='deviation',contact=fixed+2*r+.035;
      const x=lerp(.26,contact,load)+fracture*.12;
      jaw.position.x=x;const end=drive.position.x-.12;rod.position.x=(end+x)/2;rod.scale.y=end-x;
      const cx=fixed+r+.005,cy=-.10+.33*(1-position);
      whole.position.set(cx,cy,.12*(1-position));whole.visible=fracture<=.02||bad;
      whole.position.z+=bad?.18:0;
      l.visible=rr.visible=!whole.visible;
      l.position.set(cx-.018*fracture,cy,-.026*fracture);rr.position.set(cx+.034*fracture,cy,.065*fracture);
      rr.rotation.y=-fracture*.23;lid.rotation.x=-.94*(1-advance(step,t,1));lid.visible=!cut;
    }};
}

function friability(k:Kit):Drawing{
  const {root,surface}=k;base(k,1.77,.84);
  const cx=-.23,cy=.085,r=.415;
  k.box(root,surface.steel,cx,-.19,-.20,.18,.63,.19);
  const wheel=group(root,'Drum dan sirip',cx,cy,0);
  const barrel=k.wall(wheel,0,0,0,r,r,.24,false,windowMaterial());barrel.rotation.x=pi/2;
  for(const z of [-.12,.12]){const ring=k.ring(wheel,0,0,z,r,.017,surface.steel);ring.rotation.x=0;}
  const door=k.cyl(wheel,surface.bright,0,0,.128,.063,.023);door.rotation.x=pi/2;
  const front=add(wheel,new T.CircleGeometry(r*.97,40),windowMaterial(),0,0,.127);
  k.rod(wheel,surface.accent,[0,-r+.015,-.07],[.17,-r+.13,.07],.026);
  k.box(wheel,surface.bright,.100,-r+.078,0,.230,.025,.19).rotation.z=.55;
  const dish=pan(k,root,.57,-.35,.02,.23);
  const mat=material('#d7ad73'),specimens=Array.from({length:7},()=>tablet(root,.046,.036,mat));
  const dust=dots(root,'Debu lepas',20,'#ba925e',false);
  const pile=(i:number):Point=>[dish.position.x+(i%3-1)*.080,-.285+Math.floor(i/3)*.017,(Math.floor(i/3)-1)*.077];
  return {focus:focusAt([cx,cy,.045],{weigh:[.57,-.28,.02],dedust:[.54,-.27,.02],result:[.55,-.29,.02]}),
    pose(step,t,cut,example){
      const load=advance(step,t,1),run=step===2,recover=advance(step,t,3);
      wheel.rotation.z=run?TAU*t*2:0;front.visible=!cut;
      specimens.forEach((unit,i)=>{
        const [wx,wy,wz]=pile(i),bx=cx+(i%4-1.5)*.067,by=cy-r+.069+Math.floor(i/4)*.059,bz=((i%3)-1)*.054;
        let x=lerp(wx,bx,load),y=lerp(wy,by,load)+.41*Math.sin(pi*load),z=lerp(wz,bz,load);
        if(run){
          const phase=wrap(t*2-i*.017),theta=phase/.62*2.34,radius=r-.063-Math.floor(i/4)*.028;
          const x0=cx+Math.sin(2.34)*radius,y0=cy-Math.cos(2.34)*radius;
          const drop=ramp(phase,.62,1);
          if(phase<.62){x=cx+Math.sin(theta)*radius+(i%3-1)*.012;y=cy-Math.cos(theta)*radius;}
          else{x=lerp(x0,bx,drop);y=lerp(y0,by,drop*drop);}
        }
        unit.position.set(lerp(x,wx,recover),lerp(y,wy,recover)+.41*Math.sin(pi*recover),lerp(z,wz,recover));
        unit.rotation.set(.22*(i%3),0,run?t*TAU*2+i*.33:0);
      });
      const dirty=step>=4&&example==='deviation';
      deposit(dust,dirty?1:step===3?1-smooth(t):0,.57,-.303,.02,.18,.018,.012);
    }};
}
function capsuleMass(k:Kit):Drawing{
  const {root,surface}=k;base(k,1.75,.85);
  const unitRack=group(root,'Rak unit',-.59,-.29,0);
  k.box(unitRack,surface.accent,0,0,0,.35,.09,.35);
  for(const z of [-.09,.09])k.ring(unitRack,0,.054,z,.069,.01,surface.dark);
  pan(k,root,.49,-.30,0,.235);pan(k,root,-.07,-.34,0,.18);
  const shell=group(root,'Kapsul berpasangan'),halves=capsuleHalves(k,shell,.078);
  const residue=group(halves.body,'Sisa isi pada cangkang');
  k.cyl(residue,material('#c29355'),0,-.012,0,.065,.018);
  const falling=dots(root,'Isi dari unit yang dipisahkan',24,'#d5ae72',false);
  const collected=dots(root,'Isi terpisah',30,'#d5ae72',false);
  return {focus:focusAt([.01,.01,0],{identify:[-.56,-.14,0],gross:[.49,-.19,0],separate:[-.06,.04,0],shell:[.49,-.20,0],result:[.46,-.18,0]}),
    pose(step,t,cut,example){
      const weigh=advance(step,t,1),separate=advance(step,t,2),back=advance(step,t,3);
      const handoff=step===2?smooth(Math.min(1,t*3)):step>2?1:0;
      shell.position.set(lerp(lerp(lerp(-.59,.49,weigh),-.06,handoff),.49,back),
        lerp(lerp(lerp(-.08,-.19,weigh)+.22*Math.sin(pi*weigh),.15,handoff),-.19,back)+.15*Math.sin(pi*back),0);
      const open=step===2?ramp(t,.26,.65):step>2?1:0;
      halves.cap.position.set(lerp(0,-.13,open),lerp(0,.17,open)*(1-back),0);
      halves.body.position.set(.08*open,0,0);
      halves.body.rotation.z=step===2?pi*ramp(t,.49,.86):pi*(1-back)+back*pi/2;
      halves.cap.rotation.z=back*pi/2;shell.rotation.z=(1-handoff)*weigh*pi/2;
      const pouring=step===2?ramp(t,.52,.62)*(1-ramp(t,.87,.99)):0;
      flowDots(falling,t,pouring,[[.023,.145,0],[.015,-.01,0],[-.046,-.28,.013]],.012,.049);
      const bad=step>=4&&example==='deviation';
      deposit(collected,(bad?.75:1)*ramp(separate,.48,.97),-.06,-.286,0,.128,.050,.018);
      residue.visible=(cut&&step===2&&t<.62)||bad;
    }};
}
function inspection(k:Kit,form:Form):Drawing{
  const {root,surface}=k;base(k,1.72,.90);
  const tray=group(root,'Baki urutan unit',-.45,-.31,0);
  k.box(tray,surface.dark,0,0,0,.65,.074,.48);
  const mat=material('#dbc39a'),slots=[-.19,0,.19];
  slots.forEach((x,i)=>{
    k.ring(tray,x,.04,-.02,.073,.006,surface.bright);
    for(let j=0;j<=i;j++)k.box(tray,surface.bright,x-.014*i+.028*j,.041,.143,.013,.005,.034);
    if(i!==1){const ob=specimen(k,tray,form,.059,mat);ob.position.set(x,.058,-.02);}
  });
  const stageX=.32;
  k.cyl(root,surface.accent,stageX,-.24,0,.27,.068);
  k.rod(root,surface.steel,[.64,-.49,-.22],[.64,.48,-.22],.022);
  k.rod(root,surface.steel,[.64,.48,-.22],[.32,.48,-.03],.022);
  const hood=add(root,new T.CylinderGeometry(.060,.18,.11,32),surface.dark,.31,.42,-.03);
  const lens=k.cyl(root,material('#fff4be'),.31,.357,-.03,.161,.012);
  const holder=group(root,'Unit pada dudukan'),normal=specimen(k,holder,form,.148,mat);
  const defect=group(holder,'Contoh temuan');
  if(form==='capsule'){
    const halves=capsuleHalves(k,defect,.078);
    halves.cap.position.y=.033;defect.rotation.z=pi/2;
  }else tablet(defect,.148,.062,mat,'chip');
  return {focus:focusAt([.23,-.09,.07],{arrange:[-.46,-.18,0],light:[.31,.12,0],record:[-.38,-.16,.03]}),
    pose(step,t,_cut,example){
      const x0=tray.position.x;
      const center=step<2?0:step===2?ramp(t,0,.24):step===3?1-ramp(t,.25,.92):1;
      holder.position.set(lerp(x0,stageX,center),lerp(-.231,-.07,center)+.12*Math.sin(pi*center),-.02+.02*center);
      holder.rotation.x=.87*center;
      holder.rotation.z=step===2?TAU*ramp(t,.25,.95):step>=4?.44:0;
      holder.rotation.y=step===2?.40*Math.sin(t*pi):0;
      const bad=step>=4&&example==='deviation';normal.visible=!bad;defect.visible=bad;
      hood.rotation.z=step===1?.35*(1-t):0;lens.visible=step>1||step===1&&t>.45;
    }};
}

/** The optional sample form selects the existing teaching dataset. No row in a device ledger is read or written here. */
export function createPowderPhysical(station:PowderPhysicalId,form?:Form):Motion{
  const k=tools3D(),spec=METHODS[station],selectedForm=form&&spec.forms.includes(form)?form:spec.forms[0];
  const raw=exampleRaw(station,selectedForm);
  const factories:Record<PowderPhysicalId,()=>Drawing>={
    balance:()=>weighing(k,selectedForm),flow:()=>powderFlow(k,selectedForm,raw),
    density:()=>tappedDensity(k,selectedForm,raw),sieve:()=>analyticalSieve(k,raw),lod:()=>dryingLoss(k,raw),
    dimensions:()=>dimensions(k),breaking:()=>breaking(k),friability:()=>friability(k),
    capsule:()=>capsuleMass(k),visual:()=>inspection(k,selectedForm),
  };
  const view=factories[station](),steps=powderPhysicalLessons[station].stages.slice(1);
  k.root.name='Measurement05D.'+station;
  k.root.userData.sampleForm=selectedForm;
  k.root.userData.mode='illustration';
  return {root:k.root,focus:view.focus,update(stage,phase,cut,example){
    const time=clamp(phase)*steps.length;
    const index=stage==='overview'?Math.min(steps.length-1,Math.floor(time)):Math.max(0,steps.findIndex(s=>s.id===stage));
    const t=stage==='overview'?time-index:clamp(phase);
    view.pose(index,t,cut,example);
  }};
}
