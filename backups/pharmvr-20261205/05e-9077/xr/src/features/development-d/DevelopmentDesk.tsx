import {reviewPortionMass} from './portionReview';
import {DevelopmentGuide} from '../development-05e/DevelopmentGuide';
import {workbookRecord} from '../development-05e/records';
import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {LabControls,button,read,type Control,type TestingPanelConfig} from '../analytical-c/LabControls';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {getPilotMode,usePilotMode,setPilotMode} from '../particle-b02/pilotStations';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {type ActivityId} from '../rd-wave6-activities/catalog';
import {materials,protocols,modelId,pairs,specimens,powderReadings,type Sample,type Pair,type Channel} from './science';
import {KEY,readBook,transact,revise,saveRisk,beginRun,stepRun,recordPortions,registerStudy,acquire,closeStudy,eligibleResults,evidence,findPilotRegistration,createPilotFromFormula,now,type Project,type Formula,type Notebook,type Mode} from './notebook';
import {entryPanel,useEntryActivity} from '../rd-universal-entry/route';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {learningPanel} from '../rd-tablet-entry/PressEntry';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import Target from '../../components/navigation/PremiumTouchTarget';
import {devInstruments} from '../rd-complex-r01/developmentPlan';
import {openWorkbookPractice,practiceNotebookBase,readWorkbookPractice,referenceLots,workbookEntries,workbookStorageLabel,writeWorkbookPractice,
 type WorkbookChoice,type WorkbookContext,type WorkbookEntry,type WorkbookSession} from './workbookSession04e';

const titles={design:'Proyek dan formula',risk:'Risiko dan kontrol',doe:'Eksperimen dua faktor',preform:'Penerimaan dan preparasi',dsc:'Kalorimetri DSC',ftir:'Spektroskopi ATR-FTIR',powder:'Pulvis dan pulveres',mould:'Suppositoria dan ovula',review:'Keputusan pengembangan'};
type Desk=keyof typeof titles;
const entry:Record<string,Desk>={design:'design',pre:'preform',formulation:'powder',review:'review'};
const destinations:Record<Desk,string>={design:'design',risk:'design',doe:'design',preform:'preform',dsc:'preform',ftir:'preform',powder:'formula',mould:'formula',review:'review'};
const sections:Record<string,Desk[]>={design:['design','risk','doe'],preform:['preform','dsc','ftir'],formula:['powder','mould'],review:['review']};
type Choice=[string,string];
function choose(label:string,value:string,choices:Choice[],change:(s:string)=>void,id?:string):Control{return {type:'select',label,value,choices:choices.map(([id,name])=>({id,name})),change,id};}
const same=(a:string[]):Choice[]=>a.map(k=>[k,k]);
const wire=(station:string,action:string,step:number,total:number,form?:string)=>window.dispatchEvent(new CustomEvent('pharmvr:d-motion',{detail:{station,action,step,total,form}}));
const display=(v:Record<string,unknown>)=>Object.entries(v).map(([k,x])=>k+' · '+String(x)).join('\n');
const areaNames:Record<string,string>={design:'01 · Desain formula',preform:'02 · Preformulasi',formula:'03 · Formulasi',review:'07 · Development Review'};
const hints:Record<Desk,string>={design:'Tetapkan pertanyaan eksperimen, QTPP dan satu CQA yang bisa diukur. Revisi membuat catatan baru.',risk:'Hubungkan atribut bahan dan parameter proses dengan perubahan CQA yang diperkirakan.',doe:'Bandingkan empat sudut faktorial, simpan tiga titik pusat, kemudian prediksi satu run terpisah.',preform:'Cocokkan dua lot dan siapkan pembanding sebelum memberi paparan.',dsc:'Rekam baseline, kedua komponen, pasangan awal dan pasangan terpapar dengan metode yang sama.',ftir:'Periksa latar, permukaan kontak dan identitas spesimen. Bandingkan pita bersama bukti termal.',powder:'Periksa penimbangan, pemuatan, pencampuran dan sampel dari dua posisi sebelum membagi dosis.',mould:'Cocokkan basis serta geometri, lalu dokumentasikan kalibrasi sepuluh rongga sebelum pengisian.',review:'Periksa formula, lot, alikuot, metode dan asal angka sebelum menyimpan keputusan.'};
const stationEntries:Record<Desk,WorkbookEntry>={design:'brief',risk:'risk',doe:'doe',preform:'identity',dsc:'dsc',ftir:'ftir',powder:'dose',mould:'mould',review:'review'};
const keysByArea={design:['brief','risk','doe'],pre:['identity','dsc','ftir','compatibility'],formulation:['balance','dose','bath','mould','ovula','chiller'],review:['review']};
const commandIds:Record<string,string>={
 'Simpan versi formula':'save-formula','Catat risiko':'save-risk','Mulai percobaan':'begin-run','Periksa ulang':'correct-run',
 'Tetapkan profil sebelum pembagian':'portion-profile','Catat pembagian pulvis ke pulveres':'record-portions',
 'Catat telaah variasi':'review-portions','Simpan interpretasi':'report','Daftarkan pasangan':'register-study',
 'Jalankan siklus termal':'acquire','Akuisisi spektrum':'acquire','Catat telaah kompatibilitas':'close-study',
 'Pindah ke DSC':'go-dsc','Pindah ke ATR-FTIR':'go-ftir','Simpan keputusan ELN':'save-review',
};
function WorkbookScopeChoice({choice,spatial,busy,message,onChoose,onMode,back,close}:{choice:WorkbookChoice;spatial:boolean;busy:boolean;message:string;onChoose:(scope:WorkbookContext)=>void;onMode:()=>void;back:()=>void;close:()=>void}){
 const panel=useRef<HTMLElement>(null),devices=useRequiredSceneDevices(),conf=workbookEntries[choice.entry];
 const text='Pilih bahan latihan yang disiapkan sistem atau gunakan proyek, versi formula dan lot pengembangan yang dapat ditelusuri.';
 return <DevelopmentGuide area={conf.area} entry={choice.entry} owner="development-d" training={choice.mode==='Training'&&!busy} spatial={spatial} room={close}>{demo=>learningPanel({step:'development-04e-context',title:conf.title,text:[message,text].filter(Boolean).join(' '),panel,devices,spatial,
  back,close,id:'development-04e-context-'+choice.entry,worldNode:'D.instrument.'+choice.entry,tool:conf.title,brandLine:'PharmVR · R&D',
  actions:[
   ...demo,{id:'standalone',label:'Langsung mulai latihan',description:'Bahan simulasi dan catatan latihan perangkat.',run:()=>onChoose('standalone'),disabled:busy},
   {id:'integrated',label:'Gunakan proyek dan lot pengembangan',description:'Buka formula yang sah dari jurnal pengembangan.',run:()=>onChoose('integrated'),disabled:busy},
   ...('contextual' in conf?[{id:'switch-mode',label:choice.mode==='Training'?'Gunakan Latihan Mandiri':'Gunakan Belajar Terpandu',run:onMode,disabled:busy}]:[]),
   {id:'back',label:'Kembali ke alat',run:back,disabled:busy},{id:'room',label:'Kembali ke ruangan',run:close,disabled:busy},
  ]})}</DevelopmentGuide>;
}
export default function DevelopmentDesk(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),started=useRd(s=>s.started);
 const v=useXR().isPresenting,stereo=useAppStore(s=>s.platform==='cardboard'),spatial=v||stereo,active=panel==='development-d',globalMode=usePilotMode();
 const [desk,openDesk]=useState<Desk>('design'),[book,setBook]=useState<Notebook>({schema:1,revision:0,projects:[]});
 const [choice,setChoice]=useState<WorkbookChoice|null>(null),[session,setSession]=useState<WorkbookSession|null>(null);
 const [instrumentPrep,setInstrumentPrep]=useState(0),[inRecord,setInRecord]=useState(false);
 const [taredRun,setTaredRun]=useState('');
 const [projectId,projectSelect]=useState(''),[formulaId,formulaSelect]=useState(''),[runId,runSelect]=useState(''),[studyId,studySelect]=useState('');
 const [form,setForm]=useState<Record<string,string>>({}),[message,notify]=useState(''),[busy,wait]=useState(false),[showCatalog,catalog]=useState(false),mutex=useRef(false);
 const selectedMode=session?.mode??globalMode;
 const p=book.projects.find(v=>v.id===projectId),visibleFormulas=p?.formulas.filter(v=>selectedMode==='Explorer'||v.authorMode===selectedMode)??[],f=visibleFormulas.find(v=>v.id===formulaId)??visibleFormulas.at(-1),experiments=p?.experiments.filter(e=>e.formula===f?.id)??[];
 const relevant=(id:string)=>desk==='doe'?id==='S14-QBD':desk==='powder'?id==='S03-POWDER':desk==='mould'?
  session?.entry==='ovula'?id==='S13-OVU':session?.entry==='mould'?id==='S13-SUP':id.startsWith('S13-'):false;
 const x=experiments.find(e=>e.run.id===runId&&relevant(e.run.caseId));const studies=p?.studies.filter(s=>s.formula===f?.id)??[],s=studies.find(s=>s.id===studyId);
 const analysis=desk==='dsc'||desk==='ftir'||desk==='preform',locked=x&&!x.report?x.mode:analysis&&s&&!s.argument?s.mode:null,mode=locked??selectedMode;
 const balanceTareNeeded=Boolean(session?.entry==='balance'&&x?.run.phase==='ready'&&
  protocols[x.run.caseId].operations[x.run.progress]?.id==='measure'&&taredRun!==x.run.id);
 const get=(key:string,def='')=>form[key]??def,put=(k:string,val:string)=>setForm(s=>({...s,[k]:val}));
 const field=(label:string,key:string,initial='',hint=''):Control=>({type:'text',label,value:get(key,initial),change:v=>put(key,v),hint,id:key});
 const option=(label:string,key:string,values:Choice[],initial=''):Control=>choose(label,get(key,initial),values,v=>put(key,v),key);
 const reset=()=>{setForm({});setInstrumentPrep(0);notify('');};
 const close=()=>{setChoice(null);setSession(null);useRd.getState().open(null);};
 const backToEntry=()=>{const k=session?.entry??choice?.entry;if(!k)return close();setChoice(null);setSession(null);useRd.getState().open(entryPanel(k));};
 function refresh(scope=session){try{setBook(scope?.context==='standalone'?readWorkbookPractice(scope.mode):readBook());}catch(e){notify((e as Error).message);}}
 function open(id:Desk){if(!rdCanInput()||useRd.getState().hudOpen)return;openDesk(id);reset();refresh();useRd.getState().open('development-d');}
 function visit(id:Desk){
  if(session&&destinations[id]===destinations[desk]){openDesk(id);setSession({...session,entry:stationEntries[id]});reset();return;}
  close();window.dispatchEvent(new CustomEvent('pharmvr:d-zone',{detail:destinations[id]}));open(id);
 }
 useEffect(()=>{const cb=(e:Event)=>{const id=(e as CustomEvent).detail;if(!session&&!choice&&Object.hasOwn(titles,id))open(id as Desk);};const sync=(e:StorageEvent)=>{if(e.key===KEY||e.key?.startsWith(practiceNotebookBase))refresh();};window.addEventListener('pharmvr:d-station',cb);window.addEventListener('storage',sync);return()=>{window.removeEventListener('pharmvr:d-station',cb);window.removeEventListener('storage',sync);};},[session,choice]);
 useEffect(()=>{const pick=(e:Event)=>{const shape=(e as CustomEvent).detail;if((shape==='Ovula'||shape==='Suppositoria')&&rdCanInput()){runSelect('');setForm(v=>({...v,shape}));}};window.addEventListener('pharmvr:d-shape',pick);return()=>window.removeEventListener('pharmvr:d-shape',pick);},[]);
 useLobbyDialogFocus(active&&!spatial&&!session&&!choice,'[aria-label="Buku kerja Pengembangan"]');
 function launch(k:string,request:Mode){
  if(!Object.hasOwn(workbookEntries,k)||request!=='Training'&&request!=='Practice'||getPilotMode()==='Assessment'||!rdCanInput()||paused||mutex.current)return false;
  reset();setSession(null);setChoice({entry:k as WorkbookEntry,mode:request});
  useRd.getState().open('development-d');return useRd.getState().panel==='development-d';
 }
 useEntryActivity('design',launch,keysByArea.design);
 useEntryActivity('pre',launch,keysByArea.pre);
 useEntryActivity('formulation',launch,keysByArea.formulation);
 useEntryActivity('review',launch,keysByArea.review);
 async function selectContext(context:WorkbookContext){
  if(!choice||!active||paused||!rdCanInput()||mutex.current||getPilotMode()==='Assessment')return;
  mutex.current=true;wait(true);
  const next={...choice,context},conf=workbookEntries[choice.entry];
  try{
   const local=context==='standalone'?await openWorkbookPractice(choice):undefined;
   const current=local?.book??readBook();
   const project=local?current.projects.find(p=>p.id===local.project):current.projects.find(p=>p.formulas.some(f=>f.authorMode===choice.mode));
   if(!project&&context==='integrated'&&choice.entry!=='brief'){notify('Belum ada versi formula yang sah dalam mode ini. Buat versi pada Perancangan Formula atau pilih Latihan Satu Alat.');return;}
   const formula=project?.formulas.slice().reverse().find(f=>f.authorMode===choice.mode);
   const validRun=(caseId:string)=>conf.desk==='doe'?caseId==='S14-QBD':conf.desk==='powder'?caseId==='S03-POWDER':
    conf.desk==='mould'&&(choice.entry==='ovula'?caseId==='S13-OVU':choice.entry==='mould'?caseId==='S13-SUP':caseId.startsWith('S13-'));
   const run=project?.experiments.slice().reverse().find(r=>r.formula===formula?.id&&r.mode===choice.mode&&validRun(r.run.caseId)&&!r.report);
   const study=project?.studies.slice().reverse().find(s=>s.formula===formula?.id&&s.mode===choice.mode);
   reset();openDesk(conf.desk);setBook(current);projectSelect(project?.id??'');formulaSelect(formula?.id??'');
   runSelect(run?.run.id??'');studySelect(study?.id??'');
   if(choice.entry==='ovula')setForm({shape:'Ovula'});
   setChoice(null);setSession(next);
  }catch(e){notify((e as Error).message);}finally{mutex.current=false;wait(false);}
 }
 async function save(fn:(b:Notebook)=>void,ok:string){
  if(mutex.current||!rdCanInput()||paused||session&&getPilotMode()==='Assessment')return;if(mode==='Explorer'){notify('Pilih mode operasional untuk mencatat trial lokal.');return;}
  mutex.current=true;wait(true);try{const next=await (session?.context==='standalone'?writeWorkbookPractice(session.mode,book.revision,fn):transact(book.revision,fn));setBook(next);notify(ok);return next;}catch(e){notify((e as Error).message);refresh();}finally{mutex.current=false;wait(false);}
 }
 function projectOf(b:Notebook){const current=b.projects.find(v=>v.id===projectId);if(!current||!f||!current.formulas.some(v=>v.id===f.id))throw Error('Pilih versi formula.');return current;}
 const write=(fn:(pr:Project,ff:Formula)=>void,msg:string)=>save(b=>{const pr=projectOf(b);if(f!.authorMode!==mode)throw Error('Versi ini berasal dari mode lain. Buat versi kerja dalam mode yang dipilih.');fn(pr,f!);},msg);
 const controls:Control[]=[];const info=(label:string,value:string)=>controls.push(read(label,value));
 const scene=destinations[desk],editable=mode!=='Explorer'&&!busy;
 const scopedShape=session?.entry==='ovula'?'Ovula':session?.entry==='mould'?'Suppositoria':undefined;
 let scopedPrimary='';
 let scopedTitle='';
 if(active&&!choice){
 if(!session)controls.push(locked?read('Mode percobaan terkunci',locked):choose('Mode pembelajaran',mode,same(['Explorer','Training','Practice','Assessment']),v=>{setPilotMode(v as Mode);reset();}),
  choose('Meja kerja',desk,Object.entries(titles),v=>visit(v as Desk)));
 else info('Penyimpanan',workbookStorageLabel(session.context));
 if(mode==='Training'&&!session)info('Vira',hints[desk]);
 if(mode==='Explorer')info('Fungsi meja',hints[desk]);
 controls.push(choose('Proyek tersimpan',p?.id??'',[['','Proyek baru'],...same(book.projects.filter(p=>!session||p.formulas.some(f=>f.authorMode===mode)).map(p=>p.id))],v=>{projectSelect(v);formulaSelect('');runSelect('');studySelect('');reset();},'project-select'));
 if(p&&f)controls.push(choose('Versi formula',f.id,same(visibleFormulas.map(f=>f.id)),v=>{formulaSelect(v);studySelect('');runSelect('');reset();},'formula-select'),read('Lot formula',f.lot+' · '+f.authorMode),read('Lot bahan formula',f.materialLots?f.ingredient+' · '+f.materialLots.ingredient+' / '+f.base+' · '+f.materialLots.base:'Belum tercatat pada versi historis'));
 if(desk==='design'||!f){
  scopedPrimary='save-formula';scopedTitle='Catat versi formula, QTPP dan CQA';
  controls.push(field('Kode proyek','project',p?.id??''),field('Lot prototipe','lot',f?.lot??''),field('Brief dan pertanyaan trial','brief',f?.brief??''),field('QTPP · target produk','target',f?.target??''),field('CQA yang diukur','cqa',f?.cqa??''),button(showCatalog?'Tutup database bahan':'Database bahan',()=>catalog(!showCatalog)));
  if(showCatalog)materials.forEach(m=>info(m.id+' · '+m.kind,m.role+' · lot '+m.lot+' · '+m.attribute));
  const opts=materials.filter(m=>m.kind!=='Kemasan').map(m=>[m.id,m.id+' · '+m.role] as Choice);
  controls.push(option('Bahan pertama','ingredient',[['','Pilih bahan'],...opts],f?.ingredient),option('Bahan kedua','base',[['','Pilih bahan'],...opts],f?.base),field('Fraksi massa bahan pertama (%)','percent',f?String(f.percent):''),read('Fraksi massa bahan kedua',get('percent',f?String(f.percent):'').trim()&&Number.isFinite(Number(get('percent',String(f?.percent))))?String(Number((100-Number(get('percent',String(f?.percent)))).toFixed(4)))+' %':'—'),
  button('Simpan versi formula',async()=>{const id=get('project',p?.id).trim();const b=await save(b=>{revise(b,id,{lot:get('lot',f?.lot).trim(),brief:get('brief',f?.brief),target:get('target',f?.target),cqa:get('cqa',f?.cqa),ingredient:get('ingredient',f?.ingredient),base:get('base',f?.base),percent:Number(get('percent',String(f?.percent))),authorMode:mode});},'Versi formula tersimpan.');if(b){projectSelect(id);formulaSelect(b.projects.find(a=>a.id===id)!.formulas.at(-1)!.id);runSelect('');studySelect('');setForm({});}},!editable,true));
 }
 if(p&&f){
 if(desk==='risk'){
  scopedPrimary='save-risk';scopedTitle='Hubungkan atribut bahan dan parameter dengan CQA';
  info('Target dan respons',f.target+' · '+f.cqa);controls.push(field('CMA · atribut material','cma'),field('CPP · parameter proses','cpp'),field('Hipotesis hubungan dengan CQA','hyp'),option('Prioritas telaah','priority',[['','Pilih'],...same(['rendah','sedang','tinggi'])]),field('Kontrol dan cara memeriksa','control'),button('Catat risiko',()=>write(pr=>{if(f.authorMode!==mode)throw Error('Gunakan mode versi formula untuk mencatat risiko.');saveRisk(pr,f.id,{cma:get('cma'),cpp:get('cpp'),hypothesis:get('hyp'),priority:get('priority'),control:get('control')});},'Risiko terkait versi formula tersimpan.'),!editable,true));
  p.risks.filter(r=>r.formula===f.id).forEach(r=>info(r.cma+' / '+r.cpp,r.priority+' · '+r.hypothesis+' · '+r.control));
 }
 if(desk==='powder'||desk==='mould'||desk==='doe'){
  const tests=experiments.filter(e=>relevant(e.run.caseId));controls.push(choose('Percobaan tersimpan',x?.run.id??'',[['','Percobaan baru'],...tests.map(t=>[t.run.id,t.run.caseId+' · '+t.run.id] as Choice)],v=>{runSelect(v);reset();},'run-select'));
  if(!x){
   scopedPrimary='begin-run';scopedTitle='Pilih dan mulai percobaan';
   const variant=get('variant','normal');if(desk==='mould')controls.push(scopedShape?read('Geometri cetakan',scopedShape):option('Geometri cetakan','shape',same(['Suppositoria','Ovula']),'Suppositoria'));
   controls.push(option('Kondisi trial','variant',[['normal','Normal'],['deviation','Dengan penyimpangan']],'normal'),button('Mulai percobaan',async()=>{const id:ActivityId=desk==='doe'?'S14-QBD':desk==='powder'?'S03-POWDER':(scopedShape??get('shape','Suppositoria'))==='Ovula'?'S13-OVU':'S13-SUP';let created='';const saved=await write(pr=>{created=beginRun(pr,f,id,mode,variant==='normal'?'normal':'deviation').run.id;},'Percobaan dibuka.');if(saved){runSelect(created);setForm({});}},!editable,true));}
  else{
   const a=protocols[x.run.caseId],r=x.run,op=a.operations[r.progress],coded=mode==='Assessment';
   if(op){scopedPrimary=r.phase==='held'?'correct-run':'perform-'+op.id;scopedTitle=r.phase==='held'?'Periksa penyimpangan sebelum melanjutkan':op.label;}
   info('Identitas eksperimen',r.caseId+' · '+r.id+' · '+r.lotId+' · '+r.progress+'/'+a.operations.length);
   if(r.phase==='held'){info('Status ditahan',a.deviation.observation);controls.push(option('Tindakan koreksi','fix',[['','Pilih tindakan'],...a.deviation.corrections.map(c=>[c.id,c.label] as Choice)]));}
   if(op&&r.phase==='ready'){if(mode==='Training'&&!session)info('Vira · tahap berikut',op.label);
    if(op.input?.kind==='quantity'){const k=op.input;controls.push(field(k.label,'input','',k.min+'–'+k.max+' · langkah '+k.step));}
    if(op.input?.kind==='choice'){const k=op.input;controls.push(option(k.label,'input',[['','Pilih'],...k.options.map(i=>[i.id,i.label] as Choice)]));}
    if(op.id==='confirm')controls.push(field('Prediksi atau hipotesis sebelum konfirmasi','prediction'));
   }
   if(balanceTareNeeded){
    scopedPrimary='balance-tare';scopedTitle='Tara wadah kosong';
    controls.push(button('TARA wadah',()=>{if(!editable||!rdCanInput()||getPilotMode()==='Assessment')return;setTaredRun(r.id);notify('Acuan netto wadah disiapkan. Masukkan massa yang tercatat pada trial dalam gram.');},!editable,true,scopedPrimary));
   }
   if(op)controls.push(button(r.phase==='held'?'Periksa ulang':op.label,async()=>{let msg='';let completed=false;
    const saved=await write(pr=>{const curr=pr.experiments.find(z=>z.run.id===r.id)!;const was=curr.run.progress;stepRun(curr,mode,get('input'),get('fix'),get('prediction'));const last=curr.run.observations.at(-1)!;completed=curr.run.progress>was;msg=coded?(last.outcome==='blocked'?'Tindakan belum dapat dicatat. Periksa data dan prosedur.':'Tindakan tercatat. Telaah pengukuran dan status alat.'):last.message;},'Pengamatan diperbarui.');
    if(saved){notify(msg);if(completed){setForm({});wire(desk,op.id,r.progress+1,a.operations.length,r.caseId);}}},!editable||balanceTareNeeded,true,r.phase==='held'?'correct-run':'perform-'+op.id));
   const shown=r.caseId==='S03-POWDER'?powderReadings(r.facts):r.facts;
   const measurements=coded||x.mode==='Assessment'?Object.fromEntries(Object.entries(shown).filter(([k,val])=>!/(?:selisih|prediksi|refleksi|efek|interaksi|variasi|kelengkungan|SD |rata-rata|kontrol|rasio|rekonsiliasi|selang|residu|model fit|sidik eksperimen)/i.test(k)&&(typeof val==='number'||/sampel|lot|unit|versi|setelan|kode produk|metode latihan|ID cetakan/i.test(k)))):shown;
   if(Object.keys(measurements).length)info('Data eksperimen sintetis',display(measurements));
   if(desk==='mould'&&r.facts['Basis terpilih'])info('Dasar kalibrasi cetakan',String(r.facts['Basis terpilih'])+' · '+r.facts['ID cetakan']+' · 10 rongga. Kapasitas berasal dari model isi basis kosong. Faktor penggantian dinyatakan dalam g penanda per g basis yang digantikan, khusus pasangan latihan ini. Suhu, pendinginan, dan cadangan mengikuti model yang dipilih.');
   if(r.phase==='complete'&&desk==='powder'){
    scopedPrimary=!x.portionPlan?'portion-profile':!x.portions?'record-portions':!x.portions.review?'review-portions':'report';
    scopedTitle=!x.portionPlan?'Tetapkan dasar pembagian':!x.portions?'Catat massa P01 sampai P10':!x.portions.review?'Telaah variasi antarunit':'Catat interpretasi';
    if(session)info('Dua jenis rekonsiliasi','Jumlah massa awal dan saldo menunjukkan neraca total. Massa per porsi menunjukkan variasi antarunit; kandungan zat belum diukur.');
    if(x.portions){
     const issued=session?.context==='standalone'?undefined:findPilotRegistration(f,mode,x.run.id);
     info('Wadah pulveres · penimbangan mahasiswa',x.portions.containers.map(v=>v.id+' · '+v.g+' g').join('\n'));
     info('Neraca massa pulvis',r.facts['Massa serbuk (g)']+' g awal · '+(x.portions.containers.reduce((n,v)=>n+Math.round(v.g*1000),0)/1000)+' g dalam 10 porsi · '+(issued?0:x.portions.unallocatedG)+' g tersedia · '+(issued?issued.reservedMassMg/1000:0)+' g diserahkan ke Pilot');
     const result=x.portions.review;
     if(result){
      info('Telaah massa individual',result.units.map(u=>u.id.split('/').at(-1)+' · '+u.g+' g · '+u.deviationPercent.toFixed(2)+' % dari target').join('\n'));
      info('Variasi per unit',result.meanG.toFixed(3)+' g rerata · SD sampel '+result.sampleSdG.toFixed(3)+' g · RSD '+result.rsdPercent.toFixed(2)+'% · '+result.outsideCount+'/10 di luar profil '+result.profile);
      info('Tindakan tercatat',result.action);
     }else controls.push(...(x.portionPlan?[read('Profil pembagian tersimpan',x.portionPlan.profile+' · '+x.portionPlan.targetG+' g ± '+x.portionPlan.limitPercent+'%')]:[field('Target massa per porsi (g)','portionTarget'),field('Batas deviasi per unit dalam profil (%)','portionLimit'),field('Identitas dan dasar profil latihan','portionProfile')]),field('Tindakan dan tindak lanjut pembagian','portionAction'),
      button('Catat telaah variasi',()=>write(pr=>{
       const target=pr.experiments.find(v=>v.run.id===r.id)?.portions;
       if(!target||target.review)throw Error('Periksa riwayat pembagian sebelum menelaah.');
       const plan=x.portionPlan;target.review=reviewPortionMass(target.containers,plan?.targetG??Number(get('portionTarget').replace(',','.')),plan?.limitPercent??Number(get('portionLimit').replace(',','.')),plan?.profile??get('portionProfile'),get('portionAction'));
      },'Telaah sepuluh unit tersimpan.'),!editable));
     if(issued)info('Penyerahan terdaftar',issued.pilotLot+' · '+issued.studyId+' · '+issued.mode);
     else if(session?.context!=='standalone'){controls.push(option('Studi preformulasi untuk Pilot','issueStudy',[['','Pilih studi tertelaah'],...studies.filter(s=>s.argument&&s.mode===mode).map(s=>[s.id,s.id+' · '+s.pair] as Choice)]),field('Densitas curah terdokumentasi (g/mL)','issueDensity'),button('Serahkan sisa pulvis ke Pilot',async()=>{
      if(mutex.current||!rdCanInput()||paused)return;mutex.current=true;wait(true);
      try{const d=await createPilotFromFormula(book.revision,p.id,f.id,get('issueStudy'),r.id,mode,Number(get('issueDensity')));notify('Lot Pilot terbentuk · '+d.pilotLot);refresh();}
      catch(e){notify((e as Error).message);}finally{mutex.current=false;wait(false);}
     },!editable,true));}
     if(issued)controls.push(button('Buka operasi Pilot',()=>{location.assign('?zone=sampling');}));
    }
    else if(!x.portionPlan)controls.push(field('Target massa per porsi (g)','planG'),field('Batas deviasi per unit dalam profil (%)','planLimit'),field('Identitas dan dasar profil latihan','planSource'),button('Tetapkan profil sebelum pembagian',()=>write(pr=>{
     const trial=pr.experiments.find(z=>z.run.id===r.id)!;
     const targetG=Number(get('planG').replace(',','.')),limitPercent=Number(get('planLimit').replace(',','.')),profile=get('planSource').trim();
     if(trial.portionPlan||trial.portions||!Number.isFinite(targetG)||targetG<=0||!Number.isFinite(limitPercent)||limitPercent<=0||limitPercent>=100||profile.length<4)throw Error('Periksa target, batas dan dasar profil pembagian.');
     trial.portionPlan={targetG,limitPercent,profile,at:now()};
    },'Profil pembagian ditetapkan.'),!editable));
    else controls.push(field('Massa terukur P01 sampai P10 (g)','portions','','Sepuluh hasil timbang, pisahkan dengan spasi.'),button('Catat pembagian pulvis ke pulveres',()=>write(pr=>recordPortions(pr.experiments.find(v=>v.run.id===r.id)!,mode,get('portions')),'Sepuluh etiket dan neraca massa tersimpan.'),!editable));
   }
   if(x.prediction)info('Prediksi sebelum konfirmasi',x.prediction);
   if(r.phase==='complete'){
    if(!scopedPrimary){scopedPrimary=x.report?'':'report';scopedTitle=x.report?'Telaah hasil model':'Catat interpretasi dan keterbatasan';}
    if(x.report)info('Interpretasi peneliti',x.report);else controls.push(field('Interpretasi, keterbatasan dan usul kendali','report'),button('Simpan interpretasi',()=>write(pr=>{const v=get('report').trim();if(!v||x.mode!==mode)throw Error('Isi interpretasi dalam mode eksperimen.');pr.experiments.find(z=>z.run.id===r.id)!.report=v;},'Interpretasi terikat pada eksperimen.'),!editable,true));
   }
   const others=p.experiments.filter(t=>t.mode===mode&&t.run.caseId===r.caseId&&t.run.phase==='complete'&&t.run.id!==r.id);if(others.length&&r.phase==='complete'&&!coded&&x.mode!=='Assessment'){
    controls.push(option('Bandingkan eksperimen','compare',[['','Pilih trial pembanding'],...others.map(o=>[o.run.id,o.formula+' · '+o.run.id] as Choice)]));const other=others.find(o=>o.run.id===get('compare'));if(other)info('Pembacaan pembanding',display(Object.fromEntries(Object.entries(other.run.facts).filter(([,v])=>typeof v==='number'))));}
  }
 }
 if(analysis){
  controls.push(choose('Studi kompatibilitas',s?.id??'',[['','Studi baru'],...studies.map(s=>[s.id,s.id+' · '+s.pair] as Choice)],v=>{studySelect(v);reset();},'study-select'));
  if(!s){
   scopedPrimary='register-study';scopedTitle='Periksa label, lot dan pembanding';
   const pair=get('pair','API–eksipien') as Pair,expected=pairs[pair],verifiedLots=session?referenceLots(f,p,pair,session.context):null;
   controls.push(option('Pasangan yang diuji','pair',same(Object.keys(pairs)),'API–eksipien'),read('Identitas bahan pembanding',expected.join(' / ')));
   if(verifiedLots){
    info('Label sumber yang disiapkan',expected[0]+' · '+(verifiedLots[0]||'Prototipe belum tersedia')+' / '+expected[1]+' · '+verifiedLots[1]);
    if(mode==='Training')controls.push(button('Pindai label kedua wadah',()=>{
     setForm(state=>({...state,identityA:expected[0],identityB:expected[1],lotA:verifiedLots[0],lotB:verifiedLots[1]}));notify('Label terbaca. Periksa kecocokan sebelum mendaftarkan pasangan.');
    },busy,false,'scan-labels'));
   }
   controls.push(field('Identitas pada wadah A','identityA'),field('Identitas pada wadah B','identityB'),field('Lot bahan atau produk A','lotA'),field('Lot bahan atau kemasan B','lotB'),option('Kondisi penyimpanan model','condition',[['awal','Awal'],['paparan','Paparan latihan']],'awal'),field('Pemeriksaan identitas dan preparasi','prep'),button('Daftarkan pasangan',async()=>{
    let id='';
    if(verifiedLots?.some((lot,i)=>!lot||lot!==get(i?'lotB':'lotA').trim())){notify('DITAHAN · lot hasil pemeriksaan berbeda dari sumber yang disiapkan. Cocokkan ulang label sebelum mendaftar.');return;}
    const b=await write(pr=>{id=registerStudy(pr,f,mode,pair,get('lotA'),get('lotB'),get('condition','awal'),get('prep'),get('identityA'),get('identityB')).id;},'Studi dan kontrol terdaftar.');
    if(b){studySelect(id);reset();notify('Studi dan kontrol terdaftar · '+id);}
   },!editable,true));}
  else{info('Identitas dan kondisi',s.pair+' · '+s.lotA+' / '+s.lotB+' · '+s.condition+' · '+s.preparation);
   if(desk==='preform'){
    scopedPrimary=s.argument?'':s.data.length===10?'close-study':s.data.filter(d=>d.ch==='DSC').length===5?'go-ftir':'go-dsc';
    scopedTitle=s.argument?'Tinjau perbandingan dan keterbatasan':scopedPrimary==='close-study'?'Catat telaah kompatibilitas':'Siapkan pembanding pada instrumen';
    info('Rancangan kontrol','Blanko per instrumen, komponen A dan B secara terpisah, pasangan awal dan pasangan pascapaparan. Dokumentasikan preparasi, cara kontak dan kondisi pembanding.');
    controls.push(button('Pindah ke DSC',()=>visit('dsc')),button('Pindah ke ATR-FTIR',()=>visit('ftir')));
   }
   else{const ch:Channel=desk==='dsc'?'DSC':'ATR-FTIR',rs=s.data.filter(d=>d.ch===ch);
    info('Metode',modelId+'/'+ch+' · '+(ch==='DSC'?'Pan sampel dan referensi · sinyal spesifik endotermik positif':'Kristal ATR · latar dan kontak sampel'));
    const fallback=session&&mode==='Training'?specimens.find(sp=>!rs.some(d=>d.s===sp))??'Blanko':'Blanko';
    const specimen=get('specimen',fallback) as Sample;
    if(!session||rs.length<specimens.length)controls.push(choose('Spesimen pada instrumen',specimen,same(specimens),v=>{put('specimen',v);setInstrumentPrep(0);},'specimen'));
    const setup=ch==='DSC'?['Siapkan pan sampel dan pan referensi','Tempatkan pan dan tutup sel termal']:
     ['Bersihkan dan periksa kristal ATR',specimen==='Blanko'?'Siapkan pengukuran background':'Tempatkan sampel dan atur kontak kristal'];
    if(session&&rs.length<specimens.length&&instrumentPrep<setup.length){
     scopedPrimary='instrument-prep-'+instrumentPrep;scopedTitle=setup[instrumentPrep];
     controls.push(button(scopedTitle,()=>{
      if(!editable||!rdCanInput()||getPilotMode()==='Assessment')return;
      setInstrumentPrep(instrumentPrep+1);notify('Persiapan alat tercatat pada siklus ini.');
     },!editable,true,scopedPrimary));
    }else if(!session||rs.length<specimens.length){
     scopedPrimary='acquire';scopedTitle=ch==='DSC'?'Jalankan siklus termal':'Akuisisi spektrum';
     controls.push(button(scopedTitle,async()=>{
      const saved=await write(pr=>acquire(pr.studies.find(v=>v.id===s.id)!,ch,specimen,mode),'Pembacaan tersimpan.');
      if(saved){wire(desk,specimen,rs.length+1,5);if(session){put('specimen',specimens.find(sp=>sp!==specimen&&!rs.some(d=>d.s===sp))??specimen);setInstrumentPrep(0);}}
     },!editable||!!s.argument,true));
    }else{scopedTitle='Baca kurva dan bandingkan kontrol';scopedPrimary=s.data.length===10&&!s.argument?'close-study':'';}
    if(session&&ch==='ATR-FTIR'&&rs.length===specimens.length)controls.push(button('Bersihkan kristal setelah seri',()=>{
     setInstrumentPrep(1);notify('Pemeriksaan kebersihan kristal selesai.');
    },!editable||instrumentPrep===1,false,'clean-ftir'));
    if(session&&rs.length===specimens.length&&ch==='DSC')controls.push(button('Lanjutkan pembanding di ATR-FTIR',()=>visit('ftir'),busy,false,'go-ftir'));
    if(rs.length){controls.push({type:'plot',label:ch==='DSC'?'Termogram komparatif':'Spektrum komparatif',xLabel:ch==='DSC'?'Suhu (°C)':'Bilangan gelombang (cm⁻¹)',yLabel:rs[0].unit,lines:rs.map(d=>({name:d.s,points:d.points}))});const last=rs.at(-1)!;const high=last.points.reduce((a,b)=>a.y>b.y?a:b);info('Pembacaan terakhir',last.s+' · '+last.points.length+' titik · maksimum '+high.y+' '+last.unit+' pada '+high.x+' '+last.xUnit);}
   }
   info('Pembacaan tersimpan',s.data.map(d=>d.ch+' / '+d.s).join(' · ')||'Belum ada pengukuran');
   if(mode!=='Assessment')info('Batas interpretasi','Kurva sintetis menunjukkan respons model. Perubahan satu puncak perlu dibandingkan dengan kontrol, pengaruh preparasi dan metode independen sebelum menyimpulkan kompatibilitas.');
   if(s.argument)info('Interpretasi dan tindak lanjut',s.argument+' · '+s.next);else controls.push(field('Argumentasi dan keterbatasan','argument'),field('Pemeriksaan lanjutan independen','next'),button('Catat telaah kompatibilitas',()=>write(pr=>closeStudy(pr.studies.find(v=>v.id===s.id)!,mode,get('argument'),get('next')),'Telaah studi tersimpan.'),!editable));
  }
 }
 if(desk==='review'){
  scopedPrimary='save-review';scopedTitle='Periksa bukti dan catat keputusan pengembangan';
  const localRuns=p.experiments.filter(t=>t.formula===f.id&&t.mode===mode&&t.run.phase==='complete'),localStudies=p.studies.filter(s=>s.formula===f.id&&s.mode===mode&&s.argument);
  info('ELN versi ini',[...localRuns.map(x=>x.run.caseId+' · '+x.run.id+' · '+(x.report||'interpretasi terbuka')),...localStudies.map(s=>s.pair+' · '+s.id+' · '+s.argument)].join('\n')||'Belum ada eksperimen yang selesai untuk versi ini.');
  if(session?.context!=='standalone'){
   let pilot='',results:ReturnType<typeof eligibleResults>=[];try{pilot=findPilotRegistration(f,mode)?.pilotLot??'';results=eligibleResults(f,mode);}catch{pilot='Jurnal sumber perlu diperiksa';}
   info('Lot di Pilot Plant',pilot||'Belum ada trial Pilot di browser ini.');
   controls.push(option('Hasil LIMS dengan lot asal yang sama','test',[['','Pilih hasil 05'],...results.map(t=>[t.id,t.id+' · '+t.methodVersion] as Choice)]),button('Tautkan hasil Pilot dan LIMS',()=>write(pr=>{const link=evidence(f,get('test'),mode);if(pr.links.some(v=>v.projectFormula===f.id&&v.test===link.test))throw Error('Hasil ini sudah ditautkan.');pr.links.push(link);},'Jejak lot, alikuot dan metode tersimpan.'),!editable));
  }
  const links=p.links.filter(v=>v.projectFormula===f.id&&v.mode===mode&&v.study&&v.experiment);links.forEach(l=>info('Hasil '+l.test,l.projectFormula+' → '+l.study+' → '+l.experiment+' → '+l.lot+' → '+l.sourceAliquot+' → '+l.aliquot+' · '+l.method+' · '+l.mode+' · '+l.source+'\n'+l.values.map(v=>v.label+' '+v.value+' '+v.unit).join('\n')));
  const old=p.links.filter(v=>v.projectFormula===f.id&&(!v.study||!v.experiment));if(old.length)info('Histori versi sebelumnya',old.map(v=>v.test+' · '+v.method+' · asal transaksi formula belum dibuktikan').join('\n'));
  controls.push(option('Keputusan pengembangan','decision',[['','Pilih'],...same(['Lanjutkan trial','Revisi formula','Tahan untuk investigasi'])]),field('Alasan dan rencana tindak lanjut','reason'),button('Simpan keputusan ELN',()=>write(pr=>{if(!get('decision')||!get('reason').trim())throw Error('Isi keputusan dan alasan.');const references=[...localRuns.map(e=>e.run.id),...localStudies.map(s=>s.id),...links.map(v=>v.test)];if(!references.length)throw Error('Selesaikan satu studi modular atau tautkan hasil bermetode.');pr.notes.push({at:now(),formula:f.id,mode,decision:get('decision'),reason:get('reason').trim(),references});},'Keputusan ELN tersimpan.'),!editable,true));
  p.notes.filter(n=>n.formula===f.id).forEach(n=>info(n.decision,n.reason+' · '+n.references.join(' / ')));
  if(session?.context!=='standalone')controls.push(button('Ke meja sampling Pilot 04',()=>{location.assign('?zone=sampling');}),button('Ke penerimaan sampel 05',()=>{close();window.dispatchEvent(new CustomEvent('pharmvr:c-zone',{detail:'intake'}));}));
 }
 }
 }
 const visible=entry[area],conf=session?workbookEntries[session.entry]:null;
 const facts=x?.run.facts;
 const displayFact=(key:string,unit:string)=>facts?.[key]!=null?facts[key]+' '+unit:'Menunggu pembacaan model';
 if(session?.entry==='balance'){
  const tare=x&&taredRun===x.run.id?'Referensi tara siap':'Tara belum dikonfirmasi pada siklus ini';
  controls.unshift(read('Monitor instrumen',`NERACA FORMULASI · NETTO / g\n${tare}\nMassa tercatat · ${displayFact('Massa serbuk (g)','g')}\nWadah sumber · ${f?.lot??'Pilih versi formula'}`));
 }
 if(session?.entry==='bath')controls.unshift(read('Monitor instrumen',`PENYIAPAN BASIS · °C\nWadah · ${facts?.['Wadah']??'Siapkan bejana'}\nBasis · ${facts?.['Basis terpilih']??'Pilih basis pada metode'}\nSuhu awal model · ${displayFact('Suhu awal bejana model (°C)','°C')}\nSuhu basis cair model · ${displayFact('Suhu basis cair model (°C)','°C')}`));
 if(session?.entry==='chiller')controls.unshift(read('Monitor instrumen',`PENDINGIN CETAKAN · °C / menit\nCetakan · ${facts?.['ID cetakan']??'Pilih cetakan'}\nSuhu ruang model · ${displayFact('Suhu ruang chiller model (°C)','°C')}\nWaktu program model · ${displayFact('Waktu pendinginan model (menit)','menit')}`));
 if(session?.entry==='dsc'||session?.entry==='ftir'){
  const thermal=session.entry==='dsc',ch=thermal?'DSC':'ATR-FTIR',records=s?.data.filter(d=>d.ch===ch)??[];
  const recent=records.at(-1),background=records.some(d=>d.s==='Blanko');
  const stage=!s?'Daftarkan spesimen':records.length===5?'Seri tersimpan':instrumentPrep===0?'Persiapan':instrumentPrep===1?'Pemeriksaan pemasangan':'Siap akuisisi';
  controls.unshift(read('Monitor instrumen',`${ch} · ${thermal?'ALIRAN PANAS SPESIFIK / W/g':'ABSORBANSI / AU'}\n${stage} · ${records.length}/5 spesimen tercatat\n${thermal?'Baseline termal':'Background ATR'} · ${background?'Tersimpan':'Belum diambil'}\nRevisi metode · ${modelId}/${ch}\nSpesimen terakhir · ${recent?.s??'Belum ada pembacaan'}`));
 }
 const actions=controls.map(c=>c.type==='button'&&!c.id&&commandIds[c.label]?{...c,id:commandIds[c.label]}:c);
 const main=actions.find((c):c is Extract<Control,{type:'button'}>=>c.type==='button'&&c.id===scopedPrimary);
 const part=conf&&session?devInstruments.find(i=>i.id===session.entry):undefined;
 const testing:TestingPanelConfig|undefined=conf&&session?{entry:session.entry,worldNode:'D.instrument.'+session.entry,mode:session.mode,context:session.context,kind:conf.kind,displayFirst:conf.kind==='electronic',
  development:active&&mode!=='Assessment'?workbookRecord(conf.area,session.entry,session.context,mode,p,f,x,s):undefined,onRecordVisible:setInRecord,
  status:x?.run.phase==='held'?'Ditahan':busy?'Mencatat':x?.report||s?.argument?'Hasil tersimpan':balanceTareNeeded?'Menunggu tara':'Siap',primary:scopedPrimary,back:backToEntry,
  sourceAuthority:workbookStorageLabel(session.context),blocker:x?.run.phase==='held'?'Periksa pengamatan dan catat tindakan koreksi sebelum melanjutkan.':balanceTareNeeded?'Tara wadah diperlukan sebelum pencatatan massa netto.':message.startsWith('DITAHAN')?message:null,
  step:{id:scopedPrimary||'read-record',title:scopedTitle||'Telaah identitas dan histori',where:balanceTareNeeded?'Terminal neraca dan wadah kosong di atas pan.':conf.title+'.',
   how:balanceTareNeeded?'Gunakan TARA wadah sebelum memasukkan massa bahan.':hints[desk],
   why:'Catatan ini menjaga hubungan tindakan, versi formula, lot dan hasil pengamatan.',outcome:'Setelah tindakan sah, status dan histori pada konteks ini akan diperbarui.'},
  help:'Cocokkan identitas lot, versi formula dan catatan metode dengan alat atau dokumen yang dipilih.'}:undefined;
 return <>{started&&visible&&!panel&&!paused&&!spatial&&<Html onOcclude={()=>{}} wrapperClass="rd-host-overlay c-short-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-short"><button onClick={()=>open(visible)}>Buku kerja pengembangan</button></div></Html>}
 {active&&!paused&&choice&&<WorkbookScopeChoice choice={choice} spatial={spatial} busy={busy} message={message} onChoose={selectContext}
  onMode={()=>{setChoice({...choice,mode:choice.mode==='Training'?'Practice':'Training'});notify('');}} back={backToEntry} close={close}/>}
 {active&&!paused&&!choice&&<><LabControls facility="Pengembangan" context={areaNames[scene]} title={conf?.title??titles[desk]} section={desk+'-'+projectId+'-'+formulaId+'-'+(x?.run.progress??'')} controls={actions}
  message={message} close={close} spatial={spatial} testing={testing}/>{spatial&&!inRecord&&<SpatialNotebook/>}</>}
 {active&&!paused&&!inRecord&&part&&main&&!main.disabled&&part.id!=='brief'&&part.id!=='review'&&<Target ui id={'d04e-'+part.id+'-'+main.id} label={main.label}
  canActivate={()=>rdCanInput()&&!busy&&getPilotMode()!=='Assessment'} onSelect={main.run}>
  <group position={[part.x,part.y+.31,part.z+.44]}><mesh><boxGeometry args={[.34,.064,.016]}/><meshStandardMaterial color="#175965"/></mesh>
  <CanvasSign text={main.label} width={.322} height={.048} position={[0,0,.013]} bg="#175965"/></group></Target>}
 </>;
}

