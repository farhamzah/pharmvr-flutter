import type {State} from '../tablet-b03/trial';

export type Method='wurster'|'spray';
export type Level='rendah'|'sedang'|'tinggi';
export type Settings={air:Level;feed:Level;atom:Level;clean:boolean};
export const standard:Settings={air:'sedang',feed:'sedang',atom:'sedang',clean:true};
export const version='S11-AIR-PLACEBO/1';
export const names={wurster:'Glatt GPCG.Lab',spray:'GEA MOBILE MINOR'};
export const configurations={wurster:'HS Wurster 4″ · bottom spray',spray:'Nozzle dua fluida · searah'};
export const findings={
 unstable:['Fluidisasi tidak stabil','Periksa kesetaraan aliran udara melalui distributor.'],
 clump:['Aglomerasi','Bandingkan pembasahan dengan kemampuan pengeringan bed.'],
 pattern:['Penyemprotan tidak merata','Periksa sebaran cairan pada bed yang bersirkulasi.'],
 blocked:['Nozzle tersumbat','Hentikan suplai dan periksa kesiapan jalur cairan.'],
 coat:['Lapisan tidak seragam','Bandingkan paparan inti selama beberapa lintasan.'],
 atom:['Atomisasi tidak sesuai','Periksa pembentukan droplet pada model umpan air.'],
 wall:['Deposit dinding chamber','Bandingkan bahan yang melekat dengan padatan hasil tangkap.'],
 damp:['Produk masih lembap','Bandingkan air tertahan terhadap massa produk basah.'],
 yield:['Rendemen padatan rendah','Rekonsiliasi padatan di kolektor, dinding, filter dan jalur umpan.'],
 size:['Sebaran ukuran berubah','Bandingkan distribusi relatif pada kedua kondisi percobaan.']
} as const;
export type Finding=keyof typeof findings;
export type Plan={method:Method;config:string;lot:string;objective:string;raw:string;fluid:string;coreG:number;feedG:number;solidsPct:number;density:number;b02:string;qualified:boolean;clean:boolean};
export type Balance={feedKgH:number;minutes:number;evapKgH:number;solidIn:number;waterIn:number;coreDry:number;coreWater:number;appliedSolids:number;productDry:number;productWater:number;deposit:number;residue:number;loss:number;evap:number;depositedCoat:number;yieldPct:number;coatEfficiency:number|null;encapsulation:null;moisturePct:number;observations:Finding[];sizeBand:string};
type Pass={settings:Settings;result:Balance;hypothesis:string;correction:string};
export type Run={id:string;profile:typeof version;plan:Plan;sourceMoisture:number;phase:'weighed'|'ready'|'running'|'review'|'closed';passes:Pass[];reflection:string;samples:{id:string;purpose:string;mg:number}[]};
export type S11Book={runs:Run[]};
export type Action={act:'weigh';plan:Plan}|{act:'prepare';id:string;checked:boolean}|{act:'operate';id:string;settings:Settings;hypothesis:string;correction:string}|{act:'collect';id:string}|{act:'close';id:string;reflection:string}|{act:'sample';id:string;purpose:string;mg:number};
export const purposes=['S06 · sifat partikel','S09 · karakterisasi fisik','S12 · pembanding disolusi','S14 · studi QbD','Retain'];
export function ensure(ok:unknown,msg:string):asserts ok{if(!ok)throw Error(msg);}
export function eligible(s:State){return s.study.materials.filter(m=>m.remaining>0&&['granul endpoint lokal','granul hasil mill'].includes(m.condition));}
function validSettings(q:Settings){return ['rendah','sedang','tinggi'].includes(q.air)&&['rendah','sedang','tinggi'].includes(q.feed)&&['rendah','sedang','tinggi'].includes(q.atom)&&typeof q.clean==='boolean';}
// All balances use integer mg. Each observation consumes one of two pre-weighed, independent aliquots.
export function balance(p:Plan,water:number,q:Settings):Balance{
 ensure(validSettings(q),'Setelan tidak dikenal.');
 const w=p.method==='wurster', obs:Finding[]=[];
 if(w){
  if(q.air==='rendah')obs.push('unstable');
  if(q.feed==='tinggi'&&q.air!=='tinggi')obs.push('clump');
  if(q.atom==='rendah')obs.push('pattern');
  if(!q.clean)obs.push('blocked');
  if(q.air==='rendah'||q.atom==='rendah'||!q.clean)obs.push('coat');
 }else{
  if(q.atom==='rendah')obs.push('atom');
  if(q.feed==='tinggi'||(p.solidsPct>=30&&q.atom==='rendah'))obs.push('wall');
  if(q.air==='rendah')obs.push('damp');
  if(q.feed==='tinggi'||!q.clean)obs.push('yield');
  if(q.atom!=='sedang'||p.solidsPct>=30)obs.push('size');
 }
 const liquid=p.feedG*1000/2,appliedSolids=Math.round(liquid*p.solidsPct/100),core=p.coreG*1000/2;
 const coreWater=Math.round(core*water),coreDry=core-coreWater,solidIn=coreDry+appliedSolids,waterIn=liquid-appliedSolids+coreWater;
 const base=w?appliedSolids:solidIn;
 const deposit=Math.round(base*(w?(obs.includes('clump')?.14:.025):(obs.includes('wall')?.22:.055)));
 const residue=Math.round(base*(q.clean?.015:.24)),loss=Math.round(base*(obs.length?.07:.025));
 const productDry=solidIn-deposit-residue-loss;
 const productWater=Math.min(waterIn,Math.round(productDry*(obs.includes('damp')?.12:obs.includes('clump')?.055:.018)));
 const depositedCoat=w?appliedSolids-deposit-residue-loss:0;
 // Virtual durations and feed are specific to the educational profile; manufacturer evaporation is a separate quantity.
 const rate=({rendah:1,sedang:2,tinggi:3})[q.feed]*(w?.10:1);
 const hours=liquid/1e6/rate;
 return {feedKgH:rate,minutes:hours*60,evapKgH:(waterIn-productWater)/1e6/hours,solidIn,coreDry,coreWater,appliedSolids,waterIn,productDry,productWater,deposit,residue,loss,evap:waterIn-productWater,depositedCoat,
 yieldPct:100*productDry/solidIn,coatEfficiency:w?100*depositedCoat/appliedSolids:null,encapsulation:null,moisturePct:100*productWater/(productDry+productWater),
 observations:obs,sizeBand:obs.includes('size')||obs.includes('clump')?'lebih tersebar pada model':'sebaran pembanding'};
}
export function comparison(a:Settings,b:Settings){
 const names: Record<keyof Settings,string>={air:'udara',atom:'atomisasi',feed:'umpan',clean:'kebersihan nozzle'};
 const factors=(Object.keys(names) as (keyof Settings)[]).filter(k=>a[k]!==b[k]).map(k=>names[k]);
 return {factors,design:factors.length===0?'ulangan':factors.length===1?'satu faktor':'beberapa faktor'};
}
export function advance(s:State,a:Action):State{
 let study=s.study;const runs=[...s.engineering.runs];
 if(a.act==='weigh'){
  const p={...a.plan};ensure(p.method==='wurster'||p.method==='spray','Pilih metode.');
  ensure(!runs.some(r=>r.plan.method===p.method&&r.phase!=='closed'),'Selesaikan trial metode ini dahulu.');
  ensure(p.config===configurations[p.method],'Konfigurasi tidak sesuai prinsip percobaan.');
  for(const v of [p.lot,p.objective,p.raw,p.fluid])ensure(typeof v==='string'&&v.trim().length>=3,'Isi identitas trial, asal bahan, lot cairan dan tujuan.');
  ensure(!runs.some(r=>r.plan.lot===p.lot),'Identitas trial sudah dipakai.');
  ensure(p.clean&&p.qualified,'Konfirmasi higiene, identitas formula dan kelayakan aliquot.');
  ensure(Number.isInteger(p.feedG)&&p.feedG>=10&&p.feedG<=5000&&Number.isInteger(p.solidsPct)&&p.solidsPct>=5&&p.solidsPct<=40,'Periksa massa umpan air dan padatan profil pendidikan.');
  let water=0;
  if(p.method==='wurster'){
   ensure(Number.isInteger(p.coreG)&&p.coreG>0&&Number.isFinite(p.density)&&p.density>0&&p.density<=2,'Masukkan massa dan densitas curah inti.');
   const v=p.coreG/2/1000/p.density;ensure(v>=.45&&v<=2,'Setiap alikuot harus menempati 0,45–2 L pada insert 4 inci.');
   if(p.b02){const m=eligible(s).find(x=>x.id===p.b02);
    ensure(m&&m.remaining>=p.coreG&&p.raw===m.id,'Lot B02 tidak memenuhi identitas, kondisi atau ketersediaan.');
    water=m.water/m.grams;study={...study,materials:study.materials.map(x=>x===m?{...m,remaining:m.remaining-p.coreG}:x)};
   }
  }else ensure(!p.b02&&p.coreG===0,'Spray dryer membutuhkan umpan cair independen.');
  runs.push({id:p.lot,profile:version,plan:p,sourceMoisture:water,phase:'weighed',passes:[],reflection:'',samples:[]});
 }else{
  const index=runs.findIndex(r=>r.id===a.id);ensure(index>=0,'Identitas trial tidak ditemukan.');
  const r={...runs[index],passes:[...runs[index].passes],samples:[...runs[index].samples]};
  if(a.act==='prepare'){ensure(r.phase==='weighed'&&a.checked,'Periksa konfigurasi, filter dan jalur tertutup.');r.phase='ready';}
  else if(a.act==='operate'){
   ensure((r.phase==='ready'||r.phase==='review')&&r.passes.length<2,'Hanya dua alikuot terpisah tersedia.');
   if(r.passes.length)ensure(a.hypothesis.trim().length>=4&&a.correction.trim().length>=4,'Catat dugaan dan perubahan untuk perbandingan.');
   r.passes.push({settings:{...a.settings},hypothesis:a.hypothesis,correction:a.correction,result:balance(r.plan,r.sourceMoisture,a.settings)});r.phase='running';
  }else if(a.act==='collect'){ensure(r.phase==='running','Belum ada proses yang dapat ditampung.');r.phase='review';}
  else if(a.act==='close'){ensure(r.phase==='review'&&r.passes.length===2&&a.reflection.trim().length>=6,'Bandingkan dua hasil lalu catat refleksi.');r.reflection=a.reflection;r.phase='closed';}
  else if(a.act==='sample'){
   ensure(r.phase==='closed'&&purposes.includes(a.purpose)&&Number.isSafeInteger(a.mg)&&a.mg>0,'Periksa tujuan dan massa sampel.');
   const b=r.passes[1].result;ensure(r.samples.reduce((t,x)=>t+x.mg,0)+a.mg<=b.productDry+b.productWater,'Sisa hasil alikuot B tidak mencukupi.');
   r.samples.push({id:r.id+'/B/S'+(r.samples.length+1),mg:a.mg,purpose:a.purpose});
  }else throw Error('Aksi S11 tidak dikenal.');
  runs[index]=r;
 }
 return {...s,study,engineering:{runs}};
}
