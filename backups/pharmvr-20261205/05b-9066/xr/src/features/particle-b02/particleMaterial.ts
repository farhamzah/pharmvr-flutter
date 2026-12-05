import * as T from 'three';
import type {Material,Station,Transfer} from './experiment';
import type {makeStation} from './models';

export type ParticleMaterialSnapshot={
  loaded:boolean;running:boolean;paused:boolean;time:number;
  source:Material|null;result:Transfer|null;litres:number;binderGrams:number;cutaway:boolean;
};
type Phase='empty'|'loaded'|'running'|'paused'|'collected';
type Batch={mesh:T.InstancedMesh;used:number};
type Drawing={
  before:Batch;after:Batch;cues:Batch;ribbon:Batch;
  displayedFractions:number[]|null;
  grain:(batch:Batch,x:number,y:number,z:number,sx:number,sy:number,sz:number,yaw?:number,pitch?:number)=>void;
  bed:(x:number,bottom:number,z:number,lowerRadius:number,upperRadius:number,height:number,colour:number,cut:boolean)=>void;
};
const TAU=Math.PI*2;
const palette={powder:0xe1c79a,wet:0xb67d45,sized:0xc39256,partial:0xc5a26d,dry:0xd6bd8e,liquid:0x649cb2,air:0x81cbd2,ribbon:0xc49a60};
const noPick=()=>{};
const unit=(n:number)=>n-Math.floor(n);
const seed=(i:number,axis=1)=>unit((i+1)*(axis===1?.61803398875:axis===2?.41421356237:.73205080757));
const clamp=(v:number,a:number,b:number)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):a;
const blend=(a:number,b:number,t:number)=>a+(b-a)*t;
function sourceColour(source:Material|null){
  if(source?.condition==='granul basah')return palette.wet;
  if(source?.condition==='granul basah tersizing')return palette.sized;
  if(source?.condition==='kering parsial')return palette.partial;
  if(source?.condition==='pita kompak')return palette.ribbon;
  if(source?.condition==='granul endpoint lokal'||source?.condition==='granul hasil mill')return palette.dry;
  return palette.powder;
}
function mound(d:Drawing,batch:Batch,count:number,x:number,bottom:number,z:number,radius:number,height:number,size:number){
  for(let i=0;i<count;i++){
    const f=Math.sqrt((i+.5)/count),a=TAU*seed(i),k=size*(.76+.40*seed(i,2));
    d.grain(batch,x+radius*f*Math.cos(a),bottom+height*(1-f*f),z+radius*f*Math.sin(a),k*1.24,k*.78,k, a);
  }
}
function hsg(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  const x=.175,b=.965,r=.14;
  if(result){
    d.bed(x,.813,.219,.050,.058,.032,palette.wet,s.cutaway);
    mound(d,d.after,36,x,.844,.219,.056,.016,.005);
    return;
  }
  const volume=clamp(s.litres,.15,8);
  const height=volume/1000/(Math.PI*.15**2);
  d.bed(x,b+.007,0,r,r,height,s.running&&s.binderGrams>0?palette.sized:palette.powder,s.cutaway);
  const surface=b+.008+height,clock=s.time;
  for(let i=0;i<60;i++){
    const f=Math.sqrt((i+.5)/60),a=TAU*seed(i)+(s.running?clock*1.47*(1.05-f*.23):0);
    const wet=s.running&&s.binderGrams>0&&i%3!==0;
    const radius=f*(r-.01),sweep=s.running?.007*Math.sin(3*a+clock*.8):0;
    const size=(wet?.0057:.0035)*(.8+.40*seed(i,2));
    const px=x+radius*Math.cos(a),py=surface+sweep+.003,pz=radius*Math.sin(a);
    d.grain(wet?d.after:d.before,px,py,pz,size*1.32,size*.87,size,a,wet?.22:0);
    if(wet)d.grain(d.after,px+size*.87*Math.cos(a+.8),py+size*.42,pz+size*.87*Math.sin(a+.8),size*.84,size*.71,size*.76,a+.8);
  }
  if(s.running&&s.binderGrams>0){
    const bottom=Math.min(surface+.002,1.103),top=1.135;
    for(let i=0;i<9;i++){
      const fall=unit(i/9+clock*1.5);
      d.grain(d.cues,x-.060+.003*Math.sin(i),blend(top,bottom,fall),.002*Math.cos(i),.0020,.005,.0020);
    }
  }
}
function conical(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  const x=.17,h=.69,y=h+.465;
  if(result){
    d.bed(x,h+.022,.013,.072,.078,.055,palette.sized,s.cutaway);
    mound(d,d.after,54,x,h+.076,.013,.074,.016,.0037);
    return;
  }
  d.bed(x,y+.135,0,.05,.111,.101,palette.wet,s.cutaway);
  mound(d,d.before,36,x,y+.236,0,.103,.015,.007);
  if(!s.running)return;
  for(let i=0;i<38;i++){
    const t=unit(i/38+s.time*.61),a=TAU*seed(i)+s.time*1.6;
    if(t<.54){
      const v=t/.54,r=blend(.032,.092,Math.sin(Math.PI*v))*(.65+.35*seed(i,2));
      d.grain(d.before,x+r*Math.cos(a),blend(y+.141,y-.020,v),r*Math.sin(a),.0068,.005,.006,a);
    }else{
      const v=(t-.54)/.46,r=blend(.094,.023,Math.min(1,v*1.9))*(.80+.20*seed(i,2));
      d.grain(d.after,x+r*Math.cos(a),blend(y-.024,h+.216,v),r*Math.sin(a),.0037,.0030,.0031,a);
    }
  }
}
function fbd(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  const x=-.19,b=.652,lower=.087;
  // Geometric drawing of the existing development bowl from the caller's volume.
  const slope=(.158-.088)/.30;
  const litres=clamp(s.litres,.1,12);
  const height=clamp((Math.cbrt(.088**3+3*slope*litres/1000/Math.PI)-.088)/slope,.013,.275);
  const r=lower+slope*height;
  const colour=result?(result.condition==='granul endpoint lokal'?palette.dry:palette.partial):sourceColour(s.source);
  d.bed(x,b,0,lower,r,height,colour,s.cutaway);
  const batch=result?d.after:d.before;
  for(let i=0;i<72;i++){
    const f=Math.sqrt((i+.5)/72),az=TAU*seed(i);
    const lift=!result&&s.running?Math.sin(s.time*(1.5+seed(i,2)*.7)+seed(i,3)*Math.PI)**2:0;
    const radius=f*(r-.007)*(1+.09*lift),a=az+.20*lift*Math.sin(i);
    const sz=(.0039+.0026*seed(i,3));
    d.grain(batch,x+radius*Math.cos(a),b+height+.002+lift*(.035+seed(i,2)*.058),radius*Math.sin(a),sz*1.16,sz*.9,sz,a);
  }
  if(s.running&&!result){
    for(let i=0;i<12;i++){
      const az=i*TAU/12,radius=.072*(.58+.40*seed(i));
      const t=unit(s.time*.65+seed(i,2));
      d.grain(d.cues,x+Math.cos(az)*radius,b+.008+t*(height+.115),Math.sin(az)*radius,.0048,.011,.0048);
    }
  }
}
function compactor(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  if(result){
    for(let i=0;i<12;i++){
      const a=TAU*seed(i),r=.063*Math.sqrt((i+.5)/12);
      d.grain(d.ribbon,.226+r*Math.cos(a),.503+.003*(i%4),.19+r*Math.sin(a),.023,.0019,.013,a,.05*Math.sin(a));
    }
    return;
  }
  d.bed(.002,1.218,-.03,.045,.102,.151,palette.powder,s.cutaway);
  mound(d,d.before,33,.002,1.369,-.03,.097,.012,.0043);
  if(!s.running)return;
  // Follow the feed throat and the native rolls' nip from right to left.
  for(let i=0;i<44;i++){
    const t=unit(i/44+s.time*.43),w=(seed(i)-.5),depth=(seed(i,2)-.5);
    let x:number,y:number,z:number,thickness=.003;
    if(t<.20){
      const k=t/.20;x=.002+w*.032;y=blend(1.243,1.106,k);z=-.03+depth*.032;
    }else if(t<.53){
      const k=(t-.20)/.33;x=blend(.002,.225,k);y=1.106+w*.038;z=-.03+depth*.037;
    }else if(t<.78){
      const k=(t-.53)/.25;x=blend(.225,.310,k);y=blend(1.106,.979,k);z=blend(-.03,.09,k)+depth*.036;
    }else{
      const k=(t-.78)/.22;x=blend(.310,.226,k);y=blend(.979,.961,k)+w*.012*(1-k);z=.09+depth*.042;
      thickness=blend(.003,.0007,k);
    }
    d.grain(d.before,x,y,z,.0043,thickness,.0042);
  }
  for(let i=0;i<11;i++){
    const t=unit(i/11+s.time*.48),side=(seed(i)-.5)*.025;
    let x:number,y:number,z:number,halfLength:number,halfThick:number,pitch=0;
    if(t<.29){
      const k=t/.29;x=blend(.226,.148,k);y=.961;z=.09+side;halfLength=.008;halfThick=blend(.00075,.0018,k);
    }else if(t<.64){
      const k=(t-.29)/.35;x=.148+.058*k*k;y=blend(.961,.777,k);z=blend(.09,.102,k)+side;
      halfLength=.009;halfThick=.002;pitch=.35*k;
    }else{
      const k=(t-.64)/.36;x=blend(.206,.226,k);z=blend(.102,.238,k)+side;
      y=k<.82?blend(.777,.749,k/.82):blend(.749,.660,(k-.82)/.18);halfLength=.010;halfThick=.002;pitch=.25;
    }
    d.grain(d.ribbon,x,y,z,halfLength,halfThick,.014,0,pitch);
  }
}
function hammer(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  const x=.17,y=1.015;
  if(result){
    d.bed(x,.585,.013,.075,.081,.045,palette.dry,s.cutaway);
    mound(d,d.after,54,x,.630,.013,.077,.018,.0039);
    return;
  }
  const ribbons=s.source?.condition==='pita kompak';
  if(ribbons){
    for(let i=0;i<10;i++){
      const a=TAU*seed(i),r=.075*Math.sqrt((i+.5)/10);
      d.grain(d.ribbon,x+r*Math.cos(a),1.344+.008*Math.cos(a),r*Math.sin(a),.016,.002,.011,a,a*.035);
    }
  }else{
    d.bed(x,1.19,0,.048,.099,.155,sourceColour(s.source),s.cutaway);
    mound(d,d.before,40,x,1.345,0,.088,.012,.0053);
  }
  if(!s.running)return;
  for(let i=0;i<9;i++){
    const t=unit(i/9+s.time*.67),a=seed(i)*TAU;
    const spread=blend(.042,.020,t);
    d.grain(ribbons?d.ribbon:d.before,x+spread*Math.cos(a),blend(1.326,y+.06,t),.018+spread*Math.sin(a),
      ribbons?.015:.0052,ribbons?.0018:.0045,ribbons?.009:.005,a,t*.49);
  }
  for(let i=0;i<49;i++){
    const t=unit(i/49+s.time*.72),a=seed(i)*TAU;
    let px:number,py:number,pz:number;
    if(t<.60){
      const k=t/.60,az=blend(.33,1.49*Math.PI,k),r=(.094+.021*seed(i,2));
      px=x+r*Math.cos(az);py=y+r*Math.sin(az);pz=.065+.015*Math.sin(a);
    }else{
      const k=(t-.60)/.40,r=blend(.030,.017,k);px=x+r*Math.cos(a);py=blend(y-.115,.758,k);pz=blend(.065,.013,k)+r*Math.sin(a);
    }
    const radius=blend(.0047,.0028,t);
    d.grain(d.after,px,py,pz,radius*1.14,radius*.85,radius,a);
  }
}
function sieve(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null){
  if(result){
    if(result.fractions?.length!==3)return;
    const sum=result.fractions.reduce((a,b)=>a+b,0);
    const heights=[1.237,1.175,1.048];
    d.displayedFractions=result.fractions.map((grams,index)=>{
      const count=grams>0&&sum>0?Math.max(1,Math.round(56*grams/sum)):0;
      if(count)mound(d,d.after,count,0,heights[index],0,.079,.015,.0051-index*.00085);
      return count;
    });
    return;
  }
  const shift=s.running?.003*Math.sin(s.time*36):0;
  const size=s.source?.condition==='premiks'?.0031:.0049;
  if(!s.running){mound(d,d.before,50,0,1.260,0,.082,.014,size);return;}
  for(let i=0;i<65;i++){
    const t=unit(i/65+s.time*.38),a=TAU*seed(i)+.045*Math.sin(s.time*36);
    const r=.082*Math.sqrt(seed(i,2)),y=blend(1.269,1.060,t)+shift;
    const k=size*blend(1,.68,t);
    d.grain(d.before,r*Math.cos(a),y,r*Math.sin(a),k*1.14,k*.85,k,a);
  }
}
const stationDrawings:Partial<Record<Station,(d:Drawing,s:ParticleMaterialSnapshot,result:Transfer|null)=>void>>={
  hsg,cw:conical,fbd,bt:compactor,hw:hammer,as:sieve,
};

export function createParticleMaterial(station:Station,model:ReturnType<typeof makeStation>){
  const root=new T.Group();root.name='Particle.MaterialFlow.'+station;root.visible=false;
  const draw=stationDrawings[station];
  const colourForResult=(result:Transfer|null)=>result?.condition==='granul endpoint lokal'?palette.dry:
    result?.condition==='kering parsial'?palette.partial:station==='hsg'?palette.wet:station==='cw'?palette.sized:palette.dry;
  function finish(colour:number,flat=false){return new T.MeshStandardMaterial({color:colour,flatShading:flat,roughness:.89,metalness:0});}
  const powder=finish(palette.powder,true),processed=finish(colourForResult(null),true);
  const fluid=finish(station==='fbd'?palette.air:palette.liquid),strip=finish(palette.ribbon),bedMat=finish(palette.powder);
  const geometry=new T.IcosahedronGeometry(1,0);
  const cueGeometry=station==='fbd'?new T.ConeGeometry(.82,2,6):new T.IcosahedronGeometry(1,0);
  const ribbonGeometry=new T.BoxGeometry(2,2,2);
  function batch(label:string,geom:T.BufferGeometry,mat:T.Material,count:number):Batch{
    const mesh=new T.InstancedMesh(geom,mat,count);
    mesh.name=label;mesh.count=0;mesh.visible=false;mesh.frustumCulled=false;mesh.raycast=noPick;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(mesh);return {mesh,used:0};
  }
  const before=batch('Bahan awal',geometry,powder,90),after=batch('Bahan dalam proses dan hasil',geometry,processed,96);
  const cues=batch(station==='fbd'?'Arah udara ilustratif':'Tetes bahan pengikat',cueGeometry,fluid,18);
  const ribbon=batch('Pita kompak',ribbonGeometry,strip,20);
  const beds=[new T.CylinderGeometry(1,1,1,28),new T.CylinderGeometry(1,1,1,28,1,false,.92,TAU-1.84)].map(g=>{
    const mesh=new T.Mesh(g,bedMat);mesh.name='Hamparan bahan';mesh.scale.setScalar(.001);mesh.visible=false;mesh.raycast=noPick;root.add(mesh);
    return {mesh,original:g.attributes.position.array.slice(),top:-1,bottom:-1};
  });
  const pose=new T.Object3D();
  const d:Drawing={before,after,cues,ribbon,displayedFractions:null,
    grain(target,x,y,z,sx,sy,sz,yaw=0,pitch=0){
      pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,0);pose.scale.set(sx,sy,sz);pose.updateMatrix();
      target.mesh.setMatrixAt(target.used++,pose.matrix);
    },
    bed(x,y,z,low,high,height,colour,cut){
      const layer=beds[cut?1:0],{mesh,original}=layer;
      if(layer.top!==high||layer.bottom!==low){
        const attr=mesh.geometry.attributes.position;
        for(let i=0;i<attr.count;i++){
          const j=i*3,r=original[j+1]>0?high:low;
          attr.setXYZ(i,original[j]*r,original[j+1],original[j+2]*r);
        }
        attr.needsUpdate=true;mesh.geometry.computeBoundingSphere();
        layer.top=high;layer.bottom=low;
      }
      mesh.position.set(x,y+height*.5,z);mesh.scale.set(1,height,1);bedMat.color.setHex(colour);mesh.visible=true;
    },
  };
  Object.assign(root.userData,{station,phase:'empty',sourceId:null,sourceCondition:null,outputId:null,transferId:null,outputCondition:null,outputGrams:0,
    fractionGrams:null,displayedFractions:null,activeMotion:false,loaded:false,committedOutput:false,outputParticles:0,evaporationGrams:null,measuredLOD:null});
  let lastSource:Material|null=null,lastResult:Transfer|null=null,lastPhase:Phase|null=null,lastTime=-1,lastVolume=-1,lastDose=-1,lastCut=false;
  const batches=[before,after,cues,ribbon];
  let disposed=false;
  return {root,update(s:ParticleMaterialSnapshot){
    if(!draw||disposed)return;
    model.material.visible=false;if(model.grains)model.grains.visible=false;
    if(station==='hw')model.cover.visible=!s.cutaway;
    if(model.sieveWindow)model.sieveWindow.visible=!s.cutaway;
    const loaded=!!s.source&&s.loaded;
    const result=(!loaded&&!s.running&&s.result?.destination===station&&(!s.source||s.source.lot===s.result.lot))?s.result:null;
    const phase:Phase=result?'collected':loaded?(s.running?s.paused?'paused':'running':'loaded'):'empty';
    const clock=phase==='running'?s.time:phase==='paused'?Math.max(0,lastTime):0;
    if(lastSource===s.source&&lastResult===result&&lastPhase===phase&&lastTime===clock&&lastVolume===s.litres&&lastDose===s.binderGrams&&lastCut===s.cutaway)return;
    lastSource=s.source;lastResult=result;lastPhase=phase;lastTime=clock;lastVolume=s.litres;lastDose=s.binderGrams;lastCut=s.cutaway;
    for(const b of batches)b.used=0;
    d.displayedFractions=null;
    for(const b of beds)b.mesh.visible=false;
    if(phase!=='empty'){
      powder.color.setHex(sourceColour(s.source));
      processed.color.setHex(colourForResult(result));
      draw(d,clock===s.time?s:{...s,time:clock},result);
    }
    for(const b of batches){b.mesh.count=b.used;b.mesh.visible=b.used>0;if(b.used)b.mesh.instanceMatrix.needsUpdate=true;}
    root.visible=phase!=='empty';
    Object.assign(root.userData,{station,phase,sourceId:result?.source??(loaded?s.source!.id:null),sourceCondition:loaded||result?.source===s.source?.id?s.source?.condition??null:null,
      outputId:result?.child??null,transferId:result?.id??null,outputCondition:result?.condition??null,outputGrams:result?.output??0,
      fractionGrams:result?.fractions?.slice()??null,displayedFractions:d.displayedFractions,
      activeMotion:phase==='running',loaded,committedOutput:!!result,outputParticles:result?after.used+ribbon.used:0,evaporationGrams:station==='fbd'&&result?result.evaporation:null,measuredLOD:null});
  },dispose(){
    if(disposed)return;disposed=true;root.removeFromParent();
    for(const g of [geometry,cueGeometry,ribbonGeometry,...beds.map(b=>b.mesh.geometry)])g.dispose();
    batches.forEach(b=>b.mesh.dispose());
    [powder,processed,fluid,strip,bedMat].forEach(m=>m.dispose());
  }};
}
