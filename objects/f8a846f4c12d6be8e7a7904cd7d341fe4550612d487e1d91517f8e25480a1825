import {memo} from 'react';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {Geometry,Kit,notebook,vial} from './DGeometry';
import {StudyDisplay} from './StudyDisplay';
import type {DevId} from './developmentPlan';

function paperPack(k:Kit,x:number,y:number,z:number){
 k.housing('timber',[x,y+.015,z],[.349,.028,.231],.006);k.box('paper',[x,y+.036,z],[.326,.013,.216]);
 for(let i=0;i<6;i++)k.box('sage',[x-.042,y+.044,z-.072+i*.022],[.172,.002,.003]);k.box('teal',[x+.125,y+.045,z-.054],[.031,.002,.052]);
}
function taskRail(k:Kit,x:number,z:number,w:number){
 for(const dx of [-w*.46,w*.46]){k.housing('steel',[x+dx,1.532,z-.257],[.043,1.12,.050],.006);k.pipe('steel',[x+dx,2.05,z-.25],[x+dx,2.05,z+.165],.019);}
 k.housing('graphite',[x,2.067,z+.128],[w,.060,.134],.021);k.box('task',[x,2.032,z+.127],[w-.10,.005,.080]);
 k.housing('steel',[x,1.702,z-.167],[w,.032,.262],.007);
}
function aliquot(k:Kit,x:number,y:number,z:number){k.housing('sage',[x,y+.018,z],[.505,.036,.228],.009);for(let i=0;i<6;i++){const cx=x-.191+i*.077;k.cylinder('glass',[cx,y+.107,z],.020,.019,.142);k.cylinder(i%3?'blue':'amber',[cx,y+.186,z],.021,.021,.019);}}
function prepare(k:Kit){
 taskRail(k,8.55,.62,2.00);
 for(let i=0;i<4;i++){vial(k,7.94+i*.102,1.721,.449,i>1,.77);}
 k.housing('shell',[3.78,.978,-2.98],[.76,.085,.51],.03);k.housing('graphite',[3.78,1.026,-2.98],[.547,.018,.346],.030);
 k.pipe('steel',[3.54,1.05,-3.16],[3.54,1.31,-3.16],.016);k.pipe('steel',[3.54,1.31,-3.16],[3.54,1.31,-3.014],.015);k.pipe('steel',[3.54,1.31,-3.014],[3.54,1.263,-3.014],.014);
 aliquot(k,6.18,.93,-2.965);
 for(let n=0;n<3;n++){const x=9.62+n*.101;k.pipe('steel',[x,.965,.660],[x,1.186,.660],.009);k.cylinder(n===2?'teal':'blue',[x,1.185,.66],.017,.017,.08);}
 k.housing('graphite',[9.72,.955,.66],[.35,.05,.17],.012);
 for(const z of [-3.19,-3.13]){k.pipe('steel',[4.80,1.02,z],[4.80,1.442,-3.45],.011);k.pipe('steel',[4.8,1.442,-3.45],[4.33,1.442,-3.45],.011);}
 k.box('steel',[9.16,1.13,-2.99],[.05,.27,.045]);k.housing('graphite',[9.16,1.40,-3.00],[.568,.331,.039],.016);
}
function design(k:Kit){
 // A flush technical pinboard and marker tray delineate the collaborative island from the records desk.
 k.housing('graphite',[-10.80,2.01,-.44],[.084,1.23,2.87],.026);k.box('shell',[-10.742,1.348,-.45],[.142,.040,2.76]);
 for(const [i,z] of [-.92,-.81,-.68].entries())k.pipe(i===0?'blue':'dark',[-10.72,1.384,z],[-10.72,1.384,z+.095],.007);
 paperPack(k,-8.48,.76,.84);paperPack(k,-7.22,.76,1.08);
 k.housing('graphite',[-7.75,.806,1.43],[.31,.025,.20],.011);k.box('teal',[-7.75,.820,1.43],[.274,.004,.162]);k.pipe('dark',[-7.04,.775,1.38],[-6.899,.778,1.407],.004);
 for(let x=-9.39;x<-5.3;x+=1.45){
  k.housing('sage',[x,1.042,-3.36],[.245,.059,.117],.013);
  k.pipe('dark',[x,.803,-3.15],[x,1.012,-3.36],.008);}
 for(let i=0;i<9;i++){k.box(i%4===0?'teal':i%3?'paper':'timber',[-10.42,1.606,1.16+i*.148],[.297,.242,.056]);}
}
function formula(k:Kit){
 taskRail(k,-8.69,-13.19,2.84);
 for(let i=0;i<4;i++)vial(k,-9.49+i*.175,1.723,-13.357,i<2,.94);
 k.housing('steel',[-9.17,.952,-12.98],[.65,.040,.59],.011);for(const x of [-9.47,-8.88])k.housing('trim',[x,.940,-12.99],[.044,.019,.59],.006);
 k.housing('steel',[-7.55,.945,-9.65],[.42,.030,.29],.012);k.oval('steel',[-7.64,.97,-9.67],[.061,.018,.039]);k.pipe('steel',[-7.603,.974,-9.67],[-7.423,.978,-9.67],.009);
 k.housing('sage',[-6.15,.949,-12.99],[.428,.035,.27],.010);for(const x of [-6.25,-6.12,-5.99]){vial(k,x,.966,-13.006,x<-6.2,.79);}
 k.housing('timber',[-3.79,.949,-13.28],[.32,.031,.187],.007);k.box('paper',[-3.79,.969,-13.28],[.30,.010,.169]);
 for(const x of [-4.35,-3.78]){k.box('steel',[x,.942,-13.12],[.037,.018,.18]);}
 k.box('sage',[-8.35,.57,-10.03],[2.24,.38,.042]);for(const x of [-9.06,-8.35,-7.64])k.box('paper',[x,.575,-10.059],[.265,.114,.008]);
}
const builds={design,preform:prepare,formula};
export const DRoomFitout=memo(function DRoomFitout({room}:{room:DevId}){
 if(room==='review')return null;
 return <group name={'E.refit.'+room}><Geometry build={builds[room]}/>
 {room==='design'&&<StudyDisplay kind="risk" position={[-10.746,2.014,-.44]} size={[2.76,1.15]} rotation={[0,Math.PI/2,0]} headline="Diskusi desain formula" lines={['Target dan pembanding','Pilihan eksperimen','Pertanyaan terbuka']}/>}
 {room==='preform'&&<StudyDisplay kind="preform" position={[9.16,1.40,-2.976]} size={[.533,.282]}/>}
 {room==='formula'&&<CanvasSign text="KONTROL PREPARASI" sub="Pisahkan bahan  /  wadah  /  unit uji" position={[-10.80,2.14,-9.32]} rotation={[0,Math.PI/2,0]} width={1.69} height={.33} bg="#557671"/>}
 </group>;
});

