import {requestLearningEntry} from '../rd-universal-entry/route';
import {rdCanInput,rdWorldActive,useRd} from '../rd-complex-r01/store';
import {analyticalMachineNames, rdMachineBrand} from '../rd-machine-branding/labels';
import {memo,useRef,type ReactNode} from 'react';
import {useFrame} from '@react-three/fiber';
import {BoxGeometry,CylinderGeometry,SphereGeometry,TorusGeometry,MeshStandardMaterial,Mesh,Group,DoubleSide,TubeGeometry,CatmullRomCurve3,Vector3} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import type {StationId} from './methods';
import {useMachineSound} from '../polish-r02/useMachineSound';
import {electronic} from './instrumentCycle';
import {instruments} from './instruments';
type V=[number,number,number];
const operatorReach=2;
function canReachStation(x:number,z:number){
 const {area,pose}=useRd.getState();
 return area==='testing'&&rdWorldActive()&&Math.hypot(pose.x-x,pose.z-z)<=operatorReach;
}
const casework=new MeshStandardMaterial({color:'#e5e6e1',metalness:.16,roughness:.35});
const steel=new MeshStandardMaterial({color:'#adbcc0',metalness:.67,roughness:.27});
const dark=new MeshStandardMaterial({color:'#313c46',metalness:.25,roughness:.38});
const blue=new MeshStandardMaterial({color:'#365c77',metalness:.28,roughness:.34});
const glass=new MeshStandardMaterial({color:'#b5d5df',transparent:true,opacity:.22,depthWrite:false,roughness:.16,side:DoubleSide});
const water=new MeshStandardMaterial({color:'#82abb5',transparent:true,opacity:.34,depthWrite:false});
const rubber=new MeshStandardMaterial({color:'#383a3d',roughness:.89});
const sample=new MeshStandardMaterial({color:'#d8bd8c',roughness:.81});
const light=new MeshStandardMaterial({color:'#a9cec6',emissive:'#416660',emissiveIntensity:.45});
const gold=new MeshStandardMaterial({color:'#be9c69',metalness:.5,roughness:.36});
const unitBox=new BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.085),tube=new CylinderGeometry(1,1,1,24),cone=new CylinderGeometry(1,.17,1,32),ball=new SphereGeometry(1,12,8),ring=new TorusGeometry(1,.045,6,32);
const shape=(geo:typeof unitBox|typeof ring|typeof tube|typeof ball,p:V,scale:V,m=casework,rotation:V=[0,0,0])=><mesh dispose={null} position={p} scale={scale} rotation={rotation} geometry={geo} material={m}/>;
const box=(x:number,y:number,z:number,w:number,h:number,d:number,m=casework)=>shape(round,[x,y,z],[w,h,d],m);
const cyl=(x:number,y:number,z:number,r:number,h:number,m=steel,rot:V=[0,0,0])=>shape(tube,[x,y,z],[r,h,r],m,rot);
const rim=(x:number,y:number,z:number,r:number,m=steel)=>shape(ring,[x,y,z],[r,r,r],m,[Math.PI/2,0,0]);
const bowl=(x:number,y:number,z:number,r:number,h:number,m=steel)=>shape(cone,[x,y,z],[r,h,r],m);
const indexed=(count:number,f:(i:number)=>ReactNode)=>Array.from({length:count},(_,i)=><group key={i}>{f(i)}</group>);
function Footprint({w=.68,d=.45}:{w?:number;d?:number}){return <>{[-1,1].flatMap(i=>[-1,1].map(j=><group key={i+','+j}>{cyl(i*w*.39,.018,j*d*.38,.025,.036,rubber)}</group>))}{box(0,.077,0,w,.105,d)}{box(0,.04,0,w*.98,.02,d*.98,dark)}</>;}
function LCD({width=.14,y=.112,z=.224}:{width?:number;y?:number;z?:number}){return <>{box(-.05,y,z,width,.049,.009,dark)}{box(-.05,y,z+.006,width*.85,.030,.004,light)}{cyl(width*.62,y,z+.003,.017,.019,blue,[Math.PI/2,0,0])}</>;}
function Bottle({x,y,z,size=1}:{x:number;y:number;z:number;size?:number}){return <group position={[x,y,z]} scale={size}>{cyl(0,.095,0,.064,.17,glass)}{cyl(0,.17,0,.044,.042,glass)}{cyl(0,.21,0,.031,.040,blue)}{cyl(0,.065,0,.059,.096,water)}</group>;}
const lineGeometry=new Map<string,TubeGeometry>();
function line(points:V[],material=steel,r=.004){
 const key=JSON.stringify([r,points]);let g=lineGeometry.get(key);
 if(!g){g=new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),16,r,6,false);lineGeometry.set(key,g);}
 return <mesh dispose={null} geometry={g} material={material}/>;
}
function Shaft({x,z,basket,moving,rpm}:{x:number;z:number;basket:boolean;moving:boolean;rpm:number}){
 const shaft=useRef<Group>(null);
 useFrame((_,dt)=>{if(shaft.current&&moving)shaft.current.rotation.y+=(rpm/60)*Math.PI*2*Math.min(dt,.1);});
 return <group position={[x,0,z]} ref={shaft}>{cyl(0,.516,0,.007,.473)}{basket?<>{cyl(0,.274,0,.029,.058,glass)}{indexed(8,i=>{const a=i*Math.PI/4;return cyl(.028*Math.cos(a),.274,.028*Math.sin(a),.002,.058);})}{rim(0,.246,0,.029)}</>:box(0,.267,0,.10,.026,.009,steel)}</group>;
}
function AssayDetails({id,part,cut,moving,open}:{id:StationId;part:number;cut:boolean;moving:boolean;open:boolean}){
 const actuator=useRef<Group>(null),signal=useRef<Group>(null),clock=useRef(0);
 useFrame((_,dt)=>{if(!moving)return;clock.current+=Math.min(.1,dt);if(actuator.current&&id==='hplc')actuator.current.position.y=-.027*(1-Math.cos(clock.current*2.1));if(signal.current)signal.current.scale.y=.68+.32*Math.cos(clock.current*3);});
 if(id==='dissolution'){
  if(part===0)return <>{[-1,1].map(v=><group key={v}>{box(v*.598,.355,0,.022,.405,.412,steel)}{box(0,.171,v*.205,1.2,.021,.016,steel)}</group>)}{box(0,.149,.196,1.16,.012,.008,light)}{indexed(6,i=>{const x=(i%3-1)*.345,z=i<3?-.096:.099;return <>{rim(x,.524,z,.096,blue)}{cyl(x+.044,.524,z+.039,.012,.009,dark)}{!cut&&cyl(x,.362,z,.082,.205,water)}</>;})}</>;
  if(part===1)return <>{indexed(6,i=>{const x=(i%3-1)*.345,z=i<3?-.096:.099;return <>{cyl(x,.724,z,.023,.051,dark)}{rim(x,.708,z,.024)}</>;})}{box(0,.828,-.035,1.13,.012,.29,steel)}</>;
  return <>{box(.442,.57,.196,.194,.119,.027,dark)}<CanvasSign text="DT  /  06" sub="VESSEL BANK" width={.165} height={.087} position={[.442,.57,.214]} bg="#123b48"/>{indexed(6,i=>{const x=(i%3-1)*.345,z=i<3?-.096:.099;return <>{cyl(x-.038,.485,z,.003,.187,steel)}{line([[x-.038,.58,z],[x-.04,.62,z],[x-.08,.65,-.14]],rubber,.002)}</>;})}</>;
 }
 if(id==='hplc'){
  if(part===0)return <>{indexed(3,i=>line([[(i-1)*.12,.787,0],[(i-1)*.12,.82,-.012],[.19,.74,.075],[.16,.204,.164]],steel,.003))}{indexed(2,i=><>{cyl(-.12+i*.088,.199,.156,.027,.025,steel,[Math.PI/2,0,0])}{cyl(-.12+i*.088,.199,.177,.012,.014,gold,[Math.PI/2,0,0])}</>)}</>;
  if(part===1)return <>{box(-.064,.291,.163,.23,.013,.082,dark)}<group rotation={[open?-.92:0,0,0]} position={[-.055,.379,.174]}>{box(0,-.038,0,.228,.076,.006,glass)}</group>{(cut||open)&&<>{box(-.052,.378,.15,.173,.010,.014,steel)}<group ref={actuator}>{cyl(-.087,.373,.155,.003,.053,steel)}{box(-.087,.392,.155,.032,.024,.022,blue)}</group></>}{cut&&<>{rim(.241,.47,.091,.019)}{rim(.241,.233,.091,.017)}{cyl(.241,.352,.113,.008,.225,gold)}</>}</>;
  return <>{indexed(7,i=>box(-.124+i*.024,.423,.155,.012,.004,.005,rubber))}<group ref={signal}>{box(-.163,.455,.17,.010,.010,.006,moving?light:blue)}</group></>;
 }
 if(id==='uv'){
  if(part===0)return cut?<>{box(-.185,.356,.01,.027,.04,.043,gold)}{shape(round,[-.11,.361,-.018],[.03,.035,.007],steel,[0,.55,0])}{box(-.044,.359,.009,.011,.040,.033,dark)}</>:null;
  if(part===1)return <group position={[.068,.415,-.085]} rotation={[open||cut?-.99:.02,0,0]}>{box(0,.003,.075,.173,.012,.168,blue)}{box(0,.014,.121,.058,.012,.018,dark)}</group>;
  return <>{cut&&moving&&!open&&<group ref={signal}>{box(.02,.362,.009,.304,.004,.004,light)}</group>}{box(.186,.356,.003,.027,.046,.045,blue)}</>;
 }
 return null;
}
const passThroughGlass:Mesh['raycast']=()=>{};
function BalanceShield({accessPan,cut}:{accessPan:boolean;cut:boolean}){
 const pane=(position:V,scale:V)=><mesh position={position} scale={scale} dispose={null}
   geometry={round} material={glass} raycast={accessPan?passThroughGlass:Mesh.prototype.raycast}/>;
 return <>{pane([-.139,.309,0],[.006,.30,.24])}{pane([.139,.309,0],[.006,.30,.24])}
   {pane([0,.46,0],[.286,.010,.25])}{!cut&&pane([0,.303,.123],[.275,.29,.005])}
   {[-.14,.14].map(x=><group key={x}>{box(x,.31,-.122,.012,.31,.012)}</group>)}</>;
}
const renderAssembly=(id:StationId,part:number,loaded:boolean,cut:boolean,basket:boolean,moving:boolean,rpm:number,capsuleForm:boolean,referenceAppearance:boolean,balancePanAccess:boolean):ReactNode=>{
 const p=part;
 switch(id){
 case 'visual':{
  if(p===1)return <>{cyl(-.217,.315,-.13,.012,.35)}{box(-.061,.479,-.13,.321,.023,.025)}{box(.07,.462,-.02,.176,.035,.233,steel)}{box(.07,.44,-.02,.149,.011,.20,light)}</>;
  if(p===2)return <>{box(.205,.247,-.054,.026,.143,.020,steel)}{shape(ring,[.123,.302,-.02],[.084,.084,.084],steel,[Math.PI/2,0,0])}{cyl(.123,.303,-.02,.079,.005,glass)}</>;
  return <>{box(0,.156,.02,.43,.025,.247,dark)}{indexed(6,i=>{
   const x=(i%3-1)*.119,z=.071-(i<3?.107:0);
   return <>{cyl(x,.177,z,.047,.009,steel)}{loaded&&<group position={[x,.201,z]} rotation={[moving?Math.PI:0,0,0]}>
    {capsuleForm?<>{shape(ball,[0,0,0],[.031,.016,.013],sample)}{box(.006,0,0,.002,.030,.022,dark)}{referenceAppearance&&(i===1||i===3)&&box(-.010,0,0,.013,.031,.003,dark)}</>:<>{cyl(0,0,0,.030,.016,sample)}{referenceAppearance&&i===1&&box(.022,0,0,.012,.017,.004,dark)}</>}
   </group>}</>;
  })}</>;
 }
 case 'flow':return p===0?<>{cyl(-.19,.42,-.08,.018,.69)}{box(-.09,.62,-.08,.23,.026,.038)}{bowl(.04,.54,-.03,.12,.18)}{rim(.04,.63,-.03,.12)}</>:p===1?<>{cyl(.04,.418,-.03,.027,.085)}{box(.085,.416,-.03,.14,.012,.04,blue)}</>:<>{cyl(.04,.16,-.03,.145,.018)}{cyl(.21,.35,-.09,.009,.38)}{box(.16,.37,-.085,.1,.012,.02)}{loaded&&bowl(.04,.19,-.03,.069,.064,sample)}</>;
 case 'density':return p===0?<>{cyl(0,.44,.012,.066,.51,glass)}{rim(0,.695,.012,.067)}{indexed(8,i=>box(.034,.26+i*.05,.068,.042,.003,.004,dark))}{loaded&&cyl(0,.327,.012,.060,.24,sample)}</>:p===1?<>{rim(0,.206,.012,.084,dark)}{cyl(0,.188,.012,.094,.032,blue)}</>:<>{cyl(0,.142,.012,.105,.04)}<LCD/></>;
 case 'sieve':return p===0?<>{indexed(5,i=><>{cyl(0,.197+i*.068,0,.147,.06,steel)}{rim(0,.222+i*.068,0,.146)}{box(0,.195+i*.068,.148,.067,.020,.005,dark)}</>)}</>:p===1?<>{[-.20,.20].map(x=><group key={x}>{cyl(x,.38,0,.012,.51)}{cyl(x,.60,0,.034,.064,dark)}</group>)}{box(0,.555,0,.43,.031,.055,dark)}{cyl(0,.514,0,.155,.028)}</>:<>{cyl(0,.135,0,.172,.060,dark)}<LCD/></>;
 case 'balance':return p===0?<>{cyl(0,.18,0,.108,.024)}{loaded&&box(0,.201,0,.062,.018,.047,sample)}</>:p===1?<BalanceShield accessPan={balancePanAccess} cut={cut}/>:<>{box(0,.136,-.12,.292,.032,.046,dark)}<LCD width={.19}/></>;
 case 'lod':return p===0?<>{cyl(0,.153,.005,.133,.021,steel)}{loaded&&cyl(0,.169,.005,.103,.008,sample)}</>:p===1?<group rotation={[cut?-.96:-.56,0,0]} position={[0,.22,-.16]}>{box(0,.031,.155,.36,.07,.34)}{rim(0,-.009,.145,.115,gold)}{rim(0,-.013,.145,.08,gold)}</group>:<>{box(0,.126,-.157,.31,.058,.054,dark)}<LCD width={.17}/></>;
 case 'dimensions':return p===0?<>{box(0,.179,0,.48,.023,.044,steel)}{box(-.155,.208,.055,.025,.08,.13,steel)}{indexed(12,i=>box(-.17+i*.03,.194,-.003,.003,.004,.023,dark))}</>:p===1?<>{cyl(-.09,.151,.057,.04,.023,loaded?sample:steel)}</>:<>{box(-.02,.199,.043,.027,.067,.14)}{box(.04,.222,-.018,.135,.076,.042,dark)}{box(.039,.225,.005,.093,.043,.007,light)}</>;
 case 'breaking':return p===0?<>{box(0,.15,.02,.39,.032,.25,steel)}{box(-.13,.202,.02,.049,.103,.09,dark)}{loaded&&cyl(-.042,.18,.02,.035,.033,sample)}</>:p===1?<>{!cut&&box(0,.33,.006,.40,.009,.26,glass)}{box(0,.253,-.128,.4,.16,.009,glass)}</>:<>{cyl(.104,.202,.02,.023,.13,steel,[0,0,Math.PI/2])}{box(.18,.217,.018,.105,.15,.161,blue)}<LCD/></>;
 case 'friability':return p===0?<>{cyl(0,.432,.009,.244,.10,glass,[Math.PI/2,0,0])}{shape(ring,[0,.432,.065],[.244,.244,.244],steel)}{loaded&&indexed(5,i=>cyl(-.085+i*.035,.237,.019,.014,.016,sample))}</>:p===1?<>{cyl(0,.432,.088,.027,.049,dark,[Math.PI/2,0,0])}{box(0,.283,-.11,.097,.3,.084)}</>:<>{shape(round,[.068,.49,.009],[.17,.018,.080],steel,[0,0,.52])}<LCD/></>;
 case 'capsule':return p===0?<>{box(-.13,.153,0,.19,.035,.24,blue)}{indexed(6,i=>cyl(-.174+.077*(i%2),.18,-.073+.075*Math.floor(i/2),.023,.028,loaded?sample:dark))}</>:p===1?<>{cyl(.068,.17,.018,.074,.054,steel)}{rim(.068,.204,.018,.045,dark)}</>:<>{cyl(.209,.149,.022,.075,.023,steel)}{rim(.209,.164,.022,.076)}</>;
 case 'disintegration':return p===0?<>{indexed(6,i=>{const a=i*Math.PI/3;return cyl(Math.cos(a)*.079,.40,Math.sin(a)*.079,.028,.19,glass);})}{cyl(0,.304,0,.119,.015,dark)}{cyl(0,.497,0,.119,.015,steel)}</>:p===1?<>{cyl(0,.327,0,.153,.34,glass)}{cyl(0,.276,0,.145,.20,water)}{rim(0,.497,0,.154)}</>:<>{box(0,.46,-.169,.069,.61,.085)}{box(0,.773,-.06,.20,.079,.32)}{cyl(0,.625,0,.014,.245)}<LCD/></>;
 case 'dissolution':return p===0?<>{box(0,.345,0,1.17,.41,.405,glass)}{!cut&&box(0,.309,0,1.14,.291,.39,water)}{indexed(6,i=>{const x=(i%3-1)*.345,z=(i<3?-.096:.099);return <>{cyl(x,.36,z,.087,.32,glass)}{shape(ball,[x,.20,z],[.087,.061,.087],glass)}{rim(x,.518,z,.09)}</>;})}</>:p===1?<>{box(0,.783,-.031,1.17,.092,.35)}{indexed(6,i=>{const x=(i%3-1)*.345,z=(i<3?-.096:.099);return <Shaft x={x} z={z} basket={basket} rpm={rpm} moving={moving}/>;})}</>:<>{box(-.55,.46,-.169,.064,.63,.074)}{box(.55,.46,-.169,.064,.63,.074)}{indexed(3,i=>cyl((i-1)*.345+.045,.440,.133,.004,.223,steel))}<LCD width={.20}/></>;
 case 'hplc':return p===0?<>{box(0,.568,0,.45,.093,.30)}{indexed(3,i=><Bottle x={(i-1)*.119} y={.616} z={0} size={.82}/>)}{box(0,.197,0,.45,.123,.30)}{cyl(.112,.193,.158,.032,.013,dark,[Math.PI/2,0,0])}</>:p===1?<>{box(0,.325,0,.45,.117,.30)}{box(-.05,.326,.147,.23,.086,.018,cut?dark:glass)}{indexed(5,i=>cyl(-.135+.04*i,.328,.166,.012,.043,blue))}{box(.241,.348,-.012,.057,.392,.19)}{cyl(.241,.35,.09,.012,.265,steel)}</>:<>{box(0,.455,0,.45,.119,.30)}{box(-.045,.456,.153,.24,.053,.009,dark)}{cyl(-.16,.456,.161,.009,.012,light,[Math.PI/2,0,0])}<Bottle x={.365} y={.130} z={-.01}/>{line([[.11,.805,0],[.18,.83,.05],[.186,.507,.145],[.11,.202,.169]])}{line([[.11,.202,.169],[.18,.20,.20],[.20,.307,.182],[-.10,.325,.173]])}{line([[-.09,.334,.165],[.10,.36,.173],[.24,.22,.12],[.24,.48,.12],[.17,.47,.16]])}{line([[.17,.46,.16],[.33,.47,.13],[.365,.342,-.01]],rubber)}</>;
 case 'uv':return p===0?<>{box(0,.233,0,.5,.21,.34)}{box(-.137,.347,0,.143,.018,.239,cut?gold:blue)}{cut&&box(-.091,.359,0,.1,.007,.012,light)}</>:p===1?<>{box(.064,.343,.008,.149,.014,.15,dark)}{box(.065,.392,.01,.048,.097,.047,glass)}{box(.065,.387,.01,.043,.058,.043,water)}{box(.068,.407,-.091,.165,.104,.018,blue)}</>:<>{box(.204,.306,.014,.075,.101,.131,dark)}<LCD width={.16}/></>;
 }
};
export const InstrumentModel=memo(function InstrumentModel({id,selected,component,progress,running,cut,basket,paused,rpm=50,capsuleForm=false,referenceAppearance=false,fault=false,guardOpen=false,balancePanAccess=false,onPart}:{id:StationId;selected:boolean;component:number;progress:number;running:boolean;cut:boolean;basket:boolean;paused:boolean;rpm?:number;capsuleForm?:boolean;fault?:boolean;guardOpen?:boolean;referenceAppearance?:boolean;balancePanAccess?:boolean;onPart:(part:number)=>void}){
 const emitter=useRef<Group>(null);useMachineSound(id==='uv'?'uvvis':id,{running:running&&electronic(id),fault:fault&&electronic(id),paused,speed:id==='dissolution'?Math.min(1,rpm/100):.4},emitter);
 const conf=instruments[id],motion=useRef<Group>(null),time=useRef(0);
 useFrame((_,dt)=>{const node=motion.current;if(!node||!running||paused)return;time.current+=Math.min(dt,.1);
  if(id==='friability')node.rotation.z=time.current*1.7;
  if(['density','sieve','disintegration'].includes(id))node.position.y=Math.sin(time.current*(id==='disintegration'?3:15))*(id==='disintegration'?.041:.007);
  if(id==='breaking')node.position.x=-.037*(1-Math.cos(time.current*2));

 });
 return <group ref={emitter} name={'C.instrument.'+id} position={[conf.x,.94,conf.z]} rotation={[0,conf.z>-8?Math.PI:0,0]}>
  <Target id={'c-'+id+'-body'} label={analyticalMachineNames[id]} canActivate={()=>canReachStation(conf.x,conf.z)} onSelect={()=>{requestLearningEntry('testing',id);}}>
  <Footprint w={id==='dissolution'?1.27:id==='capsule'?.64:.58}/>
  <CanvasSign text={rdMachineBrand} sub={analyticalMachineNames[id]} width={.45} height={.076} position={[0,.078,.226]} bg="#244851"/>
  </Target>
  {([0,1,2] as const).map(i=><Target key={i} id={'c-'+id+'-part-'+i} label={conf.parts[i].label} onSelect={()=>onPart(i)} ui={selected}
   canActivate={()=>selected?rdCanInput()&&!useRd.getState().hudOpen:canReachStation(conf.x,conf.z)}>
   <group ref={(id==='dissolution'?1:id==='breaking'?2:0)===i?motion:undefined} name={'C.'+id+'.'+i}>
   <group position={cut&&selected?[i===1?-.08:i===2?.08:0,i*.045,0]:[0,0,0]}><group position={[0,id==='dissolution'&&i===1&&guardOpen?.095:0,0]}>{renderAssembly(id,i,progress>0,cut,basket,running&&!paused,rpm,capsuleForm,referenceAppearance,balancePanAccess)}{electronic(id)&&<AssayDetails id={id} part={i} cut={cut} open={guardOpen} moving={running&&!paused}/>}</group></group>
   </group></Target>)}
  {selected&&<CanvasSign text={conf.parts[component].label} width={.36} height={.063} position={[0,.117,.245]} bg="#233c49" fg="#f2ecdc"/>}
 </group>;
});
export function LabTerminal({at,yaw=0,label,onSelect,room05=false}:{at:V;yaw?:number;label:string;onSelect:()=>void;room05?:boolean}){
 return <Target id={'c-terminal-'+label} label={label} onSelect={onSelect}
  canActivate={room05?()=>canReachStation(at[0],at[2]):undefined}><group name={'C.terminal.'+label} position={at} rotation={[0,yaw,0]}>
 {box(0,.018,0,.196,.026,.13,steel)}{box(0,.105,-.025,.033,.173,.038,dark)}<group name="Part.display">{box(0,.256,-.045,.386,.245,.032,dark)}
 <CanvasSign text={label} sub="Prototype Testing  /  05" width={.352} height={.199} position={[0,.257,-.025]} bg="#28475a"/></group>
 </group></Target>;
}
