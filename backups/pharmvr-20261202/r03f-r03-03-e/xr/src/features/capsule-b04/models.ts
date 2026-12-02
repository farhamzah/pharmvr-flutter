import {Group} from 'three';
import {builder} from '../tablet-b03/equipment';
import type {Phase} from './experiment';
export type Machine='sa'|'aft';
export const sites={sa:[-24,-18.8],aft:[-21.8,-19.6]} as const;
export const names={sa:'ACG SA 9',aft:'ACG AFT LAB'};
export const descriptions={
 shell:'Hopper cangkang · memasok cangkang kosong ke orienter.',orient:'Orienter · menyelaraskan cap dan body sebelum pemisahan.',
 ring:'Ring / tooling · menyangga pasangan cangkang sesuai ukuran.',vac:'Pemisahan · body ditahan pada dudukan bawah. Jalur vakum digambarkan konseptual.',
 fill:'Hopper bahan · memasok campuran dari wadah beridentitas.',meter:'Penakar · contoh geometris pengisian serbuk pada ring.',
 close:'Penyatuan dan kunci · pasangkan cap dengan body, periksa sambungan.',out:'Ejeksi dan penampung · pisahkan sampel, hasil baik dan reject.',
 hmi:'Kontrol dan interlock · periksa kesiapan alat sebelum bergerak.',table:'Meja persiapan · neraca, catatan, tray dan kabinet.',
 index:'Turret indeks · memindahkan segmen melalui delapan posisi.',tamp:'Tamping · pin memadatkan dosis serbuk sebelum transfer ke body.',
 guard:'Pelindung · cutaway memperlihatkan gerakan di balik panel.'};
export type Part=keyof typeof descriptions;
export const choices:Record<Machine,Part[]>={sa:['shell','orient','ring','vac','fill','meter','close','out','hmi'],aft:['shell','index','vac','fill','tamp','close','out','guard','hmi']};
export function makeCapsuleMachine(id:Machine){
 const {root,group,box,cyl,ring,rod,screen,finish}=builder();
 root.name=names[id];const guard=group('guard'),rotor=group(id==='sa'?'ring':'index'),ram=group(id==='sa'?'close':'tamp');
 const head=group('cap'),body=group('body'),fillDose=group('dose'),shell=group('shell'),feed=group('fill'),orient=group('orient'),vac=group('vac'),out=group('out'),hmi=group('hmi'),frame=group('structure');
 const width=id==='sa'?1.30:.83,depth=id==='sa'?.76:.80,deck=id==='sa'?.84:.98;
 box(frame,'base',0,deck*.52,0,width,deck*.89,depth);box(frame,'metal',0,deck,0,width+.035,.05,depth+.035);
 for(const x of [-width*.42,width*.42])for(const z of [-depth*.39,depth*.39]){
  cyl(frame,'metal',x,.07,z,.022,.024,.12);cyl(frame,'rubber',x,.022,z,.045,.053,.027);}
 for(const x of [-width*.25,width*.25]){
  box(frame,'dark',x,.44,depth/2+.004,width*.465,.64,.007);box(frame,'base',x,.44,depth/2+.009,width*.451,.627,.007);box(frame,'bright',x+.14,.58,depth/2+.023,.014,.10,.019);}
 function chute(x:number,y:number,z:number){
  box(out,'metal',x,y,z,.16,.012,.30,-.50);for(const dx of [-.078,.078])box(out,'bright',x+dx,y+.017,z,.009,.04,.30,-.50);
 }
 if(id==='sa'){
  // Two separate table stations and a manually transferred ring. No enclosed indexing turret.
  box(shell,'metal',.31,1.56,-.09,.38,.12,.31);cyl(shell,'base',.31,1.43,-.09,.178,.047,.17);
  for(const x of [.17,.45])rod(orient,'bright',[x,.86,-.13],[x,1.49,-.13],.014);
  box(orient,'dark',.31,1.225,-.09,.15,.15,.14);for(let i=0;i<4;i++)box(orient,'bright',.26+i*.03,1.09,-.045,.012,.23,.02);
  cyl(feed,'metal',-.12,1.36,-.09,.14,.052,.18);cyl(feed,'bright',-.12,1.455,-.09,.14,.14,.035);cyl(feed,'metal',-.12,1.23,-.09,.048,.027,.09);
  const meter=group('meter');rod(meter,'dark',[-.10,1.24,-.09],[-.12,.99,.08],.022);
  for(const x of [-.14,.31])cyl(frame,'metal',x,.877,.095,.155,.158,.045);
  rotor.position.set(.31,.925,.095);cyl(rotor,'bright',0,0,0,.14,.14,.032);ring(rotor,'dark',0,.017,0,.117);
  for(let i=0;i<24;i++){const a=2*Math.PI*i/24;cyl(rotor,'dark',.103*Math.cos(a),.017,.103*Math.sin(a),.008,.008,.002);}
  for(const x of [-.55,-.38])rod(ram,'bright',[x,.77,.12],[x,1.075,.12],.014);
  box(ram,'metal',-.465,1.075,.12,.245,.023,.125);cyl(ram,'dark',-.465,.964,.12,.062,.065,.055);
  cyl(vac,'dark',.30,.795,.20,.083,.051,.09);rod(vac,'rubber',[.30,.79,.20],[.43,.55,.33],.014);
  chute(-.50,.77,.33);box(hmi,'metal',.12,.69,.392,.54,.14,.016);
  for(let i=0;i<7;i++){cyl(hmi,i===0?'red':i%3?'dark':'light',-.07+i*.063,.70,.411,.017,.017,.026,Math.PI/2);}
  cyl(hmi,'dark',.667,.69,.11,.080,.080,.023,0,Math.PI/2);
  box(guard,'glass',.315,1.15,.065,.175,.19,.007);
 }else{
  // Glazed upper chamber, side HMI, tamping head and indexing segments.
  for(const x of [-.39,.39])for(const z of [-.37,.37])box(frame,'bright',x,1.365,z,.035,.765,.035);
  box(frame,'base',0,1.766,0,.85,.075,.84);box(guard,'glass',0,1.365,.377,.755,.70,.008);box(guard,'glass',.396,1.365,0,.008,.70,.70);
  box(guard,'dark',.332,1.38,.391,.014,.10,.014);box(hmi,'dark',.48,1.59,.15,.172,.22,.065);screen(hmi,.48,1.60,.185,.15);
  cyl(frame,'dark',-.04,.60,.425,.119,.123,.056,Math.PI/2);
  cyl(shell,'metal',-.20,1.59,-.12,.094,.045,.14);box(orient,'metal',-.20,1.45,-.10,.086,.12,.11);
  cyl(feed,'metal',.155,1.63,-.13,.115,.043,.16);rod(feed,'bright',[.155,1.54,-.13],[.15,1.33,-.085],.026);
  rotor.position.set(0,1.185,.045);cyl(rotor,'metal',0,0,0,.206,.207,.05);
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=.167*Math.sin(a),z=.167*Math.cos(a);cyl(rotor,'dark',x,.043,z,.038,.040,.039);for(let j=-1;j<=1;j++)cyl(rotor,'bright',x+j*.015,.066,z,.006,.006,.004);}
  box(ram,'metal',.14,1.449,.055,.13,.04,.12);for(let j=-1;j<=1;j++)rod(ram,'bright',[.14+.026*j,1.440,.05],[.14+.026*j,1.302,.05],.006);
  const close=group('close');cyl(close,'bright',-.12,1.32,.12,.038,.038,.12);cyl(vac,'dark',-.16,1.123,-.020,.055,.040,.083);chute(-.32,1.05,.30);
 }
 // Enlarged instructional cap/body pair appears only in the virtual cutaway.
 const pair=group('Coupe pédagogique');pair.position.set(id==='sa'?-.12:0,id==='sa'?1.02:1.29,.22);
 pair.add(body,head,fillDose);cyl(body,'glass',0,0,0,.020,.018,.065,0,0,true);cyl(body,'base',0,-.034,0,.018,.013,.007);
 cyl(head,'light',0,.053,0,.022,.022,.037);cyl(head,'light',0,.073,0,.019,.022,.005);
 cyl(fillDose,'powder',0,-.004,0,.015,.016,.042);finish();pair.visible=false;
 return {root,guard,rotor,ram,head,pair,fillDose};
}
export function poseMachine(m:ReturnType<typeof makeCapsuleMachine>,id:Machine,t:number,cut:boolean,phase:Phase|undefined){
 m.guard.visible=!cut;m.pair.visible=cut;
 if(id==='sa'){m.rotor.position.x=phase==='separated'||phase==='dosed'?-.12:phase==='locked'||phase==='inspected'?-.465:.31;m.rotor.rotation.y=t*.75;}
 else{const step=t*1.05;const local=Math.min(1,(step%1)*1.75);m.rotor.rotation.y=(Math.floor(step)+local*local*(3-2*local))*Math.PI/4;}
 m.ram.position.y=.018*Math.cos(t*4)-.018;
 m.head.position.y=(phase==='locked'||phase==='collected'||phase==='inspected')?-.040:.025+.018*Math.sin(t*2);
 m.fillDose.visible=id==='aft'||['dosed','locked','collected','inspected'].includes(phase??'');
}
export function capsuleBench(){
 const {root,group,box,cyl,finish}=builder(),g=group('Preparasi dan sampling');root.name='Capsule Development Bay';
 for(const x of [-.61,.61])for(const z of [-.27,.27])box(g,'metal',x,.44,z,.045,.85,.045);
 box(g,'metal',0,.89,0,1.44,.047,.68);box(g,'base',.48,.57,0,.39,.58,.59);
 for(let i=0;i<3;i++){box(g,'base',.48,.40+i*.15,.31,.38,.135,.018);box(g,'dark',.48,.40+i*.15,.328,.12,.012,.012);}
 box(g,'base',-.32,.954,.028,.36,.055,.25);cyl(g,'bright',-.32,.993,.02,.092,.092,.014);box(g,'display',-.32,.964,.17,.09,.027,.008);
 for(let i=0;i<3;i++){cyl(g,'glass',.045+i*.11,1.004,-.12,.043,.043,.161);cyl(g,'dark',.045+i*.11,1.088,-.12,.044,.044,.012);}
 box(g,'bright',.42,.924,.16,.29,.018,.17);box(g,'dark',-.04,.598,-.15,.29,.16,.25);
 // Cleaning caddy, enclosed cabinet for rings and separated sample tray.
 box(g,'base',-.53,.58,-.06,.28,.48,.45);box(g,'dark',-.53,.59,.175,.18,.012,.014);
 box(g,'bright',-.47,.930,-.20,.24,.038,.09);for(let i=0;i<3;i++)box(g,'light',-.54+.055*i,1.007,-.20,.018,.13,.015);
 for(const x of [.32,.49]){cyl(g,'metal',x,.969,-.14,.066,.067,.082);cyl(g,'bright',x,1.017,-.14,.065,.065,.011);}
 finish();return root;
}

