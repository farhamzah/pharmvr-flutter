import {brandedMachine, developmentMachineNames, rdMachineBrand} from '../rd-machine-branding/labels';
import {memo,useEffect,useRef,useState} from 'react';
import {useFrame} from '@react-three/fiber';
import * as THREE from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {StudyDisplay} from './StudyDisplay';
import TouchTarget from '../../components/navigation/PremiumTouchTarget';
import {Geometry,Kit,notebook,vial} from './DGeometry';
import {devArea,type DevInstrument} from './developmentPlan';
import {rdWorldActive,useRd} from './store';

function screen(k:Kit,w=.80,h=.44){
 k.box('graphite',[0,.023,0],[.31,.046,.21]);k.box('steel',[0,.20,-.032],[.062,.36,.048]);
 k.box('dark',[0,.34+h/2,-.046],[w+.036,h+.037,.056]);k.box('graphite',[0,.006,.27],[.43,.012,.13]);
 for(let j=0;j<4;j++)for(let i=0;i<15;i++)k.box('sage',[-.187+i*.026,.016,.221+j*.026],[.019,.006,.017]);k.oval('dark',[.306,.024,.26],[.036,.023,.057]);
}
// Thermal analyzer: exposed pan well, reference position, insulated cell and raised lift head.
function dsc(k:Kit){
 k.housing('dark',[0,.031,0],[.78,.061,.62]);k.housing('shell',[0,.156,0],[.76,.247,.60],.055);
 k.housing('sage',[-.255,.319,-.016],[.186,.238,.524],.031);k.housing('graphite',[.105,.288,.025],[.40,.028,.37],.012);
 k.cylinder('steel',[.10,.323,.032],.118,.138,.048);k.ring('dark',[.10,.350,.032],.096,.013);
 k.cylinder('graphite',[.10,.345,.032],.088,.088,.018);for(const x of [.058,.144]){k.cylinder('steel',[x,.360,.032],.031,.030,.013);k.ring('shell',[x,.370,.032],.027,.003);}
 k.cylinder('steel',[.119,.479,-.188],.021,.021,.365);for(let i=0;i<7;i++)k.box('dark',[-.255,.226+i*.021,.252],[.128,.007,.008]);
 k.housing('graphite',[-.197,.168,.302],[.264,.103,.016],.006);k.box('teal',[-.207,.171,.314],[.189,.067,.007]);
 for(const x of [-.32,.32])for(const z of [-.243,.235])k.cylinder('dark',[x,.016,z],.022,.029,.030);
 k.cylinder('steel',[.119,.269,-.184],.079,.081,.063);k.pipe('dark',[.119,.642,-.207],[.12,.633,-.31],.011);k.pipe('dark',[.12,.633,-.31],[.12,.104,-.339],.011);
 k.pipe('steel',[.48,.017,-.145],[.61,.021,-.19],.006);k.pipe('steel',[.48,.017,-.145],[.61,.021,-.163],.005);
 for(let i=0;i<3;i++){k.cylinder('steel',[.47+i*.052,.013,.04],.019,.018,.023);k.ring('dark',[.47+i*.052,.025,.04],.016,.002);}
}
// Bench FTIR with single-reflection ATR accessory, diamond seat and pressure arm, distinct from the optical housing.
function ftir(k:Kit){
 k.housing('dark',[0,.030,0],[.82,.059,.63],.031);k.housing('shell',[0,.170,-.026],[.81,.249,.58],.062);
 k.housing('sage',[-.205,.318,-.012],[.373,.062,.525],.025);k.housing('graphite',[.175,.318,.054],[.321,.05,.327],.017);
 for(const x of [.046,.305])for(const z of [-.070,.180]){k.cylinder('steel',[x,.348,z],.009,.009,.009);k.box('dark',[x,.353,z],[.010,.002,.002]);}
 k.cylinder('steel',[.174,.353,.083],.084,.09,.025);k.cylinder('dark',[.174,.371,.083],.028,.028,.009);k.cylinder('glass',[.174,.381,.083],.016,.016,.010);
 k.housing('dark',[.160,.432,-.130],[.116,.25,.098],.017);k.housing('trim',[.160,.569,-.010],[.087,.070,.297],.021);
 k.cylinder('steel',[.16,.543,-.126],.036,.036,.132,[0,0,Math.PI/2]);k.pipe('dark',[-.035,.357,.201],[-.035,.374,.071],.009);
 for(let i=0;i<10;i++)k.box('graphite',[-.349+i*.031,.354,-.112],[.010,.008,.193]);k.box('teal',[-.215,.168,.270],[.093,.021,.009]);
}
function balance(k:Kit){
 k.housing('graphite',[0,.036,0],[.39,.071,.49]);k.housing('shell',[0,.096,-.012],[.393,.067,.495]);k.cylinder('steel',[0,.150,-.037],.104,.104,.019);
 for(const x of [-.147,.147])for(const z of [-.185,.15])k.cylinder('dark',[x,.015,z],.022,.022,.028);
 k.housing('graphite',[-.082,.123,.170],[.190,.024,.048],.007);k.cylinder('glass',[.146,.125,.165],.020,.020,.009);k.cylinder('teal',[.146,.131,.165],.006,.006,.002);
 for(const x of [-.166,.166]){for(const z of [-.195,.129])k.box('steel',[x,.279,z],[.012,.291,.012]);k.box('glass',[x,.280,-.033],[.008,.275,.317]);}
 k.box('glass',[0,.279,-.195],[.32,.277,.008]);k.box('glass',[0,.280,.13],[.323,.270,.007]);k.box('graphite',[0,.433,-.032],[.35,.022,.36]);
 k.box('graphite',[0,.116,.201],[.256,.026,.100],[-.26,0,0]);k.box('teal',[0,.132,.209],[.130,.012,.043],[-.26,0,0]);k.box('dark',[.11,.27,.14],[.016,.09,.014]);
}
function mixer(k:Kit){
 k.box('graphite',[0,.040,0],[.74,.079,.40]);k.box('shell',[-.227,.198,-.014],[.236,.287,.360]);k.cylinder('steel',[.012,.316,-.003],.025,.025,.275,[0,0,Math.PI/2]);
 k.box('teal',[-.227,.172,.170],[.096,.043,.009]);k.housing('graphite',[.362,.185,-.010],[.057,.279,.101],.014);k.cylinder('steel',[.362,.316,-.01],.047,.047,.062,[0,0,Math.PI/2]);
 for(let j=0;j<6;j++)k.box('graphite',[-.228,.227+j*.013,.170],[.126,.005,.006]);k.cylinder('red',[-.275,.110,.175],.019,.019,.016,[Math.PI/2,0,0]);k.cylinder('teal',[-.188,.110,.175],.013,.013,.016,[Math.PI/2,0,0]);
 k.pipe('steel',[.24,.063,.152],[.38,.063,.152],.01);k.pipe('steel',[-.02,.065,-.186],[.376,.065,-.186],.009);
}
function bath(k:Kit){
 k.housing('graphite',[0,.03,0],[.43,.06,.42]);k.housing('steel',[0,.11,0],[.42,.115,.40]);k.cylinder('dark',[0,.178,0],.148,.148,.02);
 k.cylinder('steel',[0,.237,0],.123,.116,.119);k.cylinder('paper',[0,.296,0],.112,.112,.008);k.ring('steel',[0,.307,0],.120,.006);
 k.cylinder('steel',[-.159,.328,-.134],.010,.010,.433);k.box('graphite',[-.08,.529,-.057],[.191,.044,.153]);k.cylinder('steel',[-.016,.421,0],.008,.008,.186);
 k.cylinder('dark',[.10,.107,.216],.026,.026,.028,[Math.PI/2,0,0]);k.box('teal',[-.08,.112,.205],[.071,.024,.009]);
 k.housing('shell',[-.055,.574,-.048],[.115,.088,.142],.018);k.cylinder('steel',[-.13,.405,-.050],.008,.008,.197,[0,0,-.26]);
 for(const a of [-1,1]){k.pipe('steel',[a*.113,.248,.014],[a*.160,.253,.014],.008);k.pipe('steel',[a*.159,.252,.014],[a*.157,.252,-.08],.008);}
 k.cylinder('steel',[.263,.067,-.085],.068,.060,.121);k.ring('steel',[.263,.131,-.085],.068,.005);
}
const mouldHoles=Array.from({length:10},(_,i):[number,number]=>[-.154+(i%5)*.077,i<5?-.057:.057]);
function profile(x:number,z:number,oval:boolean){
 const h=new THREE.Shape();
 if(oval){h.absellipse(x,-z,.027,.037,0,Math.PI*2,false,0);return h;}
 h.moveTo(x,-z-.044);h.bezierCurveTo(x-.009,-z-.034,x-.020,-z-.010,x-.020,-z+.014);
 h.bezierCurveTo(x-.020,-z+.044,x+.020,-z+.044,x+.020,-z+.014);h.bezierCurveTo(x+.020,-z-.010,x+.010,-z-.034,x,-z-.044);h.closePath();return h;
}
function mouldHalf(k:Kit,oval:boolean){
 const s=new THREE.Shape();s.moveTo(-.212,-.117);s.lineTo(.212,-.117);s.lineTo(.212,.117);s.lineTo(-.212,.117);s.closePath();
 for(const [x,z] of mouldHoles){const h=profile(x,z,oval);s.holes.push(h);}
 const block=new THREE.ExtrudeGeometry(s,{depth:.038,bevelEnabled:false,curveSegments:12});block.rotateX(-Math.PI/2);k.add('steel',block,[0,.032,.005]);
 k.housing('graphite',[0,.018,.005],[.441,.029,.243],.009);
 for(const [x,z] of mouldHoles){const insert=new THREE.ShapeGeometry(profile(x,z,oval),12);insert.rotateX(-Math.PI/2);k.add(oval?'trim':'graphite',insert,[0,.034,.005]);}
 for(const x of [-.164,.164]){k.cylinder('steel',[x,.043,.136],.014,.014,.027,[Math.PI/2,0,0]);k.cylinder('dark',[x,.043,.157],.022,.022,.026,[Math.PI/2,0,0]);}
 k.box('sage',[0,.016,-.207],[.419,.026,.132]);for(const x of [-.201,.201])k.box('steel',[x,.031,-.207],[.010,.012,.130]);
}
function mould(k:Kit){mouldHalf(k,false);}
function ovula(k:Kit){mouldHalf(k,true);}
function chiller(k:Kit){
 k.housing('graphite',[0,.049,0],[.476,.094,.512]);for(const x of [-.221,.221])k.housing('shell',[x,.295,0],[.045,.419,.502],.011);
 k.housing('shell',[0,.497,0],[.485,.040,.502],.011);k.box('steel',[0,.294,-.234],[.403,.365,.031]);k.box('steel',[0,.109,0],[.410,.028,.484]);
 for(const y of [.201,.323])for(let n=0;n<9;n++)k.pipe('steel',[-.173+n*.043,y,-.20],[-.173+n*.043,y,.20],.0036);
 k.box('teal',[-.097,.051,.258],[.108,.036,.012]);for(let i=0;i<8;i++)k.box('steel',[.015+i*.016,.049,.257],[.007,.042,.010]);
}
const fridgeDoor=(k:Kit)=>{for(const y of [-.174,.174])k.housing('shell',[.196,y,.007],[.404,.043,.032],.008);
 for(const x of [.008,.383])k.housing('shell',[x,0,.007],[.037,.355,.032],.008);k.box('glass',[.194,0,0],[.354,.320,.011]);
 k.pipe('steel',[.344,-.065,.041],[.344,.065,.041],.008);};
function identity(k:Kit){k.box('steel',[0,.021,0],[.56,.040,.308]);for(let i=0;i<4;i++)vial(k,-.18+i*.122,.043,0,i<2,1.2);notebook(k,.48,0,.015);k.box('dark',[-.52,.057,0],[.183,.111,.171]);k.box('shell',[-.52,.116,.03],[.128,.005,.069]);}
function compatibility(k:Kit){for(let i=0;i<3;i++){k.box(i===2?'timber':'sage',[-.251+i*.25,.022,0],[.207,.043,.236]);vial(k,-.25+i*.25,.044,.008,i===0);vial(k,-.30+i*.25,.044,-.063,false,.69);}k.box('steel',[.419,.022,0],[.140,.038,.112]);}
function dose(k:Kit){
 k.cylinder('shell',[-.46,.076,-.04],.132,.067,.148);k.cylinder('dark',[-.46,.153,-.04],.107,.107,.006);
 k.oval('shell',[-.466,.178,-.035],[.059,.065,.044]);k.cylinder('shell',[-.435,.241,-.040],.022,.035,.138,[0,0,-.39]);
 k.box('steel',[-.032,.012,.019],[.410,.022,.264]);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){const x=-.15+i*.117,z=-.04+j*.105;k.box('paper',[x,.032,z],[.101,.011,.080]);k.oval('paper',[x,.047,z],[.028,.011,.023]);}
 for(let i=0;i<4;i++)k.box('paper',[.349,.01+i*.014,-.009+i*.01],[.13,.012,.18]);notebook(k,.655,0,0);
}
function terminal(k:Kit){screen(k);notebook(k,.68,0,.06);}
const bodies:Record<string,(k:Kit)=>void>={dsc,ftir,balance,mixer,bath,mould,ovula,chiller,identity,compatibility,dose};
type Motion={station:string;action:string;step:number;total:number;form?:string;progress?:number};
const motions=new Map<string,Motion>();
let connections=0;
const onMotion=(ev:Event)=>{
 const v=(ev as CustomEvent).detail;
 if(!v||!['doe','dsc','ftir','powder','mould'].includes(v.station)||typeof v.action!=='string')return;
 motions.set(v.station,{...v});window.dispatchEvent(new CustomEvent('pharmvr:d-render',{detail:v.station}));
};
const onReset=()=>{motions.clear();window.dispatchEvent(new CustomEvent('pharmvr:d-render'));};
export function useDevMotionBridge(){
 useEffect(()=>{if(connections++===0){window.addEventListener('pharmvr:d-motion',onMotion);window.addEventListener('pharmvr:d-reset',onReset);}
  return()=>{if(--connections===0){window.removeEventListener('pharmvr:d-motion',onMotion);window.removeEventListener('pharmvr:d-reset',onReset);motions.clear();}};},[]);
}
const lid=(k:Kit)=>{k.box('graphite',[.119,.680,-.080],[.090,.059,.276]);k.cylinder('shell',[.119,.639,.033],.097,.073,.056);};
const anvil=(k:Kit)=>{k.cylinder('steel',[.160,.506,.090],.018,.018,.101);k.cylinder('steel',[.160,.459,.090],.020,.008,.026);k.cylinder('dark',[.160,.638,.090],.047,.047,.063);k.cylinder('steel',[.160,.594,.090],.016,.016,.037);};
const drum=(k:Kit)=>{k.cylinder('steel',[0,-.056,0],.103,.045,.126);k.cylinder('graphite',[0,-.14,0],.048,.048,.049);k.box('trim',[.038,-.144,.029],[.081,.012,.015]);
 for(const s of [-1,1]){const angle=-s*.57;k.cylinder('steel',[s*.080,.094,0],.074,.084,.251,[0,0,angle]);
 k.cylinder('steel',[s*.153,.207,0],.082,.082,.012,[0,0,angle]);k.cylinder('dark',[s*.158,.216,0],.074,.074,.009,[0,0,angle]);
 k.cylinder('steel',[s*.162,.224,0],.072,.072,.009,[0,0,angle]);k.pipe('dark',[s*.128,.237,-.020],[s*.184,.223,-.020],.005);}};
function PhysicalState({item}:{item:DevInstrument}){
 const [m,bind]=useState(()=>motions.get(item.station));const moving=useRef<THREE.Group>(null),seconds=useRef(3);
 useEffect(()=>{const update=(e:Event)=>{if((e as CustomEvent).detail&&(e as CustomEvent).detail!==item.station)return;seconds.current=0;bind(motions.get(item.station));};window.addEventListener('pharmvr:d-render',update);return()=>window.removeEventListener('pharmvr:d-render',update);},[item.station]);
 useFrame((_,dt)=>{const g=moving.current;if(!g||!m||seconds.current>=2||useRd.getState().paused)return;seconds.current=Math.min(2,seconds.current+Math.min(dt,.09));const t=seconds.current/2;
  if(item.id==='mixer'&&m.action==='mix')g.rotation.x=2*Math.PI*t;
  if(item.id==='dsc')g.position.y=-.238*Math.sin(Math.PI*t);
  if(item.id==='ftir')g.position.y=-.060*Math.sin(Math.PI*t);
  if(item.id==='chiller'&&m.action==='cool')g.rotation.y=-1.40*Math.sin(Math.PI*t);
 });
 const a=m?.action??'',casting=['mold','weigh','condition','mix','fill','cool','inspect','archive'].indexOf(a),powder=['method','measure','load','mix','pair','report'].indexOf(a);
 const activeForm=m?.form==='S13-OVU'||m?.form?.toLowerCase()==='ovula'?'ovula':'mould';
 const fill=casting===4&&item.id===activeForm,cool=casting>=5;const read=item.id==='dsc'||item.id==='ftir';
 return <group name={'D.state.'+item.id} userData={{action:a,stage:m?.step??null}}>
  {item.id==='mixer'&&<group position={[.19,.316,-.012]} ref={moving}><Geometry build={drum}/></group>}
  {item.id==='dsc'&&<group ref={moving}><Geometry build={lid}/></group>}
  {item.id==='ftir'&&<group ref={moving}><Geometry build={anvil}/></group>}
  {item.id==='chiller'&&<group ref={moving} position={[-.194,.295,.248]}><Geometry build={fridgeDoor}/></group>}
  {read&&m&&m.action!=='Blanko'&&<mesh position={item.id==='dsc'?[.058,.370,.032]:[.174,.384,.083]}><cylinderGeometry args={[.014,.015,.009,14]}/><meshStandardMaterial color="#d8c7a9"/></mesh>}
  {fill&&mouldHoles.map(([x,z])=><mesh key={x+','+z} position={[0,.067,.005]} rotation={[-Math.PI/2,0,0]}><shapeGeometry args={[profile(x,z,item.id==='ovula'),12]}/><meshStandardMaterial color="#e5d1a8"/></mesh>)}
  {item.id==='chiller'&&cool&&casting<6&&<group position={[0,.214,.016]}><mesh><boxGeometry args={[.301,.015,.160]}/><meshStandardMaterial color="#becfc5"/></mesh>{mouldHoles.map(([x,z])=><mesh key={x+','+z} position={[x*.79,.018,z*.85]} scale={activeForm==='ovula'?[1,.65,1.32]:[.72,.60,1.62]}><sphereGeometry args={[.013,10,6]}/><meshStandardMaterial color="#ead8ae"/></mesh>)}</group>}
  {item.id==='balance'&&powder>=1&&powder<3&&<mesh position={[0,.17,-.035]} scale={[1,.25,1]}><sphereGeometry args={[.067,14,8]}/><meshStandardMaterial color="#e8dfc6"/></mesh>}
  {item.id==='dose'&&powder>=4&&<CanvasSign text="DATA SAMPEL" position={[.55,.16,.097]} width={.20} height={.058} bg="#62725c"/>}
  {item.id==='doe'&&m&&<CanvasSign text={a.toUpperCase()} sub="Entri percobaan" position={[0,.55,-.010]} width={.75} height={.40} bg="#304c51"/>}
  {item.id===activeForm&&casting>=6&&mouldHoles.map(([x,z])=><mesh key={x+','+z} position={[x,.044,-.206+z*.60]} scale={item.id==='ovula'?[.83,.65,1.09]:[.59,.61,1.32]}><sphereGeometry args={[.020,10,8]}/><meshStandardMaterial color="#e8d9b8"/></mesh>)}
 </group>;
}
export const DevelopmentInstrument=memo(function DevelopmentInstrument({item}:{item:DevInstrument}){
 const i=item,identity=developmentMachineNames[i.id],screenOnly=!bodies[i.id],selected=()=>rdWorldActive()&&devArea(useRd.getState().area)?.id===i.room;
 return <group name={'D.instrument.'+i.id} position={[i.x,i.y,i.z]} rotation={[0,i.turn??0,0]}>
 <TouchTarget id={'d-station-'+i.id} label={identity?brandedMachine(identity):i.name} canActivate={selected} onSelect={()=>{
  if(!selected())return;
  window.dispatchEvent(new CustomEvent('pharmvr:d-station',{detail:i.station}));
  if(i.id==='mould'||i.id==='ovula')window.dispatchEvent(new CustomEvent('pharmvr:d-shape',{detail:i.id==='ovula'?'Ovula':'Suppositoria'}));
 }}>
 <Geometry build={bodies[i.id]??terminal}/>
 {['dsc','ftir','mixer','balance','mould','ovula','chiller','dose','doe'].includes(i.id)&&<PhysicalState item={i}/>}
 {(i.id==='mould'||i.id==='ovula')&&<CanvasSign text={i.id==='ovula'?'OVULA   /   10':'TORPEDO   /   10'} position={[0,.059,.129]} width={.194} height={.032} bg="#344a47"/>}
 {identity&&<CanvasSign text={rdMachineBrand} sub={identity} position={[0,.145,.355]} width={.42} height={.072} bg="#244851"/>}
 {screenOnly&&<StudyDisplay kind={i.id} position={[0,.56,-.010]} size={[.774,.414]}/>}
 </TouchTarget></group>;
});

export const benchMixerBuilders={body:mixer,drum};
export {bodies as developmentBodies,terminal as developmentTerminal,lid,anvil,fridgeDoor};

