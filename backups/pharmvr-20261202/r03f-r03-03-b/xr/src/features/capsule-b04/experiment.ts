import type {State} from '../tablet-b03/trial';

// ACG capsule body volumes, mL. Filling factor and response functions are local teaching assumptions.
export const volumes={'00':.95,'0':.68,'1':.50,'2':.37} as const;
export type Size=keyof typeof volumes;
export type Formula='premix'|'granule';
export type Phase='prepared'|'oriented'|'separated'|'dosed'|'locked'|'inspected'|'collected';
export const faults=['normal','vakum','aliran','variasi','pengunci','rusak','tertahan'] as const;
export type Fault=typeof faults[number];
export type Plan={sampling?:'systematic-before-grading-v2';source:string;formula:Formula;size:Size;tool:Size;issued:string;excipient:string;
 count:number;equivalents:number;componentMg:number;targetMg:number;weighedMg:number;density:number;tareMg:number;ipc:number;
 tolerance:number;clean:boolean;verified:boolean;note:string;fault:Fault};
export type Step='orient'|'separate'|'dose'|'lock'|'inspect'|'collect';
export type CapsuleCommand={action:'prepare';plan:Plan}|{action:Step;run:string}|{action:'investigate';run:string;note:string}|{action:'correct';run:string;note:string;tool:Size;fault:Fault};
export type CapsuleEvent={kind:'capsule';id:string;request:CapsuleCommand};
export type Unit={id:string;tareMg:number;netMg:number;grossMg:number;status:'baik'|'reject'|'IPC';reason:string};
export type Run={id:string;plan:Plan;phase:Phase;parent:string;source:string;sourceMg:number;excipientMg:number;powderMg:number;
 damaged:number;holdMg:number;lossMg:number;unusedMg:number;units:Unit[];notes:string[];investigation:string;testSample:string|null};
export type IndexRun={id:string;parent:string;profile:'AFT-INDEX/1';position:number;phase:'ready'|'hold'|'complete';checks:string[];observation:string};
export type IndexAction={act:'setup';guard:boolean;identified:boolean}|{act:'index';run:string;guard:boolean}|{act:'inspect';run:string;note:string};
export type Book={runs:Run[];indexRuns?:IndexRun[]};
export function indexCycle(s:State,action:IndexAction):State{
 const runs=[...(s.capsules.indexRuns??[])],prev=runs.at(-1);
 if(action.act==='setup'){
  demand((!prev||prev.phase==='complete')&&action.guard&&action.identified,'Cek identitas, tutup pelindung, dan selesaikan siklus aktif.');
  runs.push({id:s.study.lot+'/AFT'+(runs.length+1),parent:s.study.lot,profile:'AFT-INDEX/1',position:0,phase:'ready',checks:[],observation:''});
 }else{
  demand(prev&&prev.id===action.run&&prev.phase!=='complete','Siklus sudah selesai atau ID tidak sesuai.');
  const r={...prev,checks:[...prev.checks]};
  if(action.act==='index'){
   demand(action.guard,'STOP sebelum mengindeks. Pelindung terbuka.');
   demand(r.position<8,'Delapan posisi sudah dilalui. Catat pengamatan untuk menutup siklus.');
   r.position++;r.checks.push(r.id+'/I'+r.position);if(r.position===8)r.phase='hold';
  }else{
   demand(action.act==='inspect'&&r.phase==='hold'&&action.note.trim().length>=4,'Amati seluruh indeks dan tulis pengamatan sendiri.');
   r.observation=action.note.trim();r.phase='complete';
  }runs[runs.length-1]=r;
 }return {...s,capsules:{...s.capsules,indexRuns:runs}};
}
export function eligible(s:State,formula:Formula){
 return s.study.materials.filter(m=>m.remaining>0&&(formula==='premix'?['premiks','umpan kempa langsung'].includes(m.condition):['granul hasil mill','granul endpoint lokal'].includes(m.condition)));
}
function demand(ok:unknown,msg:string):asserts ok{if(!ok)throw new Error(msg);}
const integer=(v:number,min:number,max:number)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function requiredExcipient(q:Plan){return (q.targetMg-q.componentMg)*q.equivalents;}
export function capsule(s:State,cmd:CapsuleCommand):State{
 const book=s.capsules;
 const prior=book.runs.at(-1);
 if(cmd.action==='prepare'){
  demand(!prior||prior.phase==='collected','Selesaikan seri aktif sebelum membuka trial berikutnya.');
  const q={...cmd.plan};const source=eligible(s,q.formula).find(m=>m.id===q.source);
  demand(source&&['premix','granule'].includes(q.formula),'Pilih material dengan kondisi yang sesuai formula.');
  demand(q.clean&&q.verified&&q.note.trim().length>=4,'Periksa identitas, status bersih dan catat tujuan trial.');
  demand(Object.hasOwn(volumes,q.size)&&Object.hasOwn(volumes,q.tool)&&faults.includes(q.fault),'Ukuran atau kondisi belum dikenali.');
  demand(integer(q.count,4,120)&&integer(q.equivalents,q.count,180)&&integer(q.ipc,1,q.count-2),'Periksa unit trial, muatan dan jumlah sampel.');
  demand(integer(q.componentMg,1,2000)&&integer(q.targetMg,q.componentMg+1,2500)&&integer(q.tareMg,10,250),'Periksa massa komponen, target isi dan hasil timbang cangkang.');
  demand(Number.isFinite(q.density)&&q.density>0&&q.density<=2&&Number.isFinite(q.tolerance)&&q.tolerance>=1&&q.tolerance<=20,'Periksa densitas dan batas investigasi trial.');
  demand(q.targetMg/(1000*q.density)<=volumes[q.size],'Volume target melebihi volume nominal body yang dipilih.');
  demand(q.weighedMg===requiredExcipient(q),'Massa pengisi tertimbang belum sesuai perhitungan trial.');
  demand(q.issued.trim().length>=3&&q.excipient.trim().length>=3,'Catat alikuot cangkang dan lot pengisi.');
  demand(!book.runs.some(r=>r.plan.issued===q.issued),'Alikuot cangkang ini sudah dikeluarkan. Identifikasi alikuot baru.');
  const sourceMg=q.componentMg*q.equivalents;demand(sourceMg<=Math.round(source.remaining*1000),'Massa sumber tidak mencukupi.');
  const id=s.study.lot+'/CAP'+String(book.runs.length+1).padStart(2,'0');
  const run:Run={id,parent:s.study.lot,source:source.id,plan:q,phase:'prepared',sourceMg,excipientMg:q.weighedMg,powderMg:sourceMg+q.weighedMg,damaged:0,holdMg:0,lossMg:0,unusedMg:sourceMg+q.weighedMg,units:[],notes:[q.note],investigation:'',testSample:null};
  return {...s,study:{...s.study,materials:s.study.materials.map(m=>m===source?{...m,remaining:(Math.round(m.remaining*1000)-sourceMg)/1000}:m)},capsules:{...book,runs:[...book.runs,run]}};
 }
 demand(prior&&prior.id===cmd.run&&prior.phase!=='collected','Checkpoint tidak cocok dengan trial aktif.');
 const r:Run={...prior,plan:{...prior.plan},notes:[...prior.notes],units:prior.units.map(u=>({...u}))};
 const q=r.plan;
 if(cmd.action==='investigate'){
  demand(r.phase==='inspected'&&cmd.note.trim().length>=8,'Catat observasi, dugaan dan tindak lanjut setelah IPC.');
  r.investigation=cmd.note.trim();r.notes.push(r.investigation);
 }else if(cmd.action==='correct'){
  demand(cmd.note.trim().length>=8&&faults.includes(cmd.fault)&&Object.hasOwn(volumes,cmd.tool),'Catat tindakan koreksi dan pilih kondisi alat.');
  demand(['prepared','oriented','separated'].includes(r.phase),'Setelah pengisian, selesaikan inspeksi dan gunakan trial pembanding baru.');
  demand(cmd.tool===q.tool||r.phase==='prepared','Pindah tooling hanya sebelum orientasi.');
  r.notes.push(q.fault+' → '+cmd.fault+'; tooling '+q.tool+' → '+cmd.tool+' · '+cmd.note);q.tool=cmd.tool;q.fault=cmd.fault;
 }else{
  const sequence:Record<Step,[Phase,Phase]>={orient:['prepared','oriented'],separate:['oriented','separated'],dose:['separated','dosed'],lock:['dosed','locked'],inspect:['locked','inspected'],collect:['inspected','collected']};
  const edge=sequence[cmd.action];demand(edge&&r.phase===edge[0],'Urutan atau transfer ganda ditolak pada checkpoint ini.');
  if(cmd.action==='orient'){demand(q.tool===q.size,'Tooling dan cangkang berbeda ukuran. Tahan sebelum orientasi.');r.damaged=q.fault==='rusak'?Math.max(1,Math.floor(q.count*.1)):0;}
  if(cmd.action==='separate')demand(q.fault!=='vakum','Body belum terpisah. Periksa sistem pemisahan dan catat koreksi.');
  if(cmd.action==='dose'){
   const n=q.count-r.damaged;const budget=r.powderMg;
   r.holdMg=Math.round(budget*(q.fault==='tertahan'?.16:.012));r.lossMg=Math.round(budget*.003);
   let left=budget-r.holdMg-r.lossMg;
   for(let i=0;i<n;i++){
    const shift=((i*7)%11-5)/5;
    const spread=q.fault==='variasi'?.16:q.fault==='aliran'?.12:q.formula==='granule'?.018:.032;
    const ideal=(q.fault==='aliran'?.90:1)*q.targetMg*(1+spread*shift);
    const netMg=Math.max(0,Math.min(left,Math.round(ideal),Math.floor(volumes[q.size]*1000*q.density)));
    const tareMg=q.tareMg+((i+r.damaged)%3)-1;left-=netMg;
    r.units.push({id:r.id+'/U'+(i+r.damaged+1),netMg,tareMg,grossMg:netMg+tareMg,status:'baik',reason:''});
   }
   r.unusedMg=left;
  }
  if(cmd.action==='lock')for(const [i,u] of r.units.entries())if(q.fault==='pengunci'&&i%6===0){u.status='reject';u.reason='Cap belum terkunci';}
  if(cmd.action==='inspect'){
   for(const u of r.units)if(Math.abs(u.netMg-q.targetMg)>q.targetMg*q.tolerance/100){u.status='reject';u.reason=[u.reason,'Isi di luar batas investigasi trial'].filter(Boolean).join('; ');}
   const accepted=q.sampling==='systematic-before-grading-v2'?r.units:r.units.filter(u=>u.status==='baik'),n=Math.min(q.ipc,accepted.length);
   for(let i=0;i<n;i++)accepted[Math.floor(i*accepted.length/n)].status='IPC';
  }
  if(cmd.action==='collect'){
   demand(!(r.damaged||q.fault!=='normal'||r.units.some(u=>u.status==='reject'))||r.investigation.length>=8,'Catat investigasi dan tindak lanjut sebelum menampung seri ini.');
   demand(r.damaged+r.units.length===q.count,'Neraca jumlah cangkang terbuka.');
   demand(r.units.reduce((a,u)=>a+u.netMg,0)+r.holdMg+r.lossMg+r.unusedMg===r.powderMg,'Neraca bahan terbuka.');
   r.testSample=r.units.some(u=>u.status==='IPC')?r.id+'/IPC':null;
  }
  r.phase=edge[1];
 }
 return {...s,capsules:{...book,runs:[...book.runs.slice(0,-1),r]}};
}
export function summary(r:Run){
 const group=(status:Unit['status'])=>r.units.filter(u=>u.status===status);
 const shellMass=(n:number)=>Array.from({length:n},(_,i)=>r.plan.tareMg+i%3-1).reduce((a,b)=>a+b,0);
 const sumShell=(status:Unit['status'])=>group(status).reduce((a,u)=>a+u.tareMg,0);
 return {shellInMg:shellMass(r.plan.count),shellGoodMg:sumShell('baik'),shellIpcMg:sumShell('IPC'),shellRejectMg:sumShell('reject')+shellMass(r.damaged),
 sampling:r.plan.sampling??'legacy-good-units',ipcNonconforming:group('IPC').filter(u=>u.reason).length,premixWithdrawnMg:r.sourceMg,apiDoseMg:null,powderUnitBasis:'mg',shellUnitBasis:'mg',parent:r.parent,source:r.source,trial:r.id,phase:r.phase,shellAliquot:r.plan.issued,excipientLot:r.plan.excipient,formula:r.plan.formula,size:r.plan.size,tool:r.plan.tool,volumeMl:volumes[r.plan.size],densityGPerMl:r.plan.density,targetNetMg:r.plan.targetMg,sourceMg:r.sourceMg,excipientMg:r.excipientMg,faultAtCollection:r.plan.fault,incoming:r.plan.count,
 good:group('baik').length,reject:r.damaged+group('reject').length,damagedEmpty:r.damaged,ipc:group('IPC').length,
 feedMg:r.powderMg,netGoodMg:group('baik').reduce((a,u)=>a+u.netMg,0),netRejectMg:group('reject').reduce((a,u)=>a+u.netMg,0),
 netIpcMg:group('IPC').reduce((a,u)=>a+u.netMg,0),holdMg:r.holdMg,lossMg:r.lossMg,unusedMg:r.unusedMg,
 testSample:r.testSample,ipcUnits:group('IPC'),eligibleDestinations:r.testSample?['Prototype Testing','Dissolution']:[],origin:'local-simulation',official:false};
}

