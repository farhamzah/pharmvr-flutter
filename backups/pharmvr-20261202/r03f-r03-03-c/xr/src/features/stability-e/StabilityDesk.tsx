import {useEffect,useRef,useState} from 'react';
import {Html} from '@react-three/drei';
import {useXR} from '@react-three/xr';
import {LabControls,button,read,type Control} from '../analytical-c/LabControls';
import {METHODS,type Form,type StationId} from '../analytical-c/methods';
import {readLedger,type TrialMode} from '../analytical-c/ledger';
import {readBook,type Project,type Formula,type Mode} from '../development-d/notebook';
import {rdCanInput,useRd} from '../rd-complex-r01/store';
import {useAppStore} from '../../stores/useAppStore';
import {setPilotMode,usePilotMode} from '../particle-b02/pilotStations';
import {SpatialNotebook} from '../particle-b02/SpatialNotebook';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {archiveKey,readArchive,update,design,place,advance,investigate,allocate,must,numeric,amountUnit,allowedMethods,forms,shelves,topics,decisions,model,type Archive,type Study} from './archive';
import {evidenceForTopic,snapshot,issueDossier,reviewDossier} from './dossier';

const formNames:Record<string,string>={tablet:'Tablet',capsule:'Kapsul',granule:'Granul',powder:'Serbuk',suppository:'Suppositoria',ovule:'Ovula'};
const routes={stability:'Stabilitas dan retain',transfer:'Development Review dan transfer'};
type Route=keyof typeof routes;
const worksheets:Record<Route,string[]>={stability:['Protokol','Chamber','Sampling dan retain','Evaluasi'],transfer:['Ringkasan ilmiah','Unit pengirim','Unit penerima']};
const str=(things:string[])=>things.map(x=>[x,x] as [string,string]);
function choose(label:string,value:string,options:[string,string][],change:(val:string)=>void):Control{return {type:'select',label,value,choices:options.map(([id,name])=>({id,name})),change};}
const nameOf=(s:Study)=>s.container+' · '+s.pack+' · '+s.mode;
function localFile(data:unknown,id:string){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function reportMotion(s:Study,door:boolean){window.dispatchEvent(new CustomEvent('pharmvr:e-motion',{detail:{door,temperature:s.readings.at(-1)?.c,humidity:s.readings.at(-1)?.rh,shelf:s.placed?s.rack:'',alarm:s.alarms.some(a=>a.closed==null)}}));}
export default function StabilityDesk(){
 const area=useRd(s=>s.area),panel=useRd(s=>s.panel),paused=useRd(s=>s.paused||s.hudOpen),started=useRd(s=>s.started),active=panel==='stability-e';
 const stereo=useAppStore(s=>s.platform==='cardboard'),vr=useXR().isPresenting,spatial=stereo||vr;
 const mode=usePilotMode(),[route,setRoute]=useState<Route>('stability'),[tab,setTab]=useState('Protokol');
 const [archive,book]=useState<Archive>({schema:1,revision:0,studies:[],transfers:[]}),[projects,loadProjects]=useState<Project[]>([]);
 const [projectId,selectP]=useState(''),[formulaId,selectF]=useState(''),[studyId,selectS]=useState(''),[dossierId,selectD]=useState('');
 const [fields,setFields]=useState<Record<string,string>>({}),[message,notify]=useState(''),[busy,setBusy]=useState(false),mutex=useRef(false);
 const reset=()=>{setFields({});notify('');};
 const reload=()=>{try{book(readArchive());loadProjects(readBook().projects);}catch(e){notify((e as Error).message);}};
 const open=(id:Route)=>{if(!rdCanInput()||useRd.getState().hudOpen)return;reload();setRoute(id);setTab(worksheets[id][0]);reset();useRd.getState().open('stability-e');};
 useEffect(()=>{const event=(e:Event)=>{const id=(e as CustomEvent).detail;if(id==='transfer'||id==='stability')open(id);};const changed=(e:StorageEvent)=>{if(e.key?.startsWith('pharmvr.'))reload();};
 window.addEventListener('pharmvr:e-station',event);window.addEventListener('storage',changed);return()=>{window.removeEventListener('pharmvr:e-station',event);window.removeEventListener('storage',changed);};},[]);
 useLobbyDialogFocus(active&&!spatial,'[aria-label="Buku kerja R&D 06–07"]');
 const p=projects.find(v=>v.id===projectId),f=p?.formulas.find(v=>v.id===formulaId)??p?.formulas.at(-1);
 const readonly=mode==='Explorer'||busy;const selectedMode=mode as TrialMode;
 const filter=<T extends {formula:string;formulaTime:string;project:string;mode:TrialMode}>(x:T)=>x.formula===f?.id&&x.formulaTime===f?.at&&x.project===p?.id&&(mode==='Explorer'||mode===x.mode);
 const studies=archive.studies.filter(filter),s=studies.find(v=>v.id===studyId);
 useEffect(()=>{if(s&&area==='stability')reportMotion(s,false);},[s?.id,area]);
 const dossiers=(archive.dossiers??[]).filter(filter),d=dossiers.find(x=>x.id===dossierId);
 const recent=archive.transfers.find(r=>r.dossier===dossierId);
 const resultRows=()=>{const ids=new Set(s?.pulls.map(v=>v.id)??[]);return readLedger().tests.filter(v=>ids.has(v.sampleId)&&v.result&&s?.mode===v.mode);};
 async function store(fn:(a:Archive)=>void,msg:string){
  if(!active||mutex.current||!rdCanInput()||paused||readonly)return;
  mutex.current=true;setBusy(true);
  try{const fresh=await update(archive.revision,fn);book(fresh);notify(msg);return fresh;}catch(e){notify((e as Error).message);reload();}finally{mutex.current=false;setBusy(false);}
 }
 const changeStudy=(fn:(st:Study)=>void,msg:string,door=false)=>store(a=>{const x=a.studies.find(v=>v.id===s?.id&&filter(v)&&v.mode===selectedMode);must(x,'Pilih studi dalam mode asal.');fn(x);},msg).then(next=>{const x=next?.studies.find(v=>v.id===s?.id);if(x)reportMotion(x,door);});
 const get=(k:string,def='')=>fields[k]??def;
 const set=(k:string,v:string)=>setFields(old=>({...old,[k]:v}));
 const C:Control[]=[];const info=(l:string,v:string)=>C.push(read(l,v));
 const field=(l:string,k:string,hint='')=>C.push({type:'text',label:l,value:get(k),change:v=>set(k,v),hint});
 const choice=(l:string,k:string,opts:[string,string][],def='')=>C.push(choose(l,get(k,def),opts,v=>set(k,v)));
 const b=(l:string,fn:()=>void,off=false)=>C.push(button(l,fn,off));
 const writable=(l:string,fn:()=>void,off=false)=>C.push(button(l,fn,off||readonly,true));
 if(active){
 C.push(choose('Mode pembelajaran',mode,str(['Explorer','Training','Practice','Assessment']),v=>{setPilotMode(v as Mode);selectS('');selectD('');reset();}),
 choose('Lembar kerja',tab,str(worksheets[route]),v=>{setTab(v);reset();}));
 if(mode==='Training')info('Vira',route==='stability'?'Rancang studi berdasarkan bentuk dan kemasan. Amati histori sejak penempatan, lalu periksa saldo studi dan retain sebelum mengambil sampel.':'Periksa asal bukti, bandingkan versi dan diskusikan gap antara unit pengirim dan penerima sebelum memberikan keputusan.');
 C.push(choose('Proyek R&D',p?.id??'',[['','Pilih proyek'],...str(projects.map(v=>v.id))],v=>{selectP(v);selectF('');selectS('');selectD('');reset();}));
 if(f&&p)C.push(choose('Versi formula',f.id,str(p.formulas.map(v=>v.id)),v=>{selectF(v);selectS('');selectD('');reset();}));
 else {info('Asal formula','Gunakan versi formula yang dicatat di ruang 01.');b('Ke desain formula',()=>location.assign('?dev=design'));}
 if(p&&f&&route==='stability'){
 C.push(choose('Studi stabilitas',s?.id??'',[['','Studi baru'],...studies.map(v=>[v.id,nameOf(v)] as [string,string])],v=>{selectS(v);reset();}));
 if(tab==='Protokol'){
 if(!s){const form=get('form','tablet') as Form;info('Penerimaan prototipe','Catat wadah fisik simulasi yang diterima dan dokumen penyerahan. Setiap studi memakai satu sesi chamber virtual mandiri. Identitas sumber dari luar harus ditandai sebagai deklarasi penerimaan.');
 choice('Bentuk prototipe','form',forms.map(k=>[k,formNames[k]]),'tablet');
 const trials=p.experiments.filter(e=>e.formula===f.id&&e.mode===mode&&e.report&&((form==='powder'&&e.run.caseId==='S03-POWDER')||(form==='ovule'&&e.run.caseId==='S13-OVU')||(form==='suppository'&&e.run.caseId==='S13-SUP')));
 choice('Asal prototipe','src',[['intake','Terima prototipe dengan dokumen sumber'],...trials.map(x=>[x.run.id,x.run.caseId+' · '+x.run.id] as [string,string])],'intake');
 const chosenTrial=trials.find(x=>x.run.id===get('src'));if(chosenTrial?.portions&&form==='powder')choice('Wadah pulveres asal','slice',chosenTrial.portions.containers.map(v=>[v.id,v.id+' · '+v.g+' g']),chosenTrial.portions.containers[0]?.id);
 field('ID wadah sumber','container');field('Lot sampel','lot');field('Dokumen penyerahan atau catatan pengeluaran','origin');field('Sistem kemasan dan penutup','pack');field('Tujuan serta alasan kondisi','purpose');
 field('Target suhu (°C)','temp');field('Target kelembapan (%RH)','rh');field('Toleransi suhu studi (±°C)','tc');field('Toleransi kelembapan (±%RH)','trh');
 field('Jadwal pengambilan (hari simulasi)','days','Pisahkan hari dengan spasi');field('Jumlah diterima ('+amountUnit(form)+')','stock');field('Jumlah tiap pengambilan ('+amountUnit(form)+')','per');field('Jumlah retain ('+amountUnit(form)+')','retain');choice('Rak chamber','rack',str([...shelves]),'S1');
 writable('Simpan protokol stabilitas',async()=>{let id='';const out=await store(a=>{const chosen=trials.find(x=>x.run.id===get('src'));const src=get('src','intake');must(src==='intake'||chosen,'Percobaan asal tidak cocok dengan versi, bentuk atau mode.');const lot=get('lot').trim(),stock=numeric(get('stock'));let originContainer:string|undefined;let origin=get('origin').trim(),container=get('container').trim();
 must(origin&&container,'Isi dokumen penyerahan dan ID wadah.');
 if(chosen){must(lot===chosen.run.lotId,'Lot sampel berbeda dari lot percobaan.');const prefix=chosen.run.id+' / ';const portion=chosen.portions?.containers.find(v=>v.id===get('slice',chosen.portions?.containers[0]?.id));if(form==='powder')must(portion,'Pilih wadah pulveres yang memiliki catatan timbang.');originContainer=form==='powder'?portion?.id:chosen.run.id+'/tray';const used=a.studies.filter(st=>st.project===p.id&&st.formula===f.id&&st.originRun===chosen.run.id&&st.originContainer===originContainer).reduce((n,st)=>n+st.stock,0);
 const available=form==='powder'?Math.round((portion?.g??0)*1000):Number(chosen.run.facts['Rongga terisi']);must(available>0&&used+stock<=available,'Jumlah penerimaan melebihi hasil sumber yang tersedia.');origin=prefix+originContainer+' / '+origin;}
 else origin='Penerimaan dinyatakan pengguna / '+origin;
 const planned=get('days').trim();must(planned,'Tentukan jadwal pengambilan.');id=design(a,p.id,f,selectedMode,{container,lot,origin,originRun:chosen?.run.id,originContainer,form,pack:get('pack'),purpose:get('purpose'),temp:numeric(get('temp')),rh:numeric(get('rh')),toleranceC:numeric(get('tc')),toleranceRH:numeric(get('trh')),days:planned.split(/[ ,;]+/).map(Number),per:numeric(get('per')),retain:numeric(get('retain')),stock,rack:get('rack','S1')}).id;},'Protokol studi tersimpan.');if(out){selectS(id);setTab('Chamber');setFields({});}});}
 else info('Protokol tersimpan',s.pack+' · '+s.purpose+' · '+s.origin+' · '+s.temp+' °C / '+s.rh+' %RH · hari '+s.days.join(', '));
 }
 if(s){
 info('Identitas studi',s.id+' · '+s.formula+' · '+s.lot+' · '+s.container+' · '+s.mode);
 if(tab==='Chamber'){
 info('Posisi dan kondisi',s.id+'/CH/'+s.rack+' · '+(s.placed?'ditempati':'direncanakan')+' · '+s.temp+' ± '+s.toleranceC+' °C / '+s.rh+' ± '+s.toleranceRH+' %RH');
 if(!s.placed)writable('Masukkan wadah dan tutup chamber',()=>changeStudy(place,'Sampel ditempatkan pada rak.'));
 else{info('Jam simulasi dipercepat',s.hour+' jam sejak penempatan · '+model+' · pembacaan sintetis');
 field('Majukan waktu (jam simulasi)','hours','1–168');choice('Peristiwa alat','event',[['normal','Operasi normal atau pemulihan'],['fault','Simulasikan gangguan kendali']],'normal');
 writable('Majukan dan rekam kondisi',()=>changeStudy(x=>advance(x,numeric(get('hours')),get('event','normal')==='fault'),'Histori kondisi diperbarui.'),!!s.interpretation);
 const history=s.readings.slice(-60);for(const [k,unit] of [['c','°C'],['rh','%RH']] as const){C.push({type:'plot',label:k==='c'?'Riwayat suhu':'Riwayat kelembapan',xLabel:'Jam simulasi',yLabel:unit,lines:[{name:unit,points:history.map(v=>({x:v.hour,y:v[k]}))}]});}
 info('Pembacaan terakhir',history.slice(-4).map(r=>r.hour+' jam · '+r.c+' °C · '+r.rh+' %RH · '+r.event).join('\n'));}
 const alarm=s.alarms.find(v=>v.closed==null);if(alarm){info('Alarm excursion',alarm.id+' · awal teramati jam '+alarm.start+' · pemulihan '+(alarm.recovered??'belum teramati'));
 field('Temuan investigasi','cause');field('Dampak pada sampel dan keputusan penanganan','impact');field('Tindakan koreksi','action');
 choice('Disposisi sampel setelah investigasi','disposition',[['','Pilih'],['hold','Tahan sampel'],['investigational','Izinkan pengambilan untuk pengujian investigatif']]);
 writable('Tutup investigasi',()=>changeStudy(x=>investigate(x,alarm.id,get('cause'),get('impact'),get('action'),get('disposition')),'Investigasi dan tindakan tersimpan.'));}
 }
 if(tab==='Sampling dan retain'){info('Retain tersimpan',s.id+'/R1 · '+s.retain+' '+amountUnit(s.form)+' · disisihkan saat penerimaan');
 info('Jadwal dan saldo',s.days.map(d=>'H'+d+' · '+(s.pulls.some(p=>p.day===d)?'dialokasikan':d*24<=s.hour?'jatuh tempo':'terjadwal')).join('\n')+'\nTersedia untuk studi '+(s.stock-s.retain-s.pulls.reduce((n,v)=>n+v.qty,0))+' '+amountUnit(s.form));
 choice('Titik pengambilan','day',s.days.map(d=>[String(d),'Hari '+d]),String(s.days[0]));const methods=allowedMethods(s.form);choice('Metode tujuan Ruang 05','method',methods.map(k=>[k,METHODS[k].label]),methods[0]);
 writable('Tarik alikuot untuk Ruang 05',()=>changeStudy(x=>{const k=get('method',methods[0]) as StationId;allocate(x,Number(get('day',String(s.days[0]))),k,METHODS[k].version);},'Wadah pengujian dialokasikan ke Ruang 05.',true));
 s.pulls.forEach(v=>info('Alikuot hari '+v.day,v.id+' · '+v.qty+' '+amountUnit(s.form)+' · '+v.method+' · jam '+v.hour));b('Buka penerimaan Ruang 05',()=>location.assign('?lab=intake'));}
 if(tab==='Evaluasi'){const results=resultRows();info('Hasil LIMS',results.map(t=>t.id+' · '+t.methodVersion+' · '+t.result!.values.map(v=>v.value+' '+v.unit).join(', ')+' · '+t.interpretation).join('\n')||'Belum ada hasil yang tertaut.');
 info('Riwayat penyimpangan',s.alarms.map(a=>a.id+' · '+(a.closed==null?'terbuka':'ditutup jam '+a.closed+' · '+a.impact+' · '+(a.disposition==='hold'?'ditahan':a.disposition==='investigational'?'pengujian investigatif':'keputusan historis'))).join('\n')||'Belum ada excursion yang teramati.');
 if(s.interpretation)info('Telaah studi',s.interpretation);else{field('Interpretasi, keterbatasan dan rencana berikut','studyNote');writable('Simpan evaluasi studi',()=>changeStudy(x=>{must(x.pulls.length===x.days.length&&x.pulls.every(v=>results.some(t=>t.sampleId===v.id))&&x.alarms.every(v=>v.closed!=null),'Perlu hasil tiap titik terjadwal dan seluruh investigasi tertutup.');must(get('studyNote').trim().length>=8,'Tuliskan telaah mandiri.');x.interpretation=get('studyNote').trim();},'Evaluasi stabilitas tersimpan.'));}
 info('Batas interpretasi','Data latihan lokal. Masa simpan produk memerlukan data dan evaluasi yang tervalidasi.');b('Ke telaah transfer',()=>location.assign('?dev=transfer'));}
 }else if(tab!=='Protokol')info('Studi diperlukan','Pilih studi tersimpan atau buka Protokol untuk merancang studi.');
 }
 if(p&&f&&route==='transfer'){
 const packet=snapshot(p,f,selectedMode,archive);
 if(tab==='Ringkasan ilmiah'){
 info('Formula dan sasaran',f.id+' · '+f.brief+' · QTPP '+f.target+' · CQA '+f.cqa);info('Perbandingan versi',packet.formulaHistory.map(v=>v.id+' · '+v.ingredient+' '+v.percent+'% + '+v.base+' '+(100-v.percent)+'% · '+v.cqa).join('\n'));
 info('CMA / CPP dan kontrol',packet.risk.map(r=>r.cma+' / '+r.cpp+' · '+r.priority+' · '+r.control).join('\n')||'Belum dicatat.');
 info('Eksperimen dan preformulasi',[...packet.experiments.map(r=>r.method+' · '+r.report),...packet.preform.map(r=>r.pair+' · '+r.argument)].join('\n')||'Belum tersedia pada mode ini.');
 info('Pilot dan LIMS',packet.pilot?packet.pilot.pilotLot+' · '+packet.pilotResults.map(l=>l.method+' · '+l.values.map(v=>v.value+' '+v.unit).join(', ')).join('\n'):'Belum ada transaksi pembentukan lot pada mode ini.');
 info('Stabilitas dan hasil',packet.stability.map(t=>t.id+' · '+(t.interpretation||'studi berjalan')).join('\n')+'\n'+packet.stabilityResults.map(t=>t.id+' · '+t.method+' · '+t.results?.values.map(v=>v.value+' '+v.unit).join(', ')).join('\n'));
 }
 if(tab==='Unit pengirim'){field('Unit pengirim','from');field('Unit penerima','to');field('Penyusun unit pengirim','author');field('Tujuan, batas dan lingkup transfer','objective');
 writable('Terbitkan dossier pengirim',async()=>{let id='';const next=await store(a=>{id=issueDossier(a,p,f,selectedMode,get('from'),get('to'),get('author'),get('objective')).id;},'Dossier pengirim tersimpan.');if(next){selectD(id);setTab('Unit penerima');setFields({});}});}
 if(tab==='Unit penerima'){C.push(choose('Dossier pengirim',d?.id??'',[['','Pilih dossier'],...dossiers.map(t=>[t.id,t.id+' · '+t.sending+' → '+t.receiving] as [string,string])],v=>{selectD(v);reset();}));
 if(d){info('Serah terima simulasi',d.sending+' → '+d.receiving+' · '+d.author+' · '+d.objective+' · '+d.at);
 if(recent)info('Keputusan R&D',recent.decision+' · '+recent.rationale+' · '+recent.next);else{
 field('Penelaah unit penerima','reviewer');
 for(const [i,topic] of topics.entries()){choice('Kesiapan · '+topic,'g'+i,[['','Pilih'],...str(['Siap','Butuh verifikasi','Ada gap'])]);field('Bukti atau gap · '+topic,'b'+i);choice('Rujukan dossier · '+topic,'ref'+i,[['','Pilih bukti'],...str(evidenceForTopic(d.packet,topic))]);}
 field('Risiko residual','residual');field('Strategi pengendalian','control');choice('Keputusan R&D','decision',[['','Pilih'],...str(decisions)]);field('Dasar keputusan','reason');field('Tindak lanjut dan penanggung jawab','next');
 writable('Rekam keputusan penerima',()=>store(a=>reviewDossier(a,p,f,selectedMode,d.id,get('reviewer'),get('decision'),get('reason'),get('residual'),get('control'),get('next'),topics.map((topic,i)=>({topic,status:get('g'+i),basis:get('b'+i),evidenceRef:get('ref'+i)}))),'Keputusan R&D tersimpan.'));}
 b('Unduh dossier dan keputusan',()=>localFile({sender:d,receiver:recent??null,authority:'Simulasi lokal R&D'},d.id));}
 info('Kewenangan','Peran pengirim dan penerima disimulasikan secara lokal. Keputusan disimpan sebagai rekomendasi pengembangan. Pelulusan batch memerlukan kewenangan QA.');}
 }
 }
 const shortcut=area==='stability'?'stability':area==='review'?'transfer':null;
 return <>{shortcut&&started&&!panel&&!paused&&!spatial&&<Html wrapperClass="rd-host-overlay c-short-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,pointerEvents:'none'}}><div className="c-short" style={{top:area==='review'?'auto':undefined,bottom:area==='review'?78:undefined}}><button onClick={()=>open(shortcut)}>{shortcut==='stability'?'Studi stabilitas':'Dossier transfer'}</button></div></Html>}
 {active&&!paused&&<><LabControls facility="R&D 06–07" title={routes[route]} context={route==='stability'?'06 · STABILITY DEVELOPMENT':'07 · TECHNOLOGY TRANSFER'} section={route+tab+projectId+studyId+dossierId} controls={C} message={message} spatial={spatial} close={()=>useRd.getState().open(null)}/>{spatial&&<SpatialNotebook/>}</>}</>;
}

