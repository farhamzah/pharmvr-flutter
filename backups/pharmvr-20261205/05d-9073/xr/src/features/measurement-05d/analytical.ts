import * as T from 'three';
import {calculate, exampleRaw, type Form, type Result} from '../analytical-c/methods';
import type {Example, Motion} from '../mechanism-05c/types';
import {TAU, clamp, lerp, ramp, steel, tools3D} from '../particle-b02/ParticleStudioGeometry';
import type {AnalyticalId} from './analyticalLessons';

type V = [number, number, number];
type XY = {x:number; y:number};
type Phase = {step:string; u:number; cut:boolean; deviation:boolean};
type Lab = ReturnType<typeof labKit>;

function group(parent:T.Object3D, name:string, at:V = [0,0,0]){
  const g=new T.Group();
  g.name=name; g.position.set(...at); parent.add(g);
  return g;
}
function translucent(color:string, opacity:number){
  return new T.MeshStandardMaterial({color, transparent:true, opacity, roughness:.28, metalness:.04,
    side:T.DoubleSide, depthWrite:false});
}
function body(parent:T.Object3D, geometry:T.BufferGeometry, material:T.Material, at:V){
  const m=new T.Mesh(geometry,material); m.position.set(...at); parent.add(m); return m;
}
function label(parent:T.Object3D, text:string, at:V, width:number, height:number){
  const m=new T.MeshBasicMaterial({color:'#173e40',side:T.DoubleSide});
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas'); canvas.width=512; canvas.height=Math.round(512*height/width);
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.fillStyle='#173e40';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle='#fff9e9';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='600 '+Math.round(canvas.height*.64)+'px sans-serif';ctx.fillText(text,256,canvas.height*.52,492);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;m.color.set('white');m.map=map;
      m.addEventListener('dispose',()=>map.dispose());
    }
  }
  const mesh=body(parent,new T.PlaneGeometry(width,height),m,at);
  mesh.name='Etiket '+text;
  return mesh;
}
function labKit(){
  const kit=tools3D();
  return {...kit,glass:translucent('#bce4e6',.18),liquid:translucent('#68bdc6',.24),
    solid:steel('#ddad60',.02,.75),pink:steel('#b45878',.02,.64),blue:steel('#3867a0',.04,.47),
    light:steel('#e2bc4e',.01,.36),paper:steel('#e7efdf',.01,.68),
    bead:new T.SphereGeometry(1,16,10)};
}
function bead(l:Lab,p:T.Object3D,at:V,r:number,material:T.Material=l.solid){
  const dot=body(p,l.bead,material,at); dot.scale.setScalar(r); return dot;
}
function tube(l:Lab,p:T.Object3D,at:V,r:number,height:number){
  l.wall(p,...at,r,r,height,false,l.glass);
  l.ring(p,at[0],at[1]+height/2,at[2],r,.014);
  l.cyl(p,l.glass,at[0],at[1]-height/2,at[2],r,.018);
}
function bathVessel(l:Lab,p:T.Object3D,at:V,r:number,height:number,filled:number){
  const vessel=group(p,'Bejana media',at);
  const front=group(vessel,'Potongan virtual depan bejana');
  const wedge=Math.PI*.44;
  for(const [part,start,length] of [[vessel,wedge,TAU-2*wedge],[front,-wedge,2*wedge]] as const){
    body(part,new T.CylinderGeometry(r,r,height,40,1,true,start,length),l.glass,[0,0,0]);
    body(part,new T.CylinderGeometry(r*.985,r*.985,filled,40,1,false,start,length),l.liquid,[0,(filled-height)/2,0]);
  }
  l.ring(vessel,0,height/2,0,r,.016);
  l.ring(vessel,0,-height/2,0,r,.015);
  return front;
}
function vial(l:Lab,p:T.Object3D,x:number,z:number,caption:string){
  const v=group(p,caption,[x,0,z]);
  tube(l,v,[0,.20,0],.14,.34);
  l.cyl(v,l.surface.dark,0,.42,0,.105,.10);
  const content=l.cyl(v,l.liquid,0,.14,0,.128,.22);
  label(v,caption,[0,.17,.144],.25,.10);
  return {v,content};
}
function specimen(l:Lab,p:T.Object3D,form:Form,name:string){
  const unit=group(p,name);
  if(form==='capsule'){
    const shell=body(unit,new T.CapsuleGeometry(.061,.133,4,12),l.paper,[0,0,0]);
    shell.rotation.z=Math.PI/2;
    const cap=body(unit,new T.SphereGeometry(.063,16,12,0,TAU,0,Math.PI/2),l.pink,[-.060,0,0]);
    cap.rotation.z=Math.PI/2; l.cyl(unit,l.pink,-.035,0,0,.063,.052).rotation.z=Math.PI/2;
  }else if(form==='granule'){
    for(let i=0;i<20;i++){
      const a=i*2.4,r=.20*Math.sqrt((i+.5)/20);
      bead(l,unit,[Math.cos(a)*r,.03*(1-r/.21),Math.sin(a)*r],.027+(i%3)*.005);
    }
  }else{
    const tab=bead(l,unit,[0,0,0],.13);
    tab.scale.set(.14,.055,.095);
    l.rod(unit,l.paper,[-.085,.049,0],[.085,.049,0],.005);
  }
  return unit;
}
function housing(l:Lab,p:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number){
  l.box(p,l.surface.bright,x,y,z-d/2,w,h,.045);
  l.box(p,l.surface.steel,x-w/2,y,z,.046,h,d);
  l.box(p,l.surface.steel,x+w/2,y,z,.046,h,d);
  l.box(p,l.surface.dark,x,y-h/2,z,w,.055,d);
  return l.box(p,l.surface.bright,x,y,z+d/2,w,h,.045);
}
function motion(l:Lab, sequence:string[], foc:Record<string,V>, update:(p:Phase)=>void, fallback:V):Motion{
  l.root.name='Peraga '+sequence.join(' ');
  return {root:l.root,focus:stage=>foc[stage]??fallback,update(stage:string,phase:number,cut:boolean,example:Example){
    const t=clamp(phase)*sequence.length;
    const index=Math.min(sequence.length-1,Math.floor(t));
    const step=stage==='overview'?sequence[index]:stage;
    update({step,u:stage==='overview'?Math.min(1,t-index):clamp(phase),cut,deviation:example==='deviation'&&stage==='result'});
  }};
}
function disintegration(form:Form):Motion{
  const l=labKit(),p=l.root,Z=.06;
  l.box(p,l.surface.bright,-.09,-.80,0,2.12,.17,1.04);
  l.box(p,l.surface.accent,.85,-.02,-.23,.29,1.67,.36);
  l.box(p,l.surface.steel,.31,.79,-.22,1.36,.17,.42);
  const shaft=l.cyl(p,l.surface.bright,-.35,.54,Z,.032,.55);
  const vesselFront=bathVessel(l,p,[-.35,-.16,Z],.60,1.02,.81);
  const rack=group(p,'Basket-rack',[-.35,0,Z]);
  l.ring(rack,0,-.28,0,.47,.035);l.ring(rack,0,.28,0,.47,.040);
  for(const y of [-.28,.28])for(let j=0;j<6;j++){
    const a=j*TAU/6;
    l.rod(rack,l.surface.bright,[0,y,0],[.44*Math.cos(a),y,.44*Math.sin(a)],.014);
  }
  const units:T.Group[]=[],pieces:T.Group[]=[];
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6,x=.30*Math.cos(a),z=.30*Math.sin(a);
    tube(l,rack,[x,0,z],.13,.56);
    for(const offset of [-.066,0,.066]){
      const half=Math.sqrt(.126*.126-offset*offset);
      l.rod(rack,l.surface.steel,[x-half,-.276,z+offset],[x+half,-.276,z+offset],.006);
      l.rod(rack,l.surface.steel,[x+offset,-.275,z-half],[x+offset,-.275,z+half],.006);
    }
    if(i>=3)continue;
    const unit=specimen(l,rack,form==='capsule'?'capsule':'tablet','Unit '+(i+1));unit.position.set(x,-.207,z);units.push(unit);
    const chunks=group(rack,'Residu contoh '+(i+1),[x,-.251,z]);pieces.push(chunks);
    for(let j=0;j<6;j++){
      const rad=.080*Math.sqrt(j/6);
      bead(l,chunks,[rad*Math.cos(2.4*j),.002,rad*Math.sin(2.4*j)],.023-j*.001);
    }
  }
  label(p,'Keranjang uji',[.70,-.58,.255],.60,.13);
  const witness=group(p,'Unit awal pembanding',[.66,-.34,.16]);
  l.cyl(witness,l.paper,0,-.055,0,.19,.045);
  specimen(l,witness,form==='capsule'?'capsule':'tablet','Unit utuh');
  label(witness,'Awal',[0,-.10,.16],.31,.10);
  return motion(l,['medium','load','reciprocate','endpoint'],{medium:[-.35,-.18,.06],load:[-.32,.27,.20],reciprocate:[-.34,-.02,.06],endpoint:[-.28,-.31,.18],result:[-.28,-.31,.18]},({step,u,cut,deviation})=>{
    const working=step==='reciprocate'||step==='endpoint';
    rack.position.y=step==='medium'?.32:step==='load'?lerp(.32,.02,ramp(u,.70,1)):working?.047+.125*Math.cos(TAU*u):.035;
    shaft.position.y=(rack.position.y+.28+.80)/2;shaft.scale.y=.80-(rack.position.y+.28);
    vesselFront.visible=!cut;
    witness.visible=step==='endpoint'||step==='result';
    for(let i=0;i<units.length;i++){
      const unit=units[i],remain=deviation&&i===1;
      const breakup=step==='endpoint'?ramp(u,.10+i*.19,.54+i*.16):step==='result'?(remain?.20:1):0;
      unit.visible=step!=='medium'&&breakup<.93;
      unit.position.y=step==='load'?lerp(.58,-.207,ramp(u,i*.15,.44+i*.15)):-.207;
      unit.scale.setScalar(.88*(1-.78*breakup));
      pieces[i].visible=step==='endpoint'&&breakup>.10&&breakup<.95||step==='result'&&remain;
    }
  },[-.32,-.05,.10]);
}

function graph(l:Lab,p:T.Object3D,at:V,w:number,h:number,series:XY[],cal?:Result,sample?:XY){
  const holder=group(p,'Layar data',at),ink=l.surface.dark;
  l.box(holder,l.paper,0,0,0,w,h,.058);
  const left=-.41*w,base=-.29*h,width=.80*w,height=.63*h;
  l.rod(holder,ink,[left,base,.042],[left,base+height,.042],.009);
  l.rod(holder,ink,[left,base,.042],[left+width,base,.042],.009);
  const values=group(holder,'Titik dan garis dari dataset');
  const maxX=Math.max(1,...series.map(v=>v.x))*1.08;
  const maxY=Math.max(.01,...series.map(v=>v.y),sample?.y??0)*1.12;
  const xy=(x:number,y:number):V=>[left+width*x/maxX,base+height*y/maxY,.065];
  series.forEach(pt=>bead(l,values,xy(pt.x,pt.y),.024,l.blue));
  if(cal){
    const slope=cal.values.find(row=>row.label==='Kemiringan')!.value;
    const intercept=cal.values.find(row=>row.label==='Intersep')!.value;
    const lo=series[0].x,hi=series[series.length-1].x;
    l.rod(values,l.surface.accent,xy(lo,slope*lo+intercept),xy(hi,slope*hi+intercept),.009);
  }else series.slice(1).forEach((v,i)=>l.rod(values,l.surface.accent,xy(series[i].x,series[i].y),xy(v.x,v.y),.009));
  const unknown=sample?bead(l,values,xy(sample.x,sample.y),.036,l.pink):null;
  return {holder,values,unknown};
}
function dissolution(form:Form):Motion{
  const l=labKit(),p=l.root,source=form==='capsule'||form==='granule'?form:'tablet';
  const raw=exampleRaw('dissolution',source),result=calculate('dissolution',raw);
  const cx=-.49,cz=.06;
  l.box(p,l.surface.bright,0,-.79,0,2.86,.17,1.24);
  l.box(p,l.surface.steel,-1.13,.03,-.34,.15,1.70,.24);
  l.box(p,l.surface.dark,-.74,.83,-.15,1.03,.16,.58);
  const vesselFront=bathVessel(l,p,[cx,-.16,cz],.56,1.04,.88);
  const rotor=group(p,'Pengaduk dengan poros',[cx,0,cz]);
  l.cyl(rotor,l.surface.bright,0,.27,0,.027,1.08);
  const paddle=group(rotor,'Paddle');l.box(paddle,l.surface.bright,0,-.28,0,.45,.121,.043);
  const basket=group(rotor,'Basket rotasi',[0,-.29,0]);
  for(const y of [-.135,.135])l.ring(basket,0,y,0,.195,.017);
  for(let i=0;i<14;i++){
    const a=i/14*TAU, x=.19*Math.cos(a),z=.19*Math.sin(a);
    l.rod(basket,l.surface.steel,[x,-.135,z],[x,.135,z],.007);
  }
  for(const y of [-.065,0,.065])l.ring(basket,0,y,0,.193,.005);
  const examples=Object.fromEntries((['tablet','capsule','granule'] as const).map(f=>[f,specimen(l,p,f,'Sediaan '+f)]));
  const inset=group(p,'Pelepasan secara konseptual');
  for(let i=0;i<21;i++)bead(l,inset,[0,0,0],.018,l.blue);
  const cannula=group(p,'Kanula dan tabung sampling');
  l.line(cannula,l.surface.bright,[[-.11,-.21,.12],[-.11,.47,.12],[.01,.58,.12],[.22,.58,.16]],.017);
  l.line(cannula,l.surface.accent,[[.22,.58,.16],[.56,.60,.16],[.79,.48,.16],[.80,.03,.14]],.021);
  const collector=group(p,'Vial untuk satu waktu sampling',[.80,-.67,.14]);
  tube(l,collector,[0,.27,0],.14,.46);const collected=l.cyl(collector,l.liquid,0,.09,0,.133,.096);
  label(collector,'Alikuot',[0,.29,.15],.27,.09);
  const flow=group(p,'Arah alikuot');for(let i=0;i<4;i++)bead(l,flow,[0,0,0],.020,l.blue);
  const plot=graph(l,p,[.86,.30,-.24],1.02,.66,result.series!);
  label(plot.holder,'menit  /  % acuan',[0,-.26,.045],.85,.095);
  const pending=label(plot.holder,'Periksa ID vial',[0,.035,.086],.71,.15);
  const stages=['condition','paddle','basket','granules','aliquot','concentration'];
  return motion(l,stages,{condition:[cx,-.19,cz],paddle:[cx,-.35,cz],basket:[cx,-.26,cz],granules:[cx,-.52,cz],aliquot:[.24,.00,.15],concentration:[.80,.06,.15],result:[.82,.32,-.20]},({step,u,cut,deviation})=>{
    const type=step==='paddle'?'tablet':step==='basket'?'capsule':step==='granules'?'granule':source;
    const fitted=step!=='condition';const rotating=['paddle','basket','granules','aliquot','concentration'].includes(step);
    rotor.visible=fitted;rotor.rotation.y=rotating?u*TAU:0;basket.visible=type==='capsule';paddle.visible=!basket.visible;
    vesselFront.visible=!cut;
    for(const key of ['tablet','capsule','granule'] as const){
      const mesh=examples[key];mesh.visible=fitted&&type===key;
      const y=key==='capsule'?-.31:-.59;
      mesh.position.set(cx,rotating&&['paddle','basket','granules'].includes(step)?lerp(.48,y,ramp(u,0,.34)):y,cz);
    }
    inset.visible=rotating;
    inset.children.forEach((dot,i)=>{
      const a=i*2.4+TAU*u,s=(u+i/21)%1;
      dot.position.set(cx+Math.cos(a)*(.06+.37*s),-.47+.64*s,cz+Math.sin(a)*(.06+.37*s));
      dot.visible=step==='aliquot'||step==='concentration'||u>.3;
    });
    flow.visible=step==='aliquot';flow.children.forEach((o,i)=>o.position.set(.80,.02-((u+i/4)%1)*.28,.14));
    collected.visible=['aliquot','concentration','result'].includes(step);
    const fill=step==='aliquot'?u:1;collected.scale.y=.02+.22*fill;collected.position.y=.05+collected.scale.y/2;
    plot.holder.visible=step==='concentration'||step==='result';plot.values.visible=!deviation;pending.visible=deviation;
  },[cx,-.16,cz]);
}

function calibration(l:Lab,p:T.Object3D,id:'hplc'|'uv',at:V,w:number,h:number){
  const raw=exampleRaw(id,'dispersion'),result=calculate(id,raw);
  const blankCorrected=Number(raw.sampleSignal)-Number(raw.blank);
  const source=result.values.find(row=>row.label==='Konsentrasi preparasi asal')!.value;
  const plot=graph(l,p,at,w,h,result.series!,result,{x:source/Number(raw.dilution),y:blankCorrected});
  label(plot.holder,id==='uv'?'µg/mL  /  absorbansi':'µg/mL  /  area',[0,-h*.41,.05],w*.90,h*.17);
  return plot;
}

// This unscaled drawing shows how two bands might produce two peaks. The training dataset has no time series.
function schematicTrace(l:Lab,p:T.Object3D,at:V,w:number,h:number){
  const board=group(p,'Kromatogram ilustratif',at);
  l.box(board,l.paper,0,0,0,w,h,.06);
  const start=-w*.43,bottom=-h*.22;
  l.rod(board,l.surface.dark,[start,bottom,.043],[start,h*.37,.043],.008);
  l.rod(board,l.surface.dark,[start,bottom,.043],[w*.43,bottom,.043],.008);
  const stroke:V[]=[[0,0],[.11,.006],[.18,.04],[.23,.25],[.27,.88],[.31,.54],[.36,.09],[.42,.01],
    [.49,.02],[.54,.15],[.61,.65],[.65,.42],[.72,.08],[.82,.01],[1,0]].map(([x,y])=>[start+x*w*.86,bottom+y*h*.58,.058]);
  const segments=stroke.slice(1).map((pt,i)=>l.rod(board,l.pink,stroke[i],pt,.012));
  label(board,'Ilustrasi tanpa skala',[0,-h*.38,.05],w*.94,h*.21);
  return {board,segments};
}
function hplc():Motion{
  const l=labKit(),p=l.root;
  l.box(p,l.surface.dark,0,-.80,0,3.86,.16,1.16);
  const reservoir=group(p,'Reservoir fase gerak',[-1.53,.09,-.08]);
  tube(l,reservoir,[0,.26,0],.22,.58);
  l.cyl(reservoir,l.liquid,0,.18,0,.207,.37);l.cyl(reservoir,l.surface.dark,0,.59,0,.135,.085);
  label(reservoir,'Fase gerak',[0,.16,.226],.37,.10);
  const pumpFront=housing(l,p,-1.42,-.43,0,.70,.54,.55);
  const piston=group(p,'Piston pompa',[-1.43,-.43,.08]);
  l.cyl(piston,l.surface.steel,0,0,0,.07,.31).rotation.z=Math.PI/2;
  l.cyl(piston,l.surface.accent,.12,0,0,.09,.06).rotation.z=Math.PI/2;
  label(p,'Pompa',[-1.42,-.68,.32],.53,.11);
  const injector=group(p,'Injektor');
  l.box(injector,l.surface.bright,-.80,-.20,-.25,.42,.93,.12);
  l.box(injector,l.surface.steel,-.80,.33,-.03,.49,.10,.53);
  const needle=l.cyl(injector,l.surface.steel,-.79,.16,.16,.012,.31);
  const valve=l.cyl(injector,l.surface.accent,-.72,-.30,.22,.115,.08);valve.rotation.x=Math.PI/2;
  const sampleRack=group(p,'Vial blanko standar sampel',[-.66,-.705,.27]);
  const vials=[-.27,0,.27].map((x,i)=>vial(l,sampleRack,x,0,['Bl','Std','Smp'][i]));
  const column=group(p,'Kolom dengan fase diam',[.06,.08,-.025]);
  const bodyCover=l.cyl(column,l.surface.bright,0,0,0,.141,1.21);bodyCover.rotation.z=Math.PI/2;
  const columnGlass=body(column,new T.CylinderGeometry(.145,.145,1.19,32,1,true),l.glass,[0,0,0]);columnGlass.rotation.z=Math.PI/2;
  for(const x of [-.63,.63])l.cyl(column,l.surface.dark,x,0,0,.107,.085).rotation.z=Math.PI/2;
  for(let j=0;j<3;j++)for(let i=0;i<12;i++)bead(l,column,[-.52+.093*i+(j%2)*.025,.045*(j-1),-.056],.041,l.paper);
  l.box(p,l.surface.steel,0,-.34,-.10,.17,.75,.11);
  label(p,'Kolom',[.06,-.21,.02],.56,.105);
  const upstream=new T.CatmullRomCurve3([[-1.53,.57,-.08],[-1.68,.74,-.08],[-1.77,.38,-.07],[-1.76,-.4,.10],[-1.55,-.43,.10]].map(a=>new T.Vector3(...a as V)));
  body(p,new T.TubeGeometry(upstream,30,.021,8,false),l.surface.accent,[0,0,0]);
  l.line(p,l.surface.accent,[[-1.27,-.43,.12],[-1.12,-.41,.14],[-1.07,-.28,.20],[-.74,-.30,.22]],.022);
  l.line(p,l.surface.steel,[[-.72,-.30,.22],[-.59,-.22,.25],[-.51,-.12,.15],[-.59,.08,-.025]],.023);
  const detector=group(p,'Detektor dan sel alir',[.99,-.005,.0]);
  const detCover=housing(l,detector,0,.0,-.015,.51,.40,.38);
  l.cyl(detector,l.glass,0,.04,.028,.053,.30).rotation.z=Math.PI/2;
  l.box(detector,l.light,0,.145,.028,.055,.071,.066);
  l.box(detector,l.blue,0,-.082,.028,.095,.069,.085);
  label(detector,'Detektor',[0,-.19,.21],.47,.10);
  l.line(p,l.surface.accent,[[.69,.08,-.025],[.75,.08,-.025],[.79,.035,.025],[.87,.035,.025]],.021);
  const waste=group(p,'Penampung limbah',[1.53,-.69,.018]);tube(l,waste,[0,.25,0],.16,.42);
  l.cyl(waste,l.glass,0,.18,0,.15,.27);l.cyl(waste,l.surface.dark,0,.50,0,.12,.045);
  l.line(p,l.surface.accent,[[1.13,.035,.025],[1.37,.036,.025],[1.52,.024,.025],[1.53,-.20,.025]],.022);
  label(waste,'Limbah',[0,.24,.17],.27,.092);
  const display=group(p,'Keluaran data',[1.16,.32,-.33]);
  l.rod(p,l.surface.dark,[1.13,.16,-.12],[1.16,.30,-.335],.025);
  const trace=schematicTrace(l,display,[0,.29,0],1.07,.55);
  const plot=calibration(l,display,'hplc',[0,.29,0],1.07,.55);
  const flag=label(display,'Periksa ID vial',[0,.15,.089],.73,.11);
  const bandA=bead(l,p,[0,0,0],.080,l.pink);
  const bandB=bead(l,p,[0,0,0],.065,l.blue);
  const pumpMarker=bead(l,p,[0,0,0],.041,l.blue);
  const timeline=['pump','inject','column','detect','calibrate'];
  return motion(l,timeline,{pump:[-1.50,-.22,.05],inject:[-.74,-.10,.19],column:[.06,.08,.02],detect:[1.0,.1,.02],calibrate:[1.10,.56,-.30],result:[1.1,.56,-.30]},({step,u,cut,deviation})=>{
    pumpFront.visible=!cut;detCover.visible=!cut;
    bodyCover.visible=!cut;columnGlass.visible=cut;
    piston.position.x=-1.43+.067*Math.cos(TAU*u);pumpMarker.visible=step==='pump';
    if(pumpMarker.visible)upstream.getPointAt(u,pumpMarker.position);
    const vialIndex=step==='inject'?Math.min(2,Math.floor(3*u)):2;
    needle.position.x=-.66+[-.27,0,.27][vialIndex];
    needle.position.y=step==='inject'?.16-.31*Math.sin(Math.PI*((u*3)%1)):.16;
    vials.forEach((v,i)=>{v.content.material=i===0?l.glass:i===1?l.liquid:l.pink;});
    const separating=step==='column'||step==='detect';
    for(const [i,marker] of [bandA,bandB].entries()){
      marker.visible=separating;
      const distance=step==='column'?clamp(u*(i===0?1.48:.96)):clamp((i===0?.83:.64)+u*(i===0?.59:.60));
      marker.position.set(lerp(-.53,1.10,distance),lerp(.08,.035,ramp(distance,.71,.90)),.05+(i===0?.024:-.024));
      marker.scale.set(.066,.061,.045);if(!cut&&marker.position.x<.69)marker.visible=false;
    }
    const isCalibration=step==='calibrate'||step==='result';
    trace.board.visible=step==='detect';trace.segments.forEach((segment,i)=>{segment.visible=i<trace.segments.length*u+1;});
    plot.holder.visible=isCalibration;plot.values.visible=true;
    if(plot.unknown)plot.unknown.visible=step==='result'&&!deviation;
    flag.visible=deviation;sampleRack.rotation.y=deviation?.25:0;
  },[.02,.035,.02]);
}
function uv():Motion{
  const l=labKit(),p=l.root;
  l.box(p,l.surface.steel,0,-.66,-.02,3.28,.22,.88);
  const sourceCover=housing(l,p,-1.00,-.14,-.08,.79,.75,.58);
  const sampleCover=housing(l,p,.42,-.12,-.06,.56,.73,.57);
  const detCover=housing(l,p,1.15,-.14,-.08,.46,.72,.54);
  const lamp=bead(l,p,[-1.23,-.11,.05],.108,l.light);
  l.cyl(p,l.surface.steel,-1.23,-.23,.05,.063,.14);
  // The grating and exit slit explain the selected optical path. The colours denote paths only.
  const grating=group(p,'Pemilih panjang gelombang',[-.87,-.1,.06]);
  l.box(grating,l.surface.bright,0,0,0,.068,.32,.28);
  for(let i=0;i<6;i++)l.box(grating,l.surface.dark,.037,-.126+i*.051,.0,.008,.015,.26);
  const slit=group(p,'Celah keluar',[-.45,-.11,.10]);
  l.box(slit,l.surface.dark,0,.105,0,.052,.16,.28);l.box(slit,l.surface.dark,0,-.105,0,.052,.16,.28);
  const blank=group(p,'Kuvet blanko'),sample=group(p,'Kuvet sampel');
  for(const [i,c] of [blank,sample].entries()){
    const rear=l.box(c,l.glass,0,.22,-.099,.23,.43,.016);
    const face=l.box(c,l.glass,0,.22,.099,.23,.43,.016);
    for(const x of [-.113,.113])l.box(c,l.glass,x,.22,0,.015,.43,.214);
    l.box(c,l.glass,0,.015,0,.236,.03,.215);
    l.box(c,i===0?l.liquid:translucent('#718eab',.34),0,.16,0,.209,.28,.186);
    const rim=l.box(c,l.surface.bright,0,.444,0,.23,.018,.014);rim.position.z=-.104;
    label(c,i===0?'Blanko':'Larutan',[0,.42,.114],.24,.065);
    rear.name='Dinding kuvet';face.name='Jendela kuvet';
  }
  const receiver=group(p,'Detektor optik',[1.14,-.11,.08]);
  l.cyl(receiver,l.surface.dark,0,0,0,.118,.12).rotation.z=Math.PI/2;
  l.cyl(receiver,l.blue,-.067,0,0,.087,.018).rotation.z=Math.PI/2;
  const beam=group(p,'Berkas ilustratif');
  l.rod(beam,l.light,[-1.15,-.11,.068],[-.89,-.11,.070],.020);
  for(let i=0;i<3;i++){
    const tone=[l.blue,l.light,l.pink][i];
    l.rod(beam,tone,[-.84,-.11,.078],[-.47,-.11+.064*(i-1),.10],.010);
  }
  l.rod(beam,l.blue,[-.43,-.11,.10],[.31,-.11,.08],.017);
  l.rod(beam,l.blue,[.31,-.11,.08],[.54,-.11,.08],.013);
  l.rod(beam,l.blue,[.54,-.11,.08],[1.07,-.11,.08],.011);
  const carrier=bead(l,p,[0,0,0],.029,l.paper);
  const bubbles=group(sample,'Gelembung pada lintasan');
  for(const [x,y,r] of [[.025,.19,.04],[-.025,.23,.024],[.015,.265,.019]])bead(l,bubbles,[x,y,.065],r,l.paper);
  const plot=calibration(l,p,'uv',[.80,.65,-.17],1.29,.64);
  const status=label(p,'Cek kuvet',[.80,.47,-.085],.58,.115);
  label(p,'Sumber / pemilih λ',[-.94,-.51,.26],.78,.12);
  label(p,'Kuvet',[.43,-.51,.26],.42,.12);
  label(p,'Detektor',[1.15,-.51,.26],.46,.12);
  const timeline=['wavelength','blank','standards','sample','detect'];
  return motion(l,timeline,{wavelength:[-.76,-.11,.09],blank:[.42,-.10,.14],standards:[.76,.54,-.11],sample:[.42,-.10,.14],detect:[.99,-.085,.09],result:[.77,.43,-.12]},({step,u,cut,deviation})=>{
    sourceCover.visible=!cut;sampleCover.visible=!cut;detCover.visible=!cut;
    lamp.scale.setScalar(.108);grating.rotation.y=step==='wavelength'?-.32+.22*Math.cos(TAU*u):-.28;
    const blankRun=step==='blank'||step==='wavelength';
    const dropping=step==='blank'||step==='sample'||step==='standards';
    const fall=dropping?.27*(1-ramp(u,0,.38)):0;
    blank.position.set(blankRun?.42:-.05,-.32+(blankRun?fall:0),blankRun?.08:.36);
    sample.position.set(blankRun?-.05:.42,-.32+(blankRun?0:fall),blankRun?.36:.08);
    bubbles.visible=deviation;
    carrier.position.set(lerp(-.42,1.065,u),-.11,.09);
    carrier.visible=cut;beam.visible=cut;plot.holder.visible=step==='standards'||step==='result';
    if(plot.unknown)plot.unknown.visible=step==='result'&&!deviation;
    status.visible=deviation;
  },[-.05,-.11,.08]);
}

export function createAnalytical(station:AnalyticalId,form:Form='tablet'):Motion{
  switch(station){
    case 'disintegration':return disintegration(form);
    case 'dissolution':return dissolution(form);
    case 'hplc':return hplc();
    case 'uv':return uv();
  }
}
