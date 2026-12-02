import type {State} from '../tablet-b03/trial';
export type Method='film'|'sugar';
export type Purpose='Fisik'|'Waktu hancur'|'Disolusi'|'Retain';
export const purposes:Purpose[]=['Fisik','Waktu hancur','Disolusi','Retain'];
export const profile='S10-PLACEBO-1';
export const drums={'BFC5-D1-div':[.5,3],'BFC5-D1':[2,6],'BFC5-D2':[5,13],'SLC-8':[.1,.2]} as const;
export type Drum=keyof typeof drums;
export type Control={spray:number;atom:number;rpm:number;air:number;inlet:number};
export const standard:Control={spray:6,atom:1.5,rpm:16,air:45,inlet:48};
// Percent core mass supplied as dry solids; a separate material balance measures deposited film.
export const layers:Record<Method,{name:string;solid:number;gain:number;material:string;purpose:string}[]>={
 film:[{name:'Film awal',solid:15,gain:1.5,material:'Dispersi polimer latihan',purpose:'Membasahi dan menutup inti secara merata.'},{name:'Film akhir',solid:15,gain:1.5,material:'Dispersi berpigmen latihan',purpose:'Membangun film kontinu dan menyamakan warna.'}],
 sugar:[{name:'Sealing',solid:20,gain:.8,material:'Dispersi penghalang latihan',purpose:'Membatasi paparan lembap pada inti.'},{name:'Subcoating',solid:60,gain:8,material:'Sirup pembentuk badan',purpose:'Menambah badan dan membulatkan tepi.'},{name:'Smoothing',solid:63,gain:4,material:'Sirup penghalus',purpose:'Mengisi ketidakrataan permukaan.'},{name:'Colouring',solid:64,gain:1.8,material:'Sirup berwarna',purpose:'Membangun warna dalam lapisan merata.'},{name:'Polishing',solid:100,gain:.4,material:'Lilin pemoles kering',purpose:'Menghasilkan kilap melalui pengguliran kering.'}]};
export const deviation={
 sticking:['Bed terlalu basah; dua tablet melekat.','Kurangi suplai cairan dan tinjau pengeringan.'],
 picking:['Film yang masih lekat terangkat melalui kontak antartablet.','Kurangi pembasahan dan periksa kondisi permukaan inti.'],
 spray_drying:['Droplet mengering sebelum mencapai bed.','Tinjau pengeringan dan atomisasi, periksa posisi nozzle.'],
 roughness:['Droplet kasar dan penyebaran yang buruk membentuk permukaan bertekstur.','Tinjau atomisasi, viskositas serta penutupan permukaan.'],
 bridging:['Akumulasi film dan tegangan lapisan dapat menjembatani lekuk logo.','Tinjau pola semprot, beban cair dan kondisi pengeringan.'],
 gula_kembar:['Permukaan sirup menahan dua inti selama pengguliran.','Periksa pembasahan, putaran dan pemisahan tablet sebelum tahap berikut.'],
 gula_belang:['Distribusi warna pada fase colouring belum rata.','Periksa gerak bed dan ratakan penambahan fase.'],
 gula_kusam:['Pemolesan kering memberi kilap yang tidak seragam.','Periksa kesiapan permukaan dan putaran pada fase polishing.'],
 warna:['Pembaruan permukaan bed lambat sehingga paparan warna berbeda.','Tinjau pengadukan suspensi dan putaran drum.']
} as const;
export type Defect=keyof typeof deviation;
export type Plan={growth?:'wet-v2';source:string;count:number;density:number;machine:Drum;lot:string;note:string;clean:boolean;identity:boolean;suitable:boolean};
export type Material={stage:string;lot:string;liquid:number;solids:number;solvent:number;deposited:number;residue:number;loss:number;residueSolid:number;lossSolid:number;evap:number;pending:number;dryingIntervals:number;defects:Defect[];control:Control;bed:number};
export type Phase='loaded'|'prepared'|'wet'|'distributed'|'dried'|'unloaded';
export type Run={id:string;profile:string;method:Method;plan:Plan;core:number;phase:Phase;history:Material[];notes:string[];reject:number;rejectMg:number;stage:number;unitMg:number};
export type Sample={id:string;source:string;purpose:Purpose;count:number;massMg:number;status:'disiapkan'|'digunakan'|'selesai diuji'|'referensi tercatat';testRef?:string;unitStart:number};
export type Book={runs:Run[];samples:Sample[]};
export type Command={act:'load';plan:Plan}|{act:'prepare';run:string;weighed:number;lot:string;agitated:boolean}|{act:'apply';run:string;control:Control}|{act:'distribute'|'dry'|'unload';run:string}|{act:'investigate';run:string;note:string}|{act:'allocate';source:string;count:number;purpose:Purpose}|{act:'consume';sample:string}|{act:'tested';sample:string;reference:string}|{act:'record-reference';sample:string;reference:string};
export type CoatingEvent={kind:'coating';id:string;request:Command};
const ensure=(v:unknown,msg:string)=>{if(!v)throw Error(msg);};
const int=(n:number)=>Number.isSafeInteger(n)&&n>0;
export function massAt(total:number,n:number,start:number,qty:number){return Math.floor((start+qty)*total/n)-Math.floor(start*total/n);}
export function outputs(s:State){
 const solids=s.results.filter(r=>r.stage==='tablet'&&r.goodCount>0).map(r=>({id:r.id,kind:'inti B03',count:r.goodCount,mg:r.saleable}));
 for(const r of s.coating.runs.filter(r=>r.phase==='unloaded'))solids.push({id:r.id,kind:r.method,count:r.plan.count-r.reject,mg:r.core+totals(r).deposited-r.rejectMg});
 for(const r of s.capsules.runs.filter(r=>r.phase==='collected'&&r.testSample)){
  const units=r.units.filter(u=>u.status==='IPC'&&!u.reason);if(units.length)solids.push({id:r.testSample!,kind:'IPC kapsul',count:units.length,mg:units.reduce((a,u)=>a+u.grossMg,0)});
 }
 return solids.map(p=>({...p,used:s.coating.runs.filter(r=>r.plan.source===p.id).reduce((a,r)=>a+r.plan.count,0)+s.coating.samples.filter(a=>a.source===p.id).reduce((v,a)=>v+a.count,0)}));
}
export function totals(r:Run){
 const sum=(k:'liquid'|'solids'|'solvent'|'deposited'|'evap'|'residue'|'loss'|'pending')=>r.history.reduce((a,row)=>a+row[k],0);
 const deposited=sum('deposited');return {input:sum('liquid'),solids:sum('solids'),solvent:sum('solvent'),deposited,evap:sum('evap'),residue:sum('residue'),loss:sum('loss'),wet:sum('pending'),weightGain:100*deposited/r.core};
}
// Conservative screening assumption: dry coat occupies the same bulk density as cores,
 // added aqueous phase is evaluated at 1 g/mL. Dry wax uses the bulk-volume assumption.
export function checkSugarGrowth(core:number,density:number){
 let bed=core;
 for(const layer of layers.sugar){
  const wet=Math.round(core*layer.gain/layer.solid);
  const volume=bed/1e6/density+wet/1e6/(layer.solid===100?density:1);
  ensure(bed+wet<=200000&&volume<=.3,'Pertumbuhan lapisan melampaui massa atau volume pan. Kurangi alikuot sebelum trial.');
  bed+=Math.round(wet*layer.solid/100);
 }
}
export function target(r:Run){const l=layers[r.method][r.stage];return Math.round(r.core*l.gain/l.solid);}
export function filmResponse(c:Control){
 const values=[c.spray,c.atom,c.rpm,c.air,c.inlet],lo=[2,.5,4,15,30],hi=[14,3,30,75,70];
 ensure(values.every((v,i)=>Number.isFinite(v)&&v>=lo[i]&&v<=hi[i]),'Pengaturan di luar ruang eksplorasi profil.');
 const bed=Math.round((c.inlet-7-c.spray*.7+(.07*(c.air-45)))*10)/10;
 const wet=c.spray/6*(45/c.air)*(41/Math.max(18,bed));const issues:Defect[]=[];
 if(wet>1.8)issues.push('sticking');if(wet>1.38&&c.rpm>=17)issues.push('picking');
 if(wet<.70&&c.atom>=1.8)issues.push('spray_drying');if(c.atom<1.05)issues.push('roughness');
 if(wet>1.25&&c.atom>=2)issues.push('bridging');if(c.rpm<9)issues.push('warna');
 return {bed,issues};
}
export function readings(r:Run){
 if(!r.history.length)return [];const mean=totals(r).weightGain;
 const spread=r.history.some(e=>e.defects.length)?.22:.035;
 return [-1,-.5,0,.5,1].map((x,i)=>({position:i+1,gainPercent:+(mean*(1+x*spread)).toFixed(3)}));
}
export function coat(s:State,c:Command):State{
 const book=s.coating;const avail=outputs(s);let runs=[...book.runs],samples=[...book.samples];
 if(c.act==='allocate'){
  const p=avail.find(x=>x.id===c.source);ensure(p&&int(c.count)&&c.count<=p.count-p.used&&purposes.includes(c.purpose),'Keluaran, jumlah atau tujuan alokasi tidak tersedia.');
  const origin=s.capsules.runs.find(r=>r.testSample===p!.id);
  const mass=origin?origin.units.filter(u=>u.status==='IPC'&&!u.reason).slice(p!.used,p!.used+c.count).reduce((a,u)=>a+u.grossMg,0):massAt(p!.mg,p!.count,p!.used,c.count);
  samples.push({id:p!.id+'/S'+(samples.length+1),source:p!.id,unitStart:p!.used+1,count:c.count,purpose:c.purpose,massMg:mass,status:'disiapkan'});
 }else if(c.act==='tested'||c.act==='record-reference'){
  const ref=c.reference.trim();const p=samples.find(v=>v.id===c.sample);
  ensure(p&&p.status==='digunakan'&&ref.length>=5,'Gunakan alokasi dan cantumkan referensi catatan uji.');
  samples=samples.map(v=>v===p?{...v,status:c.act==='tested'?'selesai diuji':'referensi tercatat',testRef:ref}:v);
 }else if(c.act==='consume'){
  const p=samples.find(v=>v.id===c.sample);ensure(p&&p.status==='disiapkan'&&p.purpose!=='Retain','Sampel telah digunakan atau dialokasikan sebagai retain.');samples=samples.map(v=>v===p?{...v,status:'digunakan'}:v);
 }else if(c.act==='load'){
  const q={...c.plan},p=avail.find(x=>x.id===q.source&&x.kind==='inti B03');
  ensure(!runs.length||runs.at(-1)!.phase==='unloaded','Selesaikan trial aktif.');
  ensure(p&&int(q.count)&&q.count<=p.count-p.used,'Jumlah inti baik yang belum dialokasikan tidak cukup.');
  ensure(q.clean&&q.identity&&q.suitable&&q.note.trim().length>=4&&q.lot.trim().length>=3,'Periksa identitas, higiene, kelayakan inti dan tujuan trial.');
  ensure(Object.hasOwn(drums,q.machine)&&Number.isFinite(q.density)&&q.density>0&&q.density<=2,'Periksa drum dan densitas curah inti.');
  const mg=massAt(p!.mg,p!.count,p!.used,q.count),liters=mg/1e6/q.density,sugar=q.machine==='SLC-8',load=sugar?mg/1e6:liters,[min,max]=drums[q.machine];
  ensure(load>=min&&load<=max&&(!sugar||liters<=.3),'Muatan di luar batas alat. Pilih alikuot atau trial pencetakan yang sesuai.');
  if(sugar&&q.growth==='wet-v2')checkSugarGrowth(mg,q.density);
  runs.push({id:s.study.lot+'/CT'+(runs.length+1),profile,plan:q,method:sugar?'sugar':'film',core:mg,unitMg:mg/q.count,stage:0,phase:'loaded',history:[],notes:[q.note],reject:0,rejectMg:0});
 }else{
  const prev=runs.at(-1);ensure(prev&&prev.id===c.run&&prev.phase!=='unloaded','Checkpoint trial tidak sesuai.');
  const r:Run={...prev!,notes:[...prev!.notes],history:prev!.history.map(v=>({...v}))},last=r.history.at(-1),l=layers[r.method][r.stage];
  if(c.act==='prepare'){
   ensure(r.phase==='loaded'&&c.weighed===target(r)&&c.lot.trim().length>=3&&c.agitated,'Periksa massa fase, identitas bahan dan kesiapan preparasi.');
   const solids=Math.round(c.weighed*l.solid/100);r.history.push({stage:l.name,lot:c.lot,liquid:c.weighed,solids,solvent:c.weighed-solids,deposited:0,residue:0,loss:0,residueSolid:0,lossSolid:0,evap:0,pending:0,dryingIntervals:0,defects:[],control:{...standard},bed:0});r.phase='prepared';
  }else if(c.act==='apply'){
   ensure(r.phase==='prepared','Siapkan bahan sebelum aplikasi.');const {bed,issues}=filmResponse(c.control);
   const v=last!;v.control={...c.control};v.defects=r.method==='film'?issues:[];
   if(r.method==='sugar'&&r.plan.growth==='wet-v2'){
    if(r.stage<4&&c.control.air<32&&c.control.rpm<12)v.defects.push('gula_kembar');
    if(r.stage===3&&c.control.rpm<10)v.defects.push('gula_belang');
    if(r.stage===4&&c.control.rpm>24)v.defects.push('gula_kusam');
   }v.bed=r.method==='film'?bed:Math.round((c.control.inlet-5+(c.control.air-45)*.09)*10)/10;
   const hold=r.method==='film'?.025:.012,loss=v.defects.includes('spray_drying')?.12:.012;
   v.residueSolid=Math.round(v.solids*hold);v.lossSolid=Math.round(v.solids*loss);
   const rs=Math.round(v.solvent*hold),ls=Math.round(v.solvent*loss);
   v.residue=v.residueSolid+rs;v.loss=v.lossSolid+ls;v.deposited=v.solids-v.residueSolid-v.lossSolid;
   v.pending=v.solvent-rs-ls;r.phase='wet';
  }else if(c.act==='distribute'){
   ensure(r.phase==='wet','Tambahkan bahan dahulu.');r.phase='distributed';
  }else if(c.act==='dry'){
   ensure(r.phase==='distributed','Distribusikan bahan dahulu.');
   const v=last!;const rate=Math.max(.12,(v.control.air/45)*((v.bed-8)/28)*Math.sqrt(v.control.rpm/16));
   const removed=Math.min(v.pending,Math.max(1,Math.round(v.solvent*rate)));
   v.evap+=removed;v.pending-=removed;v.dryingIntervals++;
   if(!v.pending){r.phase='dried';if(r.stage<layers[r.method].length-1){r.stage++;r.phase='loaded';}}
  }else if(c.act==='investigate'){
   ensure(c.note.trim().length>=8,'Catat pengamatan dan alasan koreksi.');r.notes.push(c.note.trim());
  }else if(c.act==='unload'){
   ensure(r.phase==='dried','Pengeringan atau penyelesaian lapisan belum lengkap.');
   const problems=r.history.filter(v=>v.defects.length);
   ensure(!problems.length||r.notes.length>1,'Catat investigasi sebelum mengeluarkan hasil.');
   r.reject=problems.length?Math.max(1,Math.floor(r.plan.count*.025*problems.length)):0;
   const t=totals(r);r.rejectMg=massAt(r.core+t.deposited,r.plan.count,0,r.reject);
   ensure(t.input===t.deposited+t.residue+t.loss+t.evap&&t.wet===0,'Neraca salut terbuka.');r.phase='unloaded';
  }else throw Error('Operasi tidak dikenal.');
  runs[runs.length-1]=r;
 }
 return {...s,coating:{runs,samples}};
}

