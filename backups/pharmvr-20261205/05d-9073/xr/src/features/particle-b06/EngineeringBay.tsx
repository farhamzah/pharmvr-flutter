import {entryPanel,requestLearningEntry,useEntryActivity} from '../rd-universal-entry/route';
import {engineeringMaterial} from '../mechanism-05c/operationMaterials';
import {brandedMachine, particleMachines, rdMachineBrand} from '../rd-machine-branding/labels';
import {InstrumentFace} from './InstrumentFace';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useFrame,useThree} from '@react-three/fiber';
import {useXR} from '@react-three/xr';
import {Box3,Raycaster,Vector3,type Object3D} from 'three';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {useAppStore} from '../../stores/useAppStore';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import type {State,Mode} from '../tablet-b03/trial';
import {useSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import type {SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {OperationContext,OperationHmi,type OperationField,type OperationSource} from '../rd-operation-c/OperationHmi';
import {commitOperationPractice,openOperationPractice,readOperationHistory,replayOperationPractice,type OperationMode,type OperationPractice} from '../rd-operation-c/operationStorage';
import {engineeringGuidance,engineeringPlan as blank,engineeringStep,engineeringTitles,engineeringTrainingPlan,type EngineeringStep} from './operationGuide';
import {advance,configurations,eligible,findings,standard,purposes,version,type Method,type Action,type Plan,type Settings,type Run} from './study';
import {machine,workstation,sites,labels,type Part} from './models';
import './bay.css';
const methods:Method[]=['wurster','spray'],modes:Mode[]=['Explorer','Training','Practice','Assessment'];
const description={wurster:'Inti naik melalui partition di atas nozzle bawah, lalu turun di luar tabung. Setiap lintasan dapat menambah lapisan. Top spray menempatkan nozzle di atas bed.',spray:'Umpan air membentuk droplet, kehilangan air di chamber, lalu partikel dipisahkan di cyclone. Struktur core–shell dan sifat pelepasan memerlukan bukti tersendiri.'};
const fmt=(mg:number)=>(mg/1000).toLocaleString('id-ID',{maximumFractionDigits:3});
type Props={state:State|null;mode:Mode;busy:boolean;assessmentOnly?:boolean;lockedLearningMode?:Exclude<Mode,'Explorer'>|null;
 dispatch:(action:Action,mode?:OperationMode)=>Promise<void>;onMode:(mode:Mode)=>void};
type Operation={mode:OperationMode}&({context:'choice'}|{context:'standalone';attempt:OperationPractice}|{context:'integrated';source:string});
const levels=['rendah','sedang','tinggi'] as const;
const partByStep:Record<EngineeringStep,Part>={identity:'feed',clean:'air',weigh:'feed',check:'air',prepare:'panel',start:'panel',collect:'out',resume:'panel',compare:'panel',sample:'out'};
function Journal({run:r}:{run:Run}){
 const comp=r.passes.length===2?comparison(r.passes[0].settings,r.passes[1].settings):null;
 return <div className="s11-results">{comp&&<p>Rancangan pembanding: {comp.design}{comp.factors.length?' · '+comp.factors.join(', '):''}. {comp.factors.length>1?'Perubahan bersama tidak memisahkan pengaruh masing-masing faktor.':''}</p>}{r.passes.map((v,j)=>{const b=v.result;return <details key={j} open><summary>Alikuot {j?'B':'A'} · {r.phase==='running'&&j===r.passes.length-1?'proses berjalan':'hasil simulasi'}</summary>
 <p>{b.observations.map(k=>findings[k][0]).join(' · ')||'Sirkulasi dan pengumpulan sesuai kondisi pembanding.'}</p>
 <p>Umpan cair simulasi {b.feedKgH.toFixed(2)} kg/jam · durasi model {b.minutes.toFixed(1)} menit · air menguap {b.evapKgH.toFixed(2)} kg/jam.</p><dl>{Object.entries({'Inti kering':b.coreDry,'Padatan cairan':b.appliedSolids,'Air masuk total':b.waterIn,'Padatan hasil':b.productDry,'Air dalam hasil':b.productWater,'Deposit pada alat':b.deposit,'Residu jalur':b.residue,'Kehilangan padatan':b.loss,'Penguapan air':b.evap}).map(([k,x])=><div key={k}><dt>{k}</dt><dd>{fmt(x)} g</dd></div>)}</dl>
 <p>Rendemen basis kering {b.yieldPct.toFixed(1)}% · air hasil {b.moisturePct.toFixed(2)}% b/b · {b.sizeBand}.</p>
 {b.coatEfficiency!==null&&<p>Padatan melekat {fmt(b.depositedCoat)} g · efisiensi salut {b.coatEfficiency.toFixed(1)}% · kenaikan massa inti kering {(100*b.depositedCoat/b.coreDry).toFixed(2)}%.</p>}
 {v.hypothesis&&<p>{v.hypothesis} · {v.correction}</p>}</details>})}<p>Efisiensi enkapsulasi belum dapat dihitung. Data kandungan total dan fraksi bebas belum tersedia.</p></div>;
}
export default function EngineeringBay({state,mode,busy,dispatch,onMode,assessmentOnly=false,lockedLearningMode=null}:Props){
 const {camera,gl}=useThree(),platform=useAppStore(s=>s.platform),spatial=useXR().isPresenting||platform==='cardboard';
 const pause=useSceneDevices()?.controls?.pause;
 const panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),shown=panel==='engineering';
 const [m,setMethod]=useState<Method>('wurster'),[plan,setPlan]=useState(()=>blank('wurster')),[sel,select]=useState<Part>('vessel');
 const [cut,section]=useState(false),[demo,play]=useState(false),[checked,check]=useState(false),[settings,adjust]=useState<Settings>({...standard});
 const [hyp,explain]=useState(''),[corr,correct]=useState(''),[reflection,reflect]=useState(''),[dest,purpose]=useState(purposes[0]),[qty,weigh]=useState(5),[msg,say]=useState(''),[newTrial,newForm]=useState(false);
 const [operation,setOperation]=useState<Operation|null>(null),[working,setWorking]=useState(false),[alarm,setAlarm]=useState<string|null>(null);
 const [motionPass,setMotionPass]=useState<string|null>(null);
 const models=useMemo(()=>{
  const wurster=machine('wurster');
  // Decorative particle instances must not intercept the Wurster controls, even when hidden.
  wurster.flow.raycast=()=>{};
  return {wurster,spray:machine('spray'),desk:workstation()};
 },[]);
 const opening=useRef(false),clock=useRef(0),lock=useRef(false),draw=useRef('');
 const attempt=operation?.context==='standalone'?operation.attempt:null;
 const local=useMemo(()=>attempt?replayOperationPractice(attempt):null,[attempt]);
 const study=attempt?local:state,all=study?.engineering.runs??[];
 const current=all.filter(x=>x.plan.method===m).at(-1),r=newTrial&&current?.phase==='closed'?undefined:current;
 const operating=operation?.context==='standalone'||operation?.context==='integrated';
 const allowed=()=>rdCanInput()&&useRd.getState().panel==='engineering'&&useRd.getState().area==='pilot'&&!useRd.getState().hudOpen&&!assessmentOnly&&mode!=='Assessment';
 const moving=r?.phase==='running'&&(!operating||motionPass===r.id+'/'+r.passes.length);
 const materials=state?eligible(state):[];
 useEffect(()=>{if(!shown&&!paused){setOperation(null);setMotionPass(null);}},[shown,paused]);
 useEffect(()=>()=>{for(const item of [models.wurster.root,models.spray.root,models.desk])item.traverse(o=>{if('geometry'in o)(o.geometry as {dispose:()=>void}).dispose();});models.wurster.flow.material.dispose();models.spray.flow.material.dispose();},[models]);
 useFrame((_,dt)=>{const anim=shown&&!paused&&(operating?moving:demo||moving);if(anim)clock.current+=Math.min(.09,dt);
 const key=[m,shown,cut,anim].join('/');if(anim||draw.current!==key){for(const k of methods)models[k].animate(clock.current,shown&&m===k&&cut,Boolean(anim&&m===k));draw.current=key;}});
 function overview(k:Method){if(spatial)return;const [x,z]=sites[k];camera.position.set(x+(k==='spray'?-1.90:1.64),1.59,z+1.29);camera.lookAt(x+(k==='spray'?.03:.22),1.06,z);camera.updateMatrixWorld();}
 function resetForm(p:Plan){setPlan(p);select('vessel');adjust({...standard});check(false);say('');explain('');correct('');reflect('');purpose(purposes[0]);weigh(5);newForm(false);section(false);play(false);setAlarm(null);setMotionPass(null);}
 function open(k:Method,move=true){if(paused||!rdCanInput())return;if(k!==m)resetForm(blank(k));
 setOperation(null);
 setMethod(k);if(move)overview(k);useRd.getState().open('engineering');}
 usePilotStation('engineering',!paused&&!busy,k=>open(k));
 useEntryActivity('pilot',(key,requested)=>{
  if((key!=='wurster'&&key!=='spray')||(requested!=='Training'&&requested!=='Practice')||paused||busy||opening.current||!rdCanInput()||assessmentOnly||mode==='Assessment')return false;
  resetForm(blank(key));setMethod(key);setOperation({context:'choice',mode:requested});useRd.getState().open('engineering');
  return useRd.getState().panel==='engineering';
 },methods);
 function focus(part:Part){select(part);if(spatial)return;const obj=models[m].root.getObjectByName(part);if(!obj)return;
 const point=new Box3().setFromObject(obj).getCenter(new Vector3());camera.position.set(point.x+.20,point.y+.16,point.z+1.28);camera.lookAt(point.x+.20,point.y,point.z);camera.updateMatrixWorld();}
 async function send(a:Action){
  if(lock.current||busy||paused||(!operating&&mode==='Explorer')||(operating&&!allowed()))return;
  lock.current=true;if(operating)setWorking(true);
  try{
   if(operation?.context==='standalone'){
    const saved=await commitOperationPractice(operation.attempt,{id:crypto.randomUUID(),kind:'engineering',request:a});
    setOperation({...operation,attempt:saved});
   }else await dispatch(a,operation?.context==='integrated'?operation.mode:undefined);
   if(a.act==='weigh'){newForm(false);check(false);}
   if(a.act==='operate'&&operating)setMotionPass(a.id+'/'+((r?.passes.length??0)+1));
   if(a.act==='collect')setMotionPass(null);
   say('Checkpoint tersimpan.');setAlarm(null);
  }catch(e){const text=e instanceof Error?e.message:'Aksi belum dapat dilanjutkan.';say(text);if(operating)setAlarm(text);}
  finally{lock.current=false;setWorking(false);}
 }
 function step(){if(!r)return void send({act:'weigh',plan});if(r.phase==='weighed')return void send({act:'prepare',id:r.id,checked});
 if(r.phase==='ready'||(r.phase==='review'&&r.passes.length===1))return void send({act:'operate',id:r.id,settings,hypothesis:hyp,correction:corr});
 if(r.phase==='running')return void send({act:'collect',id:r.id});if(r.phase==='review')return void send({act:'close',id:r.id,reflection});}
 async function startPractice(restart=false){
  if(!operation||!allowed()||busy||working||opening.current||lock.current)return;
  opening.current=true;setWorking(true);
  try{
   const next=await openOperationPractice(m,operation.mode,{restart});
   replayOperationPractice(next);
   if(!allowed())return;
   resetForm(engineeringTrainingPlan(m,next.id));
   setOperation({mode:operation.mode,context:'standalone',attempt:next});
  }catch(e){say(e instanceof Error?e.message:'Bahan latihan belum tersedia.');}
  finally{opening.current=false;setWorking(false);}
 }
 const integratedRun=state?.engineering.runs.filter(item=>item.plan.method==='wurster').at(-1);
 const resumeIntegrated=integratedRun?.phase!=='closed'?integratedRun:undefined;
 const integratedSources:OperationSource[]=materials.map(item=>({id:item.id,label:item.id,detail:item.condition+' · '+item.remaining+' g'}));
 if(resumeIntegrated?.plan.b02)integratedSources.unshift({id:resumeIntegrated.plan.b02,label:'Lanjutkan '+resumeIntegrated.id,detail:'Sumber · '+resumeIntegrated.plan.b02});
 const unavailable=m==='spray'?'Pengering Semprot memakai stok umpan cair yang disiapkan dalam Latihan Satu Mesin. Jalur transfer lot cair antarproses belum tersedia.':
  lockedLearningMode&&operation&&lockedLearningMode!==operation.mode?'Mode lot terintegrasi mengikuti percobaan asal.':
  resumeIntegrated&&!resumeIntegrated.plan.b02?'Selesaikan percobaan Wurster yang masih aktif di meja rekayasa partikel.':null;
 function startIntegrated(id:string){
  if(operation?.context!=='choice'||m!=='wurster'||unavailable||!allowed()||busy||working||opening.current)return;
  const active=resumeIntegrated?.plan.b02===id?resumeIntegrated:undefined;
  const source=!resumeIntegrated&&materials.find(item=>item.id===id);
  if(!active&&!source)return;
  const prepared=active?active.plan:{...blank(m),lot:'S11-'+crypto.randomUUID().slice(0,8),raw:id,b02:id,coreG:source?Math.floor(Math.min(1000,source.remaining)):1000};
  resetForm(prepared);
  if(!active&&integratedRun?.phase==='closed')newForm(true);
  setOperation({...operation,context:'integrated',source:id});
 }
 function leave(toRoom:boolean){
  if(working||busy||opening.current||lock.current)return;
  setMotionPass(null);setOperation(null);
  useRd.getState().open(toRoom?null:entryPanel(m));
 }
 function stop(){
  if(!allowed()||!moving||lock.current)return;
  setMotionPass(null);say('Visualisasi dihentikan. Checkpoint alikuot tetap menunggu penampungan.');
 }
 function resume(){
  if(!allowed()||!r||r.phase!=='running'||moving||lock.current)return;
  setMotionPass(r.id+'/'+r.passes.length);say('Pengamatan dilanjutkan dari checkpoint yang sama.');
 }
 const primary=engineeringStep(plan,r,checked,Boolean(moving));
 const guidance=engineeringGuidance(m,primary,r);
 const operations:Record<EngineeringStep,()=>void>={
  identity:()=>pfield('qualified',true),clean:()=>pfield('clean',true),weigh:step,
  check:()=>check(true),prepare:step,start:step,collect:step,resume,compare:step,
  sample:()=>{if(r)void send({act:'sample',id:r.id,purpose:dest,mg:Math.round(qty*1000)});},
 };
 const primaryLabel={identity:'Konfirmasi identitas',clean:'Konfirmasi kebersihan',weigh:'Timbang alikuot A dan B',check:'Konfirmasi jalur dan penerima',prepare:'Siapkan alat',
  start:r?.passes.length?'START alikuot B':'START alikuot A',collect:'Tampung hasil',resume:'Lanjutkan',compare:'Simpan perbandingan',sample:'Alokasikan sampel B'}[primary];
 const modelAction:Action|null=primary==='weigh'?{act:'weigh',plan}:
  r&&primary==='prepare'?{act:'prepare',id:r.id,checked}:
  r&&primary==='start'?{act:'operate',id:r.id,settings,hypothesis:hyp,correction:corr}:
  r&&primary==='compare'?{act:'close',id:r.id,reflection}:
  r&&primary==='sample'?{act:'sample',id:r.id,purpose:dest,mg:Math.round(qty*1000)}:null;
 let blocker=primary==='identity'?'Konfirmasi kesesuaian identitas bahan.':primary==='clean'?'Konfirmasi kebersihan alat dan pengendalian debu.':
  primary==='check'?'Konfirmasi jalur udara, filter dan wadah hasil.':null;
 if(operating&&study&&modelAction){
  try{advance(study,modelAction);}catch(e){blocker=e instanceof Error?e.message:'Periksa kesiapan operasi.';}
 }
 function operate(){
  if(!allowed()||working||busy||lock.current)return;
  if(blocker&&modelAction){setAlarm(blocker);return;}
  operations[primary]();
 }
 const actions:SpatialAction[]=[{id:primary,label:primaryLabel,run:operate}];
 if(alarm)actions.push({id:'acknowledge',label:'Akui alarm',run:()=>setAlarm(null)});
 if(operating&&attempt&&(!r||r.phase==='closed'))actions.push({id:'restart',label:'Ulangi latihan dengan bahan baru',run:()=>void startPractice(true)});
 actions.push({id:'cutaway',label:cut?'Tampilkan alat utuh':'Lihat potongan alat',run:()=>{if(allowed())section(value=>!value);}});
 const safety:SpatialAction[]=[];
 if(moving)safety.push({id:'stop',label:'STOP',run:stop});
 const next=!r?'Timbang dua alikuot':r.phase==='weighed'?'Siapkan alat':r.phase==='ready'?'Jalankan alikuot A':r.phase==='running'?'Tampung hasil':r.phase==='review'&&r.passes.length<2?'Jalankan alikuot B':'Simpan perbandingan';
 const controls=r?.phase==='ready'||r?.phase==='review'&&r.passes.length===1;
 const partNow:Part=r?.phase==='running'?'out':controls?'panel':'feed';
 const buttons:[string,()=>void][]=[['Komponen',()=>focus((Object.keys(labels[m]) as Part[])[(Object.keys(labels[m]).indexOf(sel)+1)%7])],['Potongan',()=>section(!cut)],['Gerakan',()=>play(!demo)],['Metode',()=>open(m==='spray'?'wurster':'spray')],['Mode',()=>onMode(modes[(modes.indexOf(mode)+1)%4])]];
 if(mode!=='Explorer'){
 if(!r)buttons.push(['Identitas trial',()=>{const serial=crypto.randomUUID().slice(0,6);setPlan({...blank(m),lot:'S11-'+serial,raw:'PL-'+serial,fluid:'AQ-'+serial,objective:plan.objective});}],['Tujuan',()=>enterNote('Tujuan Anda',plan.objective,objective=>setPlan(p=>({...p,objective})))],['Cek kelayakan',()=>setPlan({...plan,qualified:!plan.qualified,clean:!plan.clean})]);
 if(r?.phase==='weighed')buttons.push(['Cek alat',()=>check(!checked)]);
 if(controls){for(const k of ['air','atom','feed'] as const)buttons.push([k+' '+settings[k],()=>{const vals=['rendah','sedang','tinggi'] as const;adjust({...settings,[k]:vals[(vals.indexOf(settings[k])+1)%3]});}]);buttons.push(['Periksa nozzle',()=>adjust({...settings,clean:!settings.clean})]);if(r?.passes.length)buttons.push(['Tulis dugaan',()=>enterNote('Dugaan Anda',hyp,explain)],['Tulis perubahan',()=>enterNote('Perubahan yang Anda pilih',corr,correct)]);}
 if(r?.phase==='review'&&r.passes.length===2)buttons.push(['Tulis refleksi',()=>enterNote('Refleksi perbandingan Anda',reflection,reflect)]);
 if(r?.phase!=='closed')buttons.push([next,step]);}
 buttons.push(['Tutup',()=>useRd.getState().open(null)]);
 function download(){const file=new Blob([JSON.stringify({profile:version,official:false,runs:all},null,2)],{type:'application/json'}),url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download='S11-jurnal-lokal.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 const pfield=<K extends keyof Plan>(k:K,v:Plan[K])=>setPlan(current=>({...current,[k]:v}));
 const fields:OperationField[]=[];
 const textField=(id:string,label:string,value:string,onChange:(v:string)=>void)=>fields.push({id,label,value,kind:'text',onChange});
 const numberField=(id:string,label:string,value:number,onChange:(v:number)=>void,step=1)=>fields.push({id,label,value,kind:'number',step,onChange:v=>onChange(Number(v))});
 const choiceField=(id:string,label:string,value:string,options:readonly string[],onChange:(v:string)=>void)=>fields.push({id,label,value,kind:'select',options,onChange});
 if(!r&&operating){
  if(operation?.context==='integrated')textField('fluid','Lot fase cair (basis air)',plan.fluid,v=>pfield('fluid',v));
  textField('objective','Tujuan percobaan',plan.objective,v=>pfield('objective',v));
  choiceField('config','Konfigurasi alat',plan.config,[configurations[m],m==='wurster'?'Top spray':'Insert Wurster'],v=>pfield('config',v));
  if(m==='wurster'){
   numberField('core','Massa inti total (g)',plan.coreG,v=>pfield('coreG',v));
   numberField('density','Densitas curah (g/mL)',plan.density,v=>pfield('density',v),.01);
  }
  numberField('liquid','Umpan cair total (g)',plan.feedG,v=>pfield('feedG',v));
  numberField('solids','Padatan fase cair (%)',plan.solidsPct,v=>pfield('solidsPct',v));
 }else if(r&&operating){
  if(controls){
   for(const [key,label] of [['air','Setelan udara pengering'],['atom','Setelan atomisasi'],['feed','Setelan laju umpan']] as const){
    choiceField(key,label,settings[key],levels,v=>{const value=levels.find(item=>item===v);if(value)adjust(current=>({...current,[key]:value}));});
   }
   choiceField('nozzle','Kondisi nozzle pada model',settings.clean?'Bersih':'Gangguan',['Bersih','Gangguan'],v=>adjust(current=>({...current,clean:v==='Bersih'})));
   if(r.passes.length){textField('hypothesis','Dugaan pembanding',hyp,explain);textField('correction','Perubahan alikuot B',corr,correct);}
  }else if(primary==='compare')textField('reflection','Refleksi perbandingan',reflection,reflect);
  else if(primary==='sample'){
   choiceField('purpose','Tujuan sampel',dest,purposes,purpose);
   numberField('sample','Massa sampel (g)',qty,weigh,.001);
  }
 }
 const visible=r?.phase==='running'?r.passes.slice(0,-1):r?.passes??[];
 const results=visible.flatMap((pass,i)=>{
  const passLabel=i?'B':'A',balance=pass.result;
  const measured=[{label:'Rendemen basis kering · '+passLabel,value:balance.yieldPct.toFixed(1)+'%'},
   {label:'Air produk model · '+passLabel,value:balance.moisturePct.toFixed(2)+'% b/b'},
   {label:'Padatan tertangkap · '+passLabel,value:fmt(balance.productDry)+' g'},
   {label:'Kondisi partikel · '+passLabel,value:balance.sizeBand}];
  if(balance.coatEfficiency!==null)measured.push({label:'Efisiensi salut model · '+passLabel,value:balance.coatEfficiency.toFixed(1)+'%'});
  if(balance.observations.length)measured.push({label:'Temuan model · '+passLabel,value:balance.observations.map(key=>findings[key][0]).join(' · ')});
  return measured;
 });
 const subject=r?.plan??plan;
 const readings=[{label:m==='wurster'?'Identitas inti granul':'Identitas padatan pembawa',value:subject.raw||'Belum dipilih'},
  {label:'Lot fase cair',value:subject.fluid||'Belum dicatat'},
  {label:'Konfigurasi',value:subject.config},{label:'Umpan cair per alikuot',value:subject.feedG/2+' g'}];
 if(m==='wurster')readings.push({label:'Muatan inti per alikuot',value:subject.coreG/2+' g'});
 const recorded=visible.at(-1)?.result;
 if(recorded){const observed=visible.length===1?'A':'B';readings.push({label:'Laju umpan model · '+observed,value:recorded.feedKgH.toFixed(2)+' kg/jam'},
  {label:'Durasi model · '+observed,value:recorded.minutes.toFixed(1)+' menit'});}
 const returnHistory=useMemo(()=>{
  if(!attempt)return [];
  try{return readOperationHistory(attempt.machine,attempt.mode).map(item=>({label:item.id,value:item.events.length+' tindakan tersimpan'}));}
  catch{return [{label:'Riwayat latihan',value:'Belum dapat dibuka'}];}
 },[attempt]);
 const history=[...returnHistory,...(r?.samples??[]).map(row=>({label:row.id,value:fmt(row.mg)+' g · '+row.purpose}))];
 const status=!r?'Persiapan':r.phase==='running'?(moving?'Berjalan':'Dihentikan · menunggu penampungan'):
  r.phase==='ready'?'Siap':r.phase==='weighed'?'Bahan tertimbang':r.phase==='review'?'Hasil tertampung':'Percobaan selesai';
 const markers=useMemo(()=>{
  const root=models[m].root;
  root.updateWorldMatrix(true,true);
  const eye=camera.getWorldPosition(new Vector3());
  const ray=new Raycaster();
  const location=(id:Part)=>{
   const part=root.getObjectByName(id);
   if(!part)return null;
   const bounds=new Box3().setFromObject(part);
   if(bounds.isEmpty())return null;
   const direction=bounds.getCenter(new Vector3()).sub(eye);
   const distance=direction.length();
   if(distance<.21)return null;
   direction.normalize();ray.set(eye,direction);
   const first=ray.intersectObject(root,true).find(({object})=>{
    for(let candidate:Object3D|null=object;candidate;candidate=candidate.parent)if(!candidate.visible)return false;
    return true;
   });
   // The cue keeps the bearing of its named part, even when that part is behind the machine shell.
   const front=Math.min(distance,first?.distance??distance);
   const position=ray.ray.at(Math.max(.20,front-.13),new Vector3());
   return {position:root.worldToLocal(position),yaw:Math.atan2(-direction.x,-direction.z)};
  };
  return {primary:location(partByStep[primary]),stop:location('panel')};
 },[camera,models,m,operating,primary]);
 function machineClick(k:Method,event:{object:Object3D;nativeEvent:MouseEvent;stopPropagation:()=>void}){
  event.stopPropagation();
  if(event.nativeEvent.target!==gl.domElement)return;
  let object:Object3D|null=event.object;
  while(object&&!Object.hasOwn(labels[k],object.name))object=object.parent;
  const part=object?.name as Part|undefined;
  if(shown&&operation){
   if(operating&&m===k&&part){
    if(moving&&part==='panel')stop();
    else if(part===partByStep[primary])operate();
   }
   return;
  }
  if(!busy&&requestLearningEntry('pilot',k))return;
  if(m!==k||!shown){open(k);return;}
  if(part){if(part===sel&&part===partNow&&r&&r.phase!=='closed')step();else focus(part);}
 }
 return <>{methods.map(k=><group key={k} position={[sites[k][0],0,sites[k][1]]}><Target id={'s11-'+k} label={brandedMachine(particleMachines[k])} canActivate={rdCanInput} onSelect={()=>{if(shown&&operation||!busy&&requestLearningEntry('pilot',k))return;open(k);}}>
 <primitive object={models[k].root} onClick={(event:{object:Object3D;nativeEvent:MouseEvent;stopPropagation:()=>void})=>machineClick(k,event)}/></Target>
 {k===m&&shown&&operating&&!paused&&markers.primary&&<Target id={'engineering-object-'+m+'-'+primary} label={primaryLabel} ui disabled={busy||working} canActivate={allowed} onSelect={operate}>
  <group position={markers.primary.position} rotation={[0,markers.primary.yaw,0]}><mesh><boxGeometry args={[.22,.055,.014]}/><meshStandardMaterial color="#196052"/></mesh><CanvasSign text={primaryLabel} width={.21} height={.05} position={[0,0,.009]}/></group>
 </Target>}
 {k===m&&shown&&operating&&!paused&&moving&&markers.stop&&<Target id={'engineering-object-'+m+'-stop'} label="STOP" ui disabled={busy||working} canActivate={allowed} onSelect={stop}>
  <group position={markers.stop.position} rotation={[0,markers.stop.yaw,0]}><mesh><boxGeometry args={[.095,.055,.014]}/><meshStandardMaterial color="#a5222c"/></mesh><CanvasSign text="STOP" width={.08} height={.04} position={[0,0,.009]} bg="#a5222c"/></group>
 </Target>}
 <InstrumentFace method={k}/><CanvasSign text={k==='wurster'?'Penyalut Partikel':'Pengering Semprot'} sub={rdMachineBrand} width={.269} height={.070}
 position={k==='wurster'?[.455,1.69,.118]:[.962,1.236,-.024]} bg="#d5d4ce" fg="#292c36"/></group>)}
 <group position={[sites.desk[0],0,sites.desk[1]]}><primitive object={models.desk}/><CanvasSign text="Preparasi dan alikuot" sub="Identitas bahan · Timbang · Retain" position={[0,1.19,-.13]} width={.68} height={.10}/></group>
 {shown&&!paused&&operation?.context==='choice'&&<OperationContext machine={m} title={engineeringTitles[m]} worldNode={models[m].root.name} mode={operation.mode} spatial={spatial} busy={busy||working} message={msg}
  sources={resumeIntegrated?.plan.b02?integratedSources.slice(0,1):integratedSources} unavailable={unavailable} onStandalone={()=>void startPractice()}
  onIntegrated={m==='wurster'?startIntegrated:undefined} onBack={()=>leave(false)} onRoom={()=>leave(true)}/>}
 {shown&&!paused&&operation&&operation.context!=='choice'&&<OperationHmi machine={m} title={engineeringTitles[m]} worldNode={models[m].root.name} mode={operation.mode} spatial={spatial}
  context={operation.context} lot={r?.id??plan.lot} status={status} step={guidance} blocker={blocker} alarm={alarm} message={msg} busy={busy||working}
  material={engineeringMaterial(m,r,Boolean(moving))}
  fields={fields} readings={readings} results={results} history={history} actions={actions} safety={safety} running={Boolean(moving)}
  onDesktopPause={m==='wurster'&&platform==='desktop'?pause:undefined}
  help={description[m]} onBack={()=>leave(false)} onRoom={()=>leave(true)}/>}
 {spatial&&shown&&!operation&&<group position={[sites[m][0],1.5,sites[m][1]+.82]}><CanvasSign text={brandedMachine(particleMachines[m])} sub={msg||labels[m][sel]} width={1.05} height={.13}/>{buttons.map(([s,fn],j)=><Target key={j} id={'s11-xr-'+j} label={s} onSelect={fn}><group position={[(j%3-1)*.28,-.12-.08*Math.floor(j/3),0]}><mesh><boxGeometry args={[.27,.073,.012]}/><meshBasicMaterial color="#18514f"/></mesh><CanvasSign text={s} width={.26} height={.065} position={[0,0,.011]}/></group></Target>)}</group>}
 <Html wrapperClass="rd-host-overlay" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}>{!spatial&&!paused&&!operation&&(!panel||shown)&&<div className="coat-ui s11-ui" onClick={e=>e.stopPropagation()} onPointerDown={e=>e.stopPropagation()} onPointerUp={e=>e.stopPropagation()}>
 {!shown?<button className="coat-open" onClick={()=>open(m)}>Rekayasa partikel</button>:<section role="dialog" aria-label="Rekayasa partikel">
 <header><div><small>PILOT PLANT 04 · S11</small><h2>{brandedMachine(particleMachines[m])}</h2></div><button aria-label="Tutup rekayasa partikel" onClick={()=>{play(false);useRd.getState().open(null);}}>×</button></header>
 <div className="grid"><label>Alat<select value={m} onChange={e=>open(e.target.value as Method)}>{methods.map(k=><option key={k} value={k}>{brandedMachine(particleMachines[k])}</option>)}</select></label><label>Mode<select value={mode} onChange={e=>onMode(e.target.value as Mode)}>{modes.map(k=><option key={k}>{k}</option>)}</select></label></div>
 <div className="tools"><button onClick={()=>section(!cut)}>{cut?'Tampilan utuh':'Cutaway'}</button><button onClick={()=>play(!demo)}>{demo?'Jeda animasi':'Amati gerakan'}</button><button onClick={()=>overview(m)}>Seluruh alat</button><button onClick={()=>{camera.position.set(-11.17,2.02,-23.04);camera.lookAt(-16.7,1.06,-25.15);useRd.getState().open(null);}}>Lihat zona</button></div>
 <label>Fokus komponen<select value={sel} onChange={e=>focus(e.target.value as Part)}>{Object.entries(labels[m]).map(([k,name])=><option key={k} value={k}>{name}</option>)}</select></label>
 {mode!=='Assessment'&&<p>{description[m]}</p>}
 {mode==='Training'&&<details><summary>Panduan percobaan</summary><p>Telusuri komponen dalam potongan mesin. Identifikasi dan timbang dua alikuot setara. Jalankan A, amati hasil, ubah satu kondisi untuk B dan jelaskan perbedaannya.</p></details>}
 {mode!=='Explorer'&&<>
 {!r?<><label>Sumber bahan<select value={plan.b02} onChange={e=>setPlan({...plan,b02:e.target.value,raw:e.target.value})}><option value="">Trial independen · bahan plasebo</option>{m==='wurster'&&materials.map(x=><option key={x.id} value={x.id}>{x.id} · {x.remaining} g</option>)}</select></label>
 {([['lot','Identitas trial'],['raw',m==='wurster'?'Lot inti granul':'Lot padatan pembawa'],['fluid','Lot fase berbasis air'],['objective','Tujuan trial']] as const).map(([k,title])=><label key={k}>{title}<input value={plan[k]} readOnly={k==='raw'&&!!plan.b02} onChange={e=>pfield(k,e.target.value)}/></label>)}
 <label>Konfigurasi<select value={plan.config} onChange={e=>pfield('config',e.target.value)}><option>{configurations[m]}</option><option>{m==='wurster'?'Top spray':'Insert Wurster'}</option></select></label>
 <div className="grid">{m==='wurster'&&<><label>Massa inti total (g)<input type="number" value={plan.coreG} onChange={e=>pfield('coreG',+e.target.value)}/></label><label>Densitas curah (g/mL)<input type="number" step=".01" value={plan.density} onChange={e=>pfield('density',+e.target.value)}/></label></>}
 <label>Fase cair total (g)<input type="number" value={plan.feedG} onChange={e=>pfield('feedG',+e.target.value)}/></label><label>Padatan fase (%)<input type="number" value={plan.solidsPct} onChange={e=>pfield('solidsPct',+e.target.value)}/></label></div>
 <p>Dua alikuot A/B masing-masing {plan.feedG/2} g fase cair{m==='wurster'?' dan '+plan.coreG/2+' g inti':''}.</p>
 <label><input type="checkbox" checked={plan.qualified} onChange={e=>pfield('qualified',e.target.checked)}/> Identitas dan kesesuaian formula diperiksa</label><label><input type="checkbox" checked={plan.clean} onChange={e=>pfield('clean',e.target.checked)}/> Status kebersihan dan pengendalian debu diperiksa</label></>:
 <><h3>{r.id} · {r.plan.method==='wurster'?'Granul bersalut':'Mikropartikel matriks model'}</h3>
 {r.phase==='weighed'&&<label><input type="checkbox" checked={checked} onChange={e=>check(e.target.checked)}/> Jalur udara, filter dan wadah hasil siap</label>}
 {controls&&<><div className="grid">{([['air','Udara pengering'],['atom','Atomisasi'],['feed','Laju fase cair']] as const).map(([k,title])=><label key={k}>{title}<select value={settings[k]} onChange={e=>adjust({...settings,[k]:e.target.value})}>{['rendah','sedang','tinggi'].map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
 <label><input type="checkbox" checked={settings.clean} onChange={e=>adjust({...settings,clean:e.target.checked})}/> Jalur nozzle bersih</label>
 {r.passes.length>0&&<><label>Dugaan penyebab<input value={hyp} onChange={e=>explain(e.target.value)}/></label><label>Perubahan untuk alikuot B<input value={corr} onChange={e=>correct(e.target.value)}/></label></>}</>}
 {r.phase==='review'&&r.passes.length===2&&<label>Refleksi perbandingan<input value={reflection} onChange={e=>reflect(e.target.value)}/></label>}
 {r.phase==='closed'&&<><p>{r.reflection}</p><div className="grid"><label>Tujuan sampel<select value={dest} onChange={e=>purpose(e.target.value)}>{purposes.map(v=><option key={v}>{v}</option>)}</select></label><label>Massa sampel (g)<input type="number" step=".001" value={qty} onChange={e=>weigh(+e.target.value)}/></label></div><button onClick={()=>void send({act:'sample',id:r.id,purpose:dest,mg:Math.round(qty*1000)})}>Alokasikan sampel B</button>{r.samples.map(x=><p key={x.id}>{x.id} · {fmt(x.mg)} g · {x.purpose} · dialokasikan</p>)}
 <button onClick={()=>{newForm(true);setPlan(blank(m));check(false);explain('');correct('');reflect('');}}>Mulai trial baru</button></>}</>}
 {(!r||r.phase!=='closed')&&<button disabled={busy} onClick={step}>{next}</button>}
 {r&&r.passes.length>0&&<><Journal run={r}/>{mode==='Training'&&r.passes.at(-1)!.result.observations.map(k=><p key={k}>{findings[k][1]}</p>)}</>}
 {!!all.length&&<button onClick={download}>Unduh jurnal S11</button>}</>}
 <output aria-live="polite">{msg}</output><small>{version} · simulasi pendidikan lokal</small></section>}</div>}</Html></>;
}

import {usePilotStation} from '../particle-b02/pilotStations';
import {enterNote} from '../particle-b02/spatialNotes';
import {comparison} from './study';
