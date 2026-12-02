import {brandedMachine, rdMachineBrand, stabilityMachine} from '../rd-machine-branding/labels';
import {InteriorPolish} from './InteriorPolish';
import {memo,useEffect,useRef,useState,type ReactNode} from 'react';
import {useFrame} from '@react-three/fiber';
import type {Group} from 'three';
import TouchTarget from '../../components/navigation/PremiumTouchTarget';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {Geometry,Kit,vial,notebook} from './DGeometry';
import {StudyDisplay} from './StudyDisplay';
import {rdWorldActive,useRd} from './store';
import {eFootprints,type EArea,type EDesk} from './eFacilityPlan';
type Motion={door:boolean;shelf:string;alarm:boolean;temperature?:number;humidity?:number};
const initial:Motion={door:false,shelf:'',alarm:false};
function registerOpen(desk:EDesk){window.dispatchEvent(new CustomEvent('pharmvr:e-station',{detail:desk}));}
function Pick({name,id,desk,action,children}:{name:string;id:string;desk:EDesk;action?:()=>void;children:ReactNode}){
 const enabled=()=>rdWorldActive()&&useRd.getState().area===(desk==='stability'?'stability':'review');
 return <TouchTarget id={'e-station-'+id} label={name} canActivate={enabled} onSelect={()=>{if(enabled())action?action():registerOpen(desk);}}>{children}</TouchTarget>;
}
function terminal(k:Kit){k.housing('dark',[0,.53,0],[.806,.48,.048],.017);k.box('steel',[0,.239,-.010],[.054,.22,.055]);k.housing('graphite',[0,.027,-.017],[.301,.048,.171]);k.box('graphite',[0,.012,.21],[.417,.021,.137]);for(let j=0;j<4;j++)for(let i=0;i<14;i++)k.box('steel',[-.184+i*.028,.025,.158+j*.032],[.021,.005,.021]);k.oval('graphite',[.296,.024,.20],[.039,.022,.058]);}
function chamberShell(k:Kit){
 for(const x of [-.343,.343])for(const z of [-.331,.331]){k.cylinder('steel',[x,.076,z],.029,.029,.063);k.cylinder('dark',[x,.030,z],.055,.047,.042);}
 k.housing('graphite',[0,.213,0],[.920,.231,.888],.035);k.housing('shell',[-.414,.809,0],[.087,1.148,.883],.019);k.housing('shell',[.414,.809,0],[.087,1.148,.883],.019);
 k.housing('shell',[0,1.344,0],[.925,.142,.900],.026);k.box('steel',[0,.82,-.414],[.791,1.010,.058]);
 for(const y of [.312,1.249])k.box('steel',[0,y,.022],[.786,.048,.826]);k.box('graphite',[0,.765,-.368],[.565,.640,.027]);
 for(let i=0;i<14;i++)k.box('steel',[0,.491+i*.042,-.348],[.516,.010,.012]);
 for(const side of [-1,1]){k.box('graphite',[side*.381,.787,0],[.017,.883,.727]);for(let j=0;j<11;j++)k.box('steel',[side*.367,.413+j*.074,.008],[.022,.012,.665]);}
 for(const y of [.457,.746,1.024]){for(let i=0;i<14;i++)k.pipe('steel',[-.336+i*.052,y,-.324],[-.336+i*.052,y,.324],.0055);
  for(const z of [-.319,0,.316])k.pipe('steel',[-.346,y,z],[.346,y,z],.007);}
 for(let i=0;i<14;i++)k.box('dark',[-.319+i*.049,.207,.454],[.019,.086,.009]);
 k.box('dark',[.204,1.338,.456],[.256,.078,.019]);k.box('teal',[.204,1.339,.467],[.202,.052,.005]);k.cylinder('steel',[-.304,1.338,.455],.033,.033,.018,[Math.PI/2,0,0]);
 k.box('glass',[0,.790,.343],[.732,.893,.015]);k.pipe('steel',[.263,.688,.365],[.263,.842,.365],.013);
}
function chamberDoor(k:Kit){
 k.housing('shell',[.391,0,.027],[.783,1.041,.075],.021);k.box('sage',[.392,0,-.021],[.731,.984,.015]);k.box('graphite',[.392,0,-.038],[.682,.946,.020]);k.box('steel',[.392,0,-.052],[.653,.914,.011]);
 for(const y of [-.308,.295])k.housing('steel',[.016,y,0],[.044,.147,.081],.01);
 k.box('graphite',[.681,.008,.071],[.077,.294,.035]);k.pipe('dark',[.670,-.090,.137],[.670,.116,.137],.020);
 for(const y of [-.092,.118])k.pipe('steel',[.670,y,.079],[.670,y,.145],.014);
}
function shelfPayload(k:Kit){k.housing('sage',[0,.021,0],[.509,.040,.352],.013);for(let j=0;j<2;j++)for(let i=0;i<4;i++)vial(k,-.183+i*.121,.044,-.078+j*.153,j===1,.86);}
function retainFrame(k:Kit){k.housing('graphite',[0,.09,0],[1.22,.13,.65]);k.housing('sage',[0,.955,0],[1.26,1.67,.67]);for(let r=0;r<4;r++)for(let col=0;col<2;col++){
 const x=-.302+col*.606,y=.36+r*.37;k.housing('shell',[x,y,.345],[.594,.347,.035],.011);k.box('dark',[x,y+.063,.367],[.213,.029,.012]);k.box('paper',[x-.160,y-.071,.367],[.137,.071,.008]);}
 k.housing('graphite',[0,1.814,0],[1.29,.05,.699]);}
function workbench(k:Kit,w:number,d:number,h:number,desk=false){
 k.housing(desk?'timber':'graphite',[0,h-.027,0],[w,.055,d],.022);
 for(const x of [-w/2+.10,w/2-.10])for(const z of [-d/2+.095,d/2-.095])k.box('steel',[x,h/2,z],[.052,h-.08,.052]);
 k.box('sage',[w*.31,h*.46,-.016],[w*.29,h*.77,d-.19]);for(let n=0;n<3;n++){const y=.27+n*.180;k.housing('shell',[w*.31,y,d/2-.096],[w*.285,.162,.035],.004);k.box('steel',[w*.31,y+.031,d/2-.069],[.146,.014,.016]);}
 k.box('steel',[0,.293,-d/2+.096],[w-.214,.063,.044]);
}
function fittings(k:Kit){const x0=2,x1=11;for(const z of [-23.88,-14.12]){k.box('sage',[6.5,.115,z],[8.7,.177,.052]);k.box('steel',[6.5,2.87,z],[8.65,.051,.065]);}
 for(let i=0;i<4;i++){const x=3.37+i*2.03;k.housing('graphite',[x,3.67,-22.37],[1.41,.037,.154],.01);k.box('task',[x,3.647,-22.37],[1.31,.009,.110]);k.box('steel',[x,3.80,-22.37],[.021,.251,.023]);}
 for(let i=0;i<9;i++){k.box('steel',[10.87,1.21+i*.141,-19.22],[.028,.039,1.74]);}
 k.box('sage',[6.56,1.15,-23.87],[8.15,.143,.089]);for(const x of [4.83,6.94,8.35,9.46]){k.box('paper',[x,1.15,-23.81],[.194,.091,.009]);k.box('graphite',[x,1.15,-23.80],[.044,.037,.006]);}
 k.pipe('steel',[3.62,.23,-23.72],[3.62,2.66,-23.72],.029);k.pipe('steel',[3.62,2.66,-23.72],[5.02,2.66,-23.72],.029);
 for(const y of [.42,1.90,2.56])k.box('graphite',[3.62,y,-23.735],[.095,.023,.064]);
 k.pipe('trim',[5.02,.35,-22.95],[5.02,.20,-23.65],.025);k.box('dark',[5.02,.185,-23.65],[.236,.036,.180]);
}
const doors=(k:Kit)=>chamberDoor(k);
const overlay=(shelf:string)=>shelf.match(/S([123])/i)?.[1]??'';
export const StabilityArchive=memo(function StabilityArchive(){
 const [motion,adjust]=useState<Motion>(initial),moving=useRef<Group>(null);
 useEffect(()=>{const receive=(e:Event)=>{const m=(e as CustomEvent).detail;if(m&&typeof m.door==='boolean'&&typeof m.shelf==='string'&&typeof m.alarm==='boolean')adjust(m);};
  window.addEventListener('pharmvr:e-motion',receive);return()=>window.removeEventListener('pharmvr:e-motion',receive);},[]);
 useFrame((_,dt)=>{if(!moving.current||useRd.getState().paused)return;const goal=motion.door?-1.57:0;moving.current.rotation.y+=(goal-moving.current.rotation.y)*Math.min(1,dt*9);});
 const shelf=overlay(motion.shelf),y=shelf==='1'?.467:shelf==='2'?.756:1.034;
 return <group name="E.facility.stability">
    <InteriorPolish room="stability"/><Geometry build={fittings}/>
 <CanvasSign text="06   /   STABILITY DEVELOPMENT" sub="Studi prototipe   ·   penyimpanan sampel dan retain" position={[6.51,2.98,-23.80]} width={4.6} height={.43} bg="#355653"/>
 <group name="E.station.chamber" position={[5.02,0,-22.53]} userData={{shelf:motion.shelf,door:motion.door,alarm:motion.alarm}}>
 <Pick id="chamber" name={'Buka studi '+stabilityMachine} desk="stability"><Geometry build={chamberShell}/></Pick>
 <Pick id="chamber-door" name={motion.door?'Tutup pintu lemari uji stabilitas':'Buka pintu lemari uji stabilitas'} desk="stability" action={()=>adjust(m=>({...m,door:!m.door}))}>
 <group name="E.chamber.door" ref={moving} position={[-.39,.78,.421]}><Geometry build={doors}/>
 <CanvasSign text={stabilityMachine} sub={rdMachineBrand+' · CH-06'} position={[.381,.209,.068]} width={.36} height={.13} bg="#506b67"/></group></Pick>
 {shelf&&<group key={shelf} name={'E.chamber.shelf.'+shelf} position={[0,y,.01]}><Geometry build={shelfPayload}/></group>}
 <CanvasSign text={'T '+(Number.isFinite(motion.temperature)?motion.temperature!.toFixed(1):'—')+' °C   ·   RH '+(Number.isFinite(motion.humidity)?motion.humidity!.toFixed(1):'—')+' %'} sub={motion.alarm?'ALARM / EXCURSION':shelf?'Posisi S'+shelf:'Menunggu pembacaan studi'} position={[.205,1.339,.471]} width={.203} height={.056} bg={motion.alarm?'#914b39':'#1e4641'}/>
 </group>
 {eFootprints.filter(o=>o.id==='monitor'||o.id==='pull').map(o=><group key={o.id} name={'E.station.'+o.id} position={[o.x,0,o.z]}><Pick id={o.id} name={o.id==='monitor'?'Terminal ELN dan histori studi':'Alokasi penarikan sampel'} desk="stability">
 <Geometry build={o.id==='monitor'?monitorBench:pullBench}/>{o.id==='monitor'&&<StudyDisplay kind="stability" position={[-.20,o.h+.529,.028]} size={[.76,.43]}/>}
 </Pick></group>)}
 <group name="E.station.retain" position={[9.46,0,-22.45]}><Pick id="retain" name="Arsip sampel retain" desk="stability"><Geometry build={retainFrame}/><CanvasSign text="RETAIN   /   R1" sub="Sampel simpan teridentifikasi" position={[0,1.58,.371]} width={.85} height={.16} bg="#586357"/></Pick></group>
 <group position={[10.28,0,-19.65]}><Geometry build={cart}/></group>
 <CanvasSign text="PENARIKAN SAMPEL" sub="Verifikasi lot  /  alokasi ke pengujian 05" position={[9.05,1.79,-17.66]} width={1.77} height={.28} bg="#486862"/>
 <CanvasSign text={brandedMachine(stabilityMachine)} sub="Pintu luar  /  pengamatan dalam" position={[4.92,2.09,-23.821]} width={1.46} height={.265} bg="#657974"/>
 <CanvasSign text="ELN  /  MONITORING" position={[7.02,2.09,-23.821]} width={1.67} height={.265} bg="#657974"/>
 </group>;
});
function monitorBench(k:Kit,includeTerminal=true){workbench(k,2.16,.87,.91);notebook(k,.72,.91,.061);if(includeTerminal){const a=new Kit();terminal(a);for(const {mat,geom} of a.done())k.add(mat,geom,[-.20,.91,0]);}}
function pullBench(k:Kit){workbench(k,2.46,1.05,.91);notebook(k,.79,.91,.110);k.box('sage',[-.46,.934,-.026],[.87,.043,.36]);for(let i=0;i<4;i++)vial(k,-.73+i*.186,.958,-.022,i>1,1.15);k.housing('graphite',[.27,.96,-.137],[.255,.096,.23]);k.box('paper',[.27,1.013,-.119],[.136,.005,.077]);}
function cart(k:Kit){for(let y of [.18,.73])k.housing('steel',[0,y,0],[.56,.041,.71]);for(let x of [-.23,.23])for(const z of [-.303,.303]){k.pipe('steel',[x,.14,z],[x,.87,z],.013);k.cylinder('dark',[x,.086,z],.064,.064,.046,[0,0,Math.PI/2]);}k.box('paper',[0,.814,0],[.361,.132,.269]);}
function sending(k:Kit,includeTerminal=true){workbench(k,2.14,1.05,.76,true);if(includeTerminal){const t=new Kit();terminal(t);for(const {mat,geom} of t.done())k.add(mat,geom,[0,.76,0]);}notebook(k,-.70,.76,.051);for(let n=0;n<3;n++)k.housing(n===1?'sage':'timber',[.72,.784+n*.038,-.16+n*.013],[.311,.035,.226],.006);}
function receiving(k:Kit,includeTerminal=true){workbench(k,2.30,1.07,.76,true);if(includeTerminal){const t=new Kit();terminal(t);for(const {mat,geom} of t.done())k.add(mat,geom,[0,.76,0]);}notebook(k,.66,.76,.040);k.box('steel',[-.67,.779,0],[.312,.036,.265]);for(let n=0;n<2;n++)vial(k,-.72+n*.131,.800,0,n===1);}
export const TransferSuite=memo(function TransferSuite(){return <group name="E.facility.transfer">
 {eFootprints.filter(o=>o.area==='review').map(o=><group key={o.id} name={'E.station.'+o.id} position={[o.x,0,o.z]}><Pick id={o.id} name={o.id==='sender'?'Telaah unit pengirim':'Telaah unit penerima'} desk="transfer">
 <Geometry build={o.id==='sender'?sending:receiving}/><StudyDisplay kind={o.id} position={[0,1.289,.028]} size={[.76,.430]}/>
 <CanvasSign text={o.id==='sender'?'UNIT PENGIRIM':'UNIT PENERIMA'} sub="Paket transfer teknologi" position={[0,.57,o.d/2-.012]} width={.81} height={.156} bg="#496458"/>
 </Pick></group>)}<StudyDisplay kind="review" position={[.20,2.279,-33.772]} size={[4.85,1.33]}/>
 </group>;});
export {chamberShell,chamberDoor,monitorBench,pullBench,retainFrame,sending,receiving,terminal as archiveTerminal};

