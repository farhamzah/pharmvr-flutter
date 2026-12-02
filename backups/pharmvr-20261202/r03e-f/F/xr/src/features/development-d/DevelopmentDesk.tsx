import {reviewPortionMass} from './portionReview';
import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {LabControls,button,read,type Control} from '../analytical-c/LabControls';
import {useRd,rdCanInput} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {usePilotMode,setPilotMode} from '../particle-b02/pilotStations';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {type ActivityId} from '../rd-wave6-activities/catalog';
import {materials,protocols,modelId,pairs,specimens,powderReadings,type Sample,type Pair,type Channel} from './science';
import {KEY,readBook,transact,revise,saveRisk,beginRun,stepRun,recordPortions,registerStudy,acquire,closeStudy,eligibleResults,evidence,findPilotRegistration,createPilotFromFormula,now,type Project,type Formula,type Notebook,type Mode} from './notebook';

const titles={design:'Proyek dan formula',risk:'Risiko dan kontrol',doe:'Eksperimen dua faktor',preform:'Penerimaan dan preparasi',dsc:'Kalorimetri DSC',ftir:'Spektroskopi ATR-FTIR',powder:'Pulvis dan pulveres',mould:'Suppositoria dan ovula',review:'Keputusan pengembangan'};
type Desk=keyof typeof titles;
const entry:Record<string,Desk>={design:'design',pre:'preform',formulation:'powder',review:'review'};
const destinations:Record<Desk,string>={design:'design',risk:'design',doe:'design',preform:'preform',dsc:'preform',ftir:'preform',powder:'formula',mould:'formula',review:'review'};
const sections:Record<string,Desk[]>={design:['design','risk','doe'],preform:['preform','dsc','ftir'],formula:['powder','mould'],review:['review']};
type Choice=[string,string];
function choose(label:string,value:string,choices:Choice[],change:(s:string)=>void):Control{return {type:'select',label,value,choices:choices.map(([id,name])=>({id,name})),change};}
const same=(a:string[]):Choice[]=>a.map(k=>[k,k]);
const wire=(station:string,action:string,step:number,total:number,form?:string)=>window.dispatchEvent(new CustomEvent('pharmvr:d-motion',{detail:{station,action,step,total,form}}));
const display=(v:Record<string,unknown>)=>Object.entries(v).map(([k,x])=>k+' · '+String(x)).join('\n');
const areaNames:Record<string,string>={design:'01 · Desain formula',preform:'02 · Preformulasi',formula:'03 · Formulasi',review:'07 · Development Review'};
const hints:Record<Desk,string>={design:'Tetapkan pertanyaan eksperimen, QTPP dan satu CQA yang bisa diukur. Revisi membuat catatan baru.',risk:'Hubungkan atribut bahan dan parameter proses dengan perubahan CQA yang diperkirakan.',doe:'Bandingkan empat sudut faktorial, simpan tiga titik pusat, kemudian prediksi satu run terpisah.',preform:'Cocokkan dua lot dan siapkan pembanding sebelum memberi paparan.',dsc:'Rekam baseline, kedua komponen, pasangan awal dan pasangan terpapar dengan metode yang sama.',ftir:'Periksa latar, permukaan kontak dan identitas spesimen. Bandingkan pita bersama bukti termal.',powder:'Periksa penimbangan, pemuatan, pencampuran dan sampel dari dua posisi sebelum membagi dosis.',mould:'Cocokkan basis serta geometri, lalu dokumentasikan kalibrasi sepuluh rongga sebelum pengisian.',review:'Periksa formula, lot, alikuot, metode dan asal angka sebelum menyimpan keputusan.'};
export default function DevelopmentDesk(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),started=useRd(s=>s.started);
 const v=useXR().isPresenting,stereo=useAppStore(s=>s.platform==='cardboard'),spatial=v||stereo,active=panel==='development-d',globalMode=usePilotMode();
 const [desk,openDesk]=useState<Desk>('design'),[book,setBook]=useState<Notebook>({schema:1,revision:0,projects:[]});
 const [projectId,projectSelect]=useState(''),[formulaId,formulaSelect]=useState(''),[runId,runSelect]=useState(''),[studyId,studySelect]=useState('');
 const [form,setForm]=useState<Record<string,string>>({}),[message,notify]=useState(''),[busy,wait]=useState(false),[showCatalog,catalog]=useState(false),mutex=useRef(false);
 const p=book.projects.find(v=>v.id===projectId),visibleFormulas=p?.formulas.filter(v=>globalMode==='Explorer'||v.authorMode===globalMode)??[],f=visibleFormulas.find(v=>v.id===formulaId)??visibleFormulas.at(-1),experiments=p?.experiments.filter(e=>e.formula===f?.id)??[];
 const relevant=(id:string)=>desk==='doe'?id==='S14-QBD':desk==='powder'?id==='S03-POWDER':desk==='mould'?id.startsWith('S13-'):false;
 const x=experiments.find(e=>e.run.id===runId&&relevant(e.run.caseId));const studies=p?.studies.filter(s=>s.formula===f?.id)??[],s=studies.find(s=>s.id===studyId);
 const analysis=desk==='dsc'||desk==='ftir'||desk==='preform',locked=x&&!x.report?x.mode:analysis&&s&&!s.argument?s.mode:null,mode=locked??globalMode;
 const get=(key:string,def='')=>form[key]??def,put=(k:string,val:string)=>setForm(s=>({...s,[k]:val}));
 const field=(label:string,key:string,initial='',hint=''):Control=>({type:'text',label,value:get(key,initial),change:v=>put(key,v),hint});
 const option=(label:string,key:string,values:Choice[],initial=''):Control=>choose(label,get(key,initial),values,v=>put(key,v));
 const reset=()=>{setForm({});notify('');};const close=()=>useRd.getState().open(null);
 function refresh(){try{setBook(readBook());}catch(e){notify((e as Error).message);}}
 function open(id:Desk){if(!rdCanInput()||useRd.getState().hudOpen)return;openDesk(id);reset();refresh();useRd.getState().open('development-d');}
 function visit(id:Desk){close();window.dispatchEvent(new CustomEvent('pharmvr:d-zone',{detail:destinations[id]}));open(id);}
 useEffect(()=>{const cb=(e:Event)=>{const id=(e as CustomEvent).detail;if(Object.hasOwn(titles,id))open(id as Desk);};const sync=(e:StorageEvent)=>{if(e.key===KEY)refresh();};window.addEventListener('pharmvr:d-station',cb);window.addEventListener('storage',sync);return()=>{window.removeEventListener('pharmvr:d-station',cb);window.removeEventListener('storage',sync);};},[]);
 useEffect(()=>{const pick=(e:Event)=>{const shape=(e as CustomEvent).detail;if((shape==='Ovula'||shape==='Suppositoria')&&rdCanInput()){runSelect('');setForm(v=>({...v,shape}));}};window.addEventListener('pharmvr:d-shape',pick);return()=>window.removeEventListener('pharmvr:d-shape',pick);},[]);
 useLobbyDialogFocus(active&&!spatial,'[aria-label="Buku kerja Pengembangan"]');
 async function save(fn:(b:Notebook)=>void,ok:string){
  if(mutex.current||!rdCanInput()||paused)return;if(mode==='Explorer'){notify('Pilih mode operasional untuk mencatat trial lokal.');return;}
  mutex.current=true;wait(true);try{const next=await transact(book.revision,fn);setBook(next);notify(ok);return next;}catch(e){notify((e as Error).message);refresh();}finally{mutex.current=false;wait(false);}
 }
 function projectOf(b:Notebook){const current=b.projects.find(v=>v.id===projectId);if(!current||!f||!current.formulas.some(v=>v.id===f.id))throw Error('Pilih versi formula.');return current;}
 const write=(fn:(pr:Project,ff:Formula)=>void,msg:string)=>save(b=>{const pr=projectOf(b);if(f!.authorMode!==mode)throw Error('Versi ini berasal dari mode lain. Buat versi kerja dalam mode yang dipilih.');fn(pr,f!);},msg);
 const controls:Control[]=[];const info=(label:string,value:string)=>controls.push(read(label,value));
 const scene=destinations[desk],editable=mode!=='Explorer'&&!busy;
 if(active){
 controls.push(locked?read('Mode percobaan terkunci',locked):choose('Mode pembelajaran',mode,same(['Explorer','Training','Practice','Assessment']),v=>{setPilotMode(v as Mode);reset();}),
 choose('Meja kerja',desk,Object.entries(titles),v=>visit(v as Desk)));
 if(mode==='Training')info('Vira',hints[desk]);
 if(mode==='Explorer')info('Fungsi meja',hints[desk]);
 controls.push(choose('Proyek tersimpan',p?.id??'',[['','Proyek baru'],...same(book.projects.map(p=>p.id))],v=>{projectSelect(v);formulaSelect('');runSelect('');studySelect('');reset();}));
 if(p&&f)controls.push(choose('Versi formula',f.id,same(visibleFormulas.map(f=>f.id)),v=>{formulaSelect(v);studySelect('');runSelect('');reset();}),read('Lot formula',f.lot+' · '+f.authorMode),read('Lot bahan formula',f.materialLots?f.ingredient+' · '+f.materialLots.ingredient+' / '+f.base+' · '+f.materialLots.base:'Belum tercatat pada versi historis'));
 if(desk==='design'||!f){
  controls.push(field('Kode proyek','project',p?.id??''),field('Lot prototipe','lot',f?.lot??''),field('Brief dan pertanyaan trial','brief',f?.brief??''),field('QTPP · target produk','target',f?.target??''),field('CQA yang diukur','cqa',f?.cqa??''),button(showCatalog?'Tutup database bahan':'Database bahan',()=>catalog(!showCatalog)));
  if(showCatalog)materials.forEach(m=>info(m.id+' · '+m.kind,m.role+' · lot '+m.lot+' · '+m.attribute));
  const opts=materials.filter(m=>m.kind!=='Kemasan').map(m=>[m.id,m.id+' · '+m.role] as Choice);
  controls.push(option('Bahan pertama','ingredient',[['','Pilih bahan'],...opts],f?.ingredient),option('Bahan kedua','base',[['','Pilih bahan'],...opts],f?.base),field('Fraksi massa bahan pertama (%)','percent',f?String(f.percent):''),read('Fraksi massa bahan kedua',get('percent',f?String(f.percent):'').trim()&&Number.isFinite(Number(get('percent',String(f?.percent))))?String(Number((100-Number(get('percent',String(f?.percent)))).toFixed(4)))+' %':'—'),
  button('Simpan versi formula',async()=>{const id=get('project',p?.id).trim();const b=await save(b=>{revise(b,id,{lot:get('lot',f?.lot).trim(),brief:get('brief',f?.brief),target:get('target',f?.target),cqa:get('cqa',f?.cqa),ingredient:get('ingredient',f?.ingredient),base:get('base',f?.base),percent:Number(get('percent',String(f?.percent))),authorMode:mode});},'Versi formula tersimpan.');if(b){projectSelect(id);formulaSelect(b.projects.find(a=>a.id===id)!.formulas.at(-1)!.id);runSelect('');studySelect('');setForm({});}},!editable,true));
 }
 if(p&&f){
 if(desk==='risk'){
  info('Target dan respons',f.target+' · '+f.cqa);controls.push(field('CMA · atribut material','cma'),field('CPP · parameter proses','cpp'),field('Hipotesis hubungan dengan CQA','hyp'),option('Prioritas telaah','priority',[['','Pilih'],...same(['rendah','sedang','tinggi'])]),field('Kontrol dan cara memeriksa','control'),button('Catat risiko',()=>write(pr=>{if(f.authorMode!==mode)throw Error('Gunakan mode versi formula untuk mencatat risiko.');saveRisk(pr,f.id,{cma:get('cma'),cpp:get('cpp'),hypothesis:get('hyp'),priority:get('priority'),control:get('control')});},'Risiko terkait versi formula tersimpan.'),!editable,true));
  p.risks.filter(r=>r.formula===f.id).forEach(r=>info(r.cma+' / '+r.cpp,r.priority+' · '+r.hypothesis+' · '+r.control));
 }
 if(desk==='powder'||desk==='mould'||desk==='doe'){
  const tests=experiments.filter(e=>relevant(e.run.caseId));controls.push(choose('Percobaan tersimpan',x?.run.id??'',[['','Percobaan baru'],...tests.map(t=>[t.run.id,t.run.caseId+' · '+t.run.id] as Choice)],v=>{runSelect(v);reset();}));
  if(!x){const variant=get('variant','normal');if(desk==='mould')controls.push(option('Geometri cetakan','shape',same(['Suppositoria','Ovula']),'Suppositoria'));
   controls.push(option('Kondisi trial','variant',[['normal','Normal'],['deviation','Dengan penyimpangan']],'normal'),button('Mulai percobaan',async()=>{const id:ActivityId=desk==='doe'?'S14-QBD':desk==='powder'?'S03-POWDER':get('shape','Suppositoria')==='Ovula'?'S13-OVU':'S13-SUP';let created='';const saved=await write(pr=>{created=beginRun(pr,f,id,mode,variant==='normal'?'normal':'deviation').run.id;},'Percobaan dibuka.');if(saved){runSelect(created);setForm({});}},!editable,true));}
  else{
   const a=protocols[x.run.caseId],r=x.run,op=a.operations[r.progress],coded=mode==='Assessment';
   info('Identitas eksperimen',r.caseId+' · '+r.id+' · '+r.lotId+' · '+r.progress+'/'+a.operations.length);
   if(r.phase==='held'){info('Status ditahan',a.deviation.observation);controls.push(option('Tindakan koreksi','fix',[['','Pilih tindakan'],...a.deviation.corrections.map(c=>[c.id,c.label] as Choice)]));}
   if(op&&r.phase==='ready'){if(mode==='Training')info('Vira · tahap berikut',op.label);
    if(op.input?.kind==='quantity'){const k=op.input;controls.push(field(k.label,'input','',k.min+'–'+k.max+' · langkah '+k.step));}
    if(op.input?.kind==='choice'){const k=op.input;controls.push(option(k.label,'input',[['','Pilih'],...k.options.map(i=>[i.id,i.label] as Choice)]));}
    if(op.id==='confirm')controls.push(field('Prediksi atau hipotesis sebelum konfirmasi','prediction'));
   }
   if(op)controls.push(button(r.phase==='held'?'Periksa ulang':op.label,async()=>{let msg='';let completed=false;
    const saved=await write(pr=>{const curr=pr.experiments.find(z=>z.run.id===r.id)!;const was=curr.run.progress;stepRun(curr,mode,get('input'),get('fix'),get('prediction'));const last=curr.run.observations.at(-1)!;completed=curr.run.progress>was;msg=coded?(last.outcome==='blocked'?'Tindakan belum dapat dicatat. Periksa data dan prosedur.':'Tindakan tercatat. Telaah pengukuran dan status alat.'):last.message;},'Pengamatan diperbarui.');
    if(saved){notify(msg);if(completed){setForm({});wire(desk,op.id,r.progress+1,a.operations.length,r.caseId);}}},!editable,true));
   const shown=r.caseId==='S03-POWDER'?powderReadings(r.facts):r.facts;
   const measurements=coded||x.mode==='Assessment'?Object.fromEntries(Object.entries(shown).filter(([k,val])=>!/(?:selisih|prediksi|refleksi|efek|interaksi|variasi|kelengkungan|SD |rata-rata|kontrol|rasio|rekonsiliasi|selang|residu|model fit|sidik eksperimen)/i.test(k)&&(typeof val==='number'||/sampel|lot|unit|versi|setelan|kode produk|metode latihan|ID cetakan/i.test(k)))):shown;
   if(Object.keys(measurements).length)info('Data eksperimen sintetis',display(measurements));
   if(desk==='mould'&&r.facts['Basis terpilih'])info('Dasar kalibrasi cetakan',String(r.facts['Basis terpilih'])+' · '+r.facts['ID cetakan']+' · 10 rongga. Kapasitas berasal dari model isi basis kosong. Faktor penggantian dinyatakan dalam g penanda per g basis yang digantikan, khusus pasangan latihan ini. Suhu, pendinginan, dan cadangan mengikuti model yang dipilih.');
   if(r.phase==='complete'&&desk==='powder'){
    if(x.portions){
     const issued=findPilotRegistration(f,mode,x.run.id);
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
     else{controls.push(option('Studi preformulasi untuk Pilot','issueStudy',[['','Pilih studi tertelaah'],...studies.filter(s=>s.argument&&s.mode===mode).map(s=>[s.id,s.id+' · '+s.pair] as Choice)]),field('Densitas curah terdokumentasi (g/mL)','issueDensity'),button('Serahkan sisa pulvis ke Pilot',async()=>{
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
   if(r.phase==='complete'){if(x.report)info('Interpretasi peneliti',x.report);else controls.push(field('Interpretasi, keterbatasan dan usul kendali','report'),button('Simpan interpretasi',()=>write(pr=>{const v=get('report').trim();if(!v||x.mode!==mode)throw Error('Isi interpretasi dalam mode eksperimen.');pr.experiments.find(z=>z.run.id===r.id)!.report=v;},'Interpretasi terikat pada eksperimen.'),!editable,true));}
   const others=p.experiments.filter(t=>t.mode===mode&&t.run.caseId===r.caseId&&t.run.phase==='complete'&&t.run.id!==r.id);if(others.length&&r.phase==='complete'&&!coded&&x.mode!=='Assessment'){
    controls.push(option('Bandingkan eksperimen','compare',[['','Pilih trial pembanding'],...others.map(o=>[o.run.id,o.formula+' · '+o.run.id] as Choice)]));const other=others.find(o=>o.run.id===get('compare'));if(other)info('Pembacaan pembanding',display(Object.fromEntries(Object.entries(other.run.facts).filter(([,v])=>typeof v==='number'))));}
  }
 }
 if(analysis){
  controls.push(choose('Studi kompatibilitas',s?.id??'',[['','Studi baru'],...studies.map(s=>[s.id,s.id+' · '+s.pair] as Choice)],v=>{studySelect(v);reset();}));
  if(!s){controls.push(option('Pasangan yang diuji','pair',same(Object.keys(pairs)),'API–eksipien'),read('Identitas bahan pembanding',pairs[get('pair','API–eksipien') as Pair].join(' / ')),field('Identitas pada wadah A','identityA'),field('Identitas pada wadah B','identityB'),field('Lot bahan atau produk A','lotA'),field('Lot bahan atau kemasan B','lotB'),option('Kondisi penyimpanan model','condition',[['awal','Awal'],['paparan','Paparan latihan']],'awal'),field('Pemeriksaan identitas dan preparasi','prep'),button('Daftarkan pasangan',async()=>{let id='';const b=await write(pr=>{id=registerStudy(pr,f,mode,get('pair','API–eksipien') as Pair,get('lotA'),get('lotB'),get('condition','awal'),get('prep'),get('identityA'),get('identityB')).id;},'Studi dan kontrol terdaftar.');if(b){studySelect(id);setForm({});}},!editable,true));}
  else{info('Identitas dan kondisi',s.pair+' · '+s.lotA+' / '+s.lotB+' · '+s.condition+' · '+s.preparation);
   if(desk==='preform'){info('Rancangan kontrol','Blanko per instrumen, komponen A dan B secara terpisah, pasangan awal dan pasangan pascapaparan. Dokumentasikan preparasi, cara kontak dan kondisi pembanding.');controls.push(button('Pindah ke DSC',()=>visit('dsc')),button('Pindah ke ATR-FTIR',()=>visit('ftir')));}
   else{const ch:Channel=desk==='dsc'?'DSC':'ATR-FTIR',rs=s.data.filter(d=>d.ch===ch);
    info('Metode',modelId+'/'+ch+' · '+(ch==='DSC'?'Pan sampel dan referensi · sinyal spesifik endotermik positif':'Kristal ATR · latar dan kontak sampel'));
    controls.push(option('Spesimen pada instrumen','specimen',same(specimens),'Blanko'),button(ch==='DSC'?'Jalankan siklus termal':'Akuisisi spektrum',async()=>{const sp=get('specimen','Blanko') as Sample;const saved=await write(pr=>acquire(pr.studies.find(v=>v.id===s.id)!,ch,sp,mode),'Pembacaan tersimpan.');if(saved)wire(desk,sp,rs.length+1,5);},!editable||!!s.argument,true));
    if(rs.length){controls.push({type:'plot',label:ch==='DSC'?'Termogram komparatif':'Spektrum komparatif',xLabel:ch==='DSC'?'Suhu (°C)':'Bilangan gelombang (cm⁻¹)',yLabel:rs[0].unit,lines:rs.map(d=>({name:d.s,points:d.points}))});const last=rs.at(-1)!;const high=last.points.reduce((a,b)=>a.y>b.y?a:b);info('Pembacaan terakhir',last.s+' · '+last.points.length+' titik · maksimum '+high.y+' '+last.unit+' pada '+high.x+' '+last.xUnit);}
   }
   info('Pembacaan tersimpan',s.data.map(d=>d.ch+' / '+d.s).join(' · ')||'Belum ada pengukuran');
   if(mode!=='Assessment')info('Batas interpretasi','Kurva sintetis menunjukkan respons model. Perubahan satu puncak perlu dibandingkan dengan kontrol, pengaruh preparasi dan metode independen sebelum menyimpulkan kompatibilitas.');
   if(s.argument)info('Interpretasi dan tindak lanjut',s.argument+' · '+s.next);else controls.push(field('Argumentasi dan keterbatasan','argument'),field('Pemeriksaan lanjutan independen','next'),button('Catat telaah kompatibilitas',()=>write(pr=>closeStudy(pr.studies.find(v=>v.id===s.id)!,mode,get('argument'),get('next')),'Telaah studi tersimpan.'),!editable));
  }
 }
 if(desk==='review'){
  const localRuns=p.experiments.filter(t=>t.formula===f.id&&t.mode===mode&&t.run.phase==='complete'),localStudies=p.studies.filter(s=>s.formula===f.id&&s.mode===mode&&s.argument);
  info('ELN versi ini',[...localRuns.map(x=>x.run.caseId+' · '+x.run.id+' · '+(x.report||'interpretasi terbuka')),...localStudies.map(s=>s.pair+' · '+s.id+' · '+s.argument)].join('\n')||'Belum ada eksperimen yang selesai untuk versi ini.');
  let pilot='',results:ReturnType<typeof eligibleResults>=[];try{pilot=findPilotRegistration(f,mode)?.pilotLot??'';results=eligibleResults(f,mode);}catch{pilot='Jurnal sumber perlu diperiksa';}
  info('Lot di Pilot Plant',pilot||'Belum ada trial Pilot di browser ini.');
  controls.push(option('Hasil LIMS dengan lot asal yang sama','test',[['','Pilih hasil 05'],...results.map(t=>[t.id,t.id+' · '+t.methodVersion] as Choice)]),button('Tautkan hasil Pilot dan LIMS',()=>write(pr=>{const link=evidence(f,get('test'),mode);if(pr.links.some(v=>v.projectFormula===f.id&&v.test===link.test))throw Error('Hasil ini sudah ditautkan.');pr.links.push(link);},'Jejak lot, alikuot dan metode tersimpan.'),!editable));
  const links=p.links.filter(v=>v.projectFormula===f.id&&v.mode===mode&&v.study&&v.experiment);links.forEach(l=>info('Hasil '+l.test,l.projectFormula+' → '+l.study+' → '+l.experiment+' → '+l.lot+' → '+l.sourceAliquot+' → '+l.aliquot+' · '+l.method+' · '+l.mode+' · '+l.source+'\n'+l.values.map(v=>v.label+' '+v.value+' '+v.unit).join('\n')));
  const old=p.links.filter(v=>v.projectFormula===f.id&&(!v.study||!v.experiment));if(old.length)info('Histori versi sebelumnya',old.map(v=>v.test+' · '+v.method+' · asal transaksi formula belum dibuktikan').join('\n'));
  controls.push(option('Keputusan pengembangan','decision',[['','Pilih'],...same(['Lanjutkan trial','Revisi formula','Tahan untuk investigasi'])]),field('Alasan dan rencana tindak lanjut','reason'),button('Simpan keputusan ELN',()=>write(pr=>{if(!get('decision')||!get('reason').trim())throw Error('Isi keputusan dan alasan.');const references=[...localRuns.map(e=>e.run.id),...localStudies.map(s=>s.id),...links.map(v=>v.test)];if(!references.length)throw Error('Selesaikan satu studi modular atau tautkan hasil bermetode.');pr.notes.push({at:now(),formula:f.id,mode,decision:get('decision'),reason:get('reason').trim(),references});},'Keputusan ELN tersimpan.'),!editable,true));
  p.notes.filter(n=>n.formula===f.id).forEach(n=>info(n.decision,n.reason+' · '+n.references.join(' / ')));
  controls.push(button('Ke meja sampling Pilot 04',()=>{location.assign('?zone=sampling');}),button('Ke penerimaan sampel 05',()=>{close();window.dispatchEvent(new CustomEvent('pharmvr:c-zone',{detail:'intake'}));}));
 }
 }
 }
 const visible=entry[area];
 return <>{started&&visible&&!panel&&!paused&&!spatial&&<Html onOcclude={()=>{}} wrapperClass="rd-host-overlay c-short-layer" style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-short"><button onClick={()=>open(visible)}>Buku kerja pengembangan</button></div></Html>}
 {active&&!paused&&<><LabControls facility="Pengembangan" context={areaNames[scene]} title={titles[desk]} section={desk+'-'+projectId+'-'+formulaId+'-'+(x?.run.progress??'')} controls={controls} message={message} close={close} spatial={spatial}/>{spatial&&<SpatialNotebook/>}</>}</>;
}

