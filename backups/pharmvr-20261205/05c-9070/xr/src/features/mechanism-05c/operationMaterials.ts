import type {RecordedMaterial,Reading} from './types';
import type {Recipe,Result} from '../tablet-b03/trial';
import type {BlenderDemo} from '../tablet-b03/blenderDemo';
import type {IndexRun,Run as CapsuleRun} from '../capsule-b04/experiment';
import {summary} from '../capsule-b04/experiment';
import {layers, type Run as CoatRun} from '../coating-b05/study';
import {findings,type Run as ParticleRun} from '../particle-b06/study';

type Form='empty'|'powder'|'sample'|'index'|'shell'|'oriented'|'separated'|'dosed'|'capsule'|'core'|'wet'|'dry-coat'|'coated'|'granules'|'liquid'|'circulation'|'atomized'|'particles';
export type OperationMaterialState={
  phase:string;form:Form;description:string;moving:boolean;index?:number;
  recorded?:RecordedMaterial;previous?:string;
};
function snapshot(phase:string,form:Form,description:string,moving=false):OperationMaterialState{
  return {phase,form,description,moving};
}
const fmt=new Intl.NumberFormat('id-ID',{maximumFractionDigits:3});
export function laboratoryMaterial(recipe:Recipe,running:boolean,result:Result|undefined,sampled:boolean,rows:readonly Reading[]):OperationMaterialState{
  const stage=recipe.stage==='lubricate'?'pelumasan':'pencampuran';
  if(running)return snapshot('running','powder','Bahan bergerak di dalam wadah selama '+stage+'.',true);
  if(!result)return recipe.loaded?snapshot('loaded','powder','Muatan berada di dalam wadah yang diam.'):snapshot('setup','empty','Wadah menunggu pemuatan bahan.');
  const state=snapshot(sampled?'sampled':'collected','sample',sampled?'Respons sampel model tersedia menurut lokasi pengambilan.':'Bahan curah telah ditampung. Pembacaan sampel dapat dibuka dari panel operasi.');
  state.recorded={id:result.id,source:result.parent,label:'Hasil '+(result.stage==='lubricate'?'pelumasan':'pencampuran'),rows,groups:[
    {label:'Bahan curah',quantity:result.rest,unit:'mg',kind:'powder'},
    {label:'Sampel gabungan',quantity:result.sample,unit:'mg',kind:'sample'},
  ]};
  return state;
}
export function demonstrationBlendMaterial(phase:string,loaded:boolean,moving:boolean,discharged:boolean,demo:BlenderDemo):OperationMaterialState{
  if(demo.result.length){
    return {...snapshot('observed','sample','Pengamatan demonstrasi telah disimpan.'),
      recorded:{id:demo.id,source:'Bahan latihan mandiri',label:'Pengamatan demonstrasi',rows:demo.result,groups:[]}};
  }
  if(discharged)return snapshot('discharged','sample','Bahan latihan telah dikeluarkan. Pengamatan dapat disimpan.');
  if(phase==='parking')return snapshot('parking','powder','Wadah bergerak ke posisi bongkar.',moving);
  if(moving)return snapshot('running','powder','Wadah berputar dan partikel contoh berpindah di dalamnya.',true);
  return loaded?snapshot(phase,'powder','Bahan latihan berada di dalam wadah.'):snapshot(phase,'empty','Siapkan dan muat wadah latihan.');
}
export function capsuleMaterial(run:CapsuleRun|undefined,rows:readonly Reading[]):OperationMaterialState{
  if(!run)return snapshot('setup','empty','Sumber serbuk dan cangkang menunggu persiapan.');
  const phase=run.phase;
  const phases:Record<CapsuleRun['phase'],[Form,string]>={
    prepared:['shell','Cangkang dan serbuk telah disiapkan.'],oriented:['oriented','Cangkang menempati ring dengan orientasi yang sama.'],
    separated:['separated','Cap terpisah dari body yang akan diisi.'],dosed:['dosed','Serbuk sudah ditakar dan dimasukkan ke body.'],
    locked:['capsule','Cap telah dipertemukan kembali dengan body.'],inspected:['capsule','Unit sudah diperiksa. Alokasi IPC dan hasil pemeriksaan ditampilkan terpisah.'],
    collected:['capsule','Kapsul telah ditampung. Buka hasil untuk memeriksa alokasi unit dan temuan IPC.'],
  };
  const state=snapshot(phase,...phases[phase]);
  if(phase==='collected'){
    const s=summary(run);
    state.recorded={id:run.id,source:run.source,label:'Kapsul tertampung dan IPC',rows,groups:[
      {label:'Diterima',quantity:s.good,unit:'unit',kind:'capsule'},
      {label:'Alokasi reject',quantity:s.reject,unit:'unit',kind:'capsule'},
      {label:'Alokasi IPC',quantity:s.ipc,unit:'unit',kind:'capsule'},
    ]};
  }
  return state;
}
export function indexMaterial(run:IndexRun|undefined,held:boolean,rows:readonly Reading[]):OperationMaterialState{
  if(!run)return snapshot('setup','empty','Cangkang menunggu penyiapan demonstrasi indeks.');
  const state=snapshot(held&&run.phase==='ready'?'paused':run.phase,'index','Posisi indeks tersimpan '+run.position+' dari 8. Satu perintah memajukan satu posisi.');
  state.index=run.position;
  if(run.phase==='complete')state.recorded={id:run.id,source:run.parent,label:'Pengamatan siklus indeks',rows,groups:[]};
  return state;
}
export function coatingMaterial(run:CoatRun|undefined,moving:boolean,rows:readonly Reading[]):OperationMaterialState{
  if(!run)return snapshot('setup','empty','Wadah menunggu alikuot tablet inti.');
  const layer=layers[run.method][run.stage],dryWax=layer?.solid===100;
  const layerName=layer?.name??run.history.at(-1)?.stage??'';
  const waxOrWet:Form=dryWax?'dry-coat':'wet';
  const phases:Record<CoatRun['phase'],[Form,string]>={
    loaded:[run.history.length?'coated':'core',run.history.length?'Lapisan sebelumnya telah terbentuk. Inti menunggu bahan tahap berikutnya.':'Tablet inti yang dialokasikan berada di dalam wadah.'],
    prepared:[run.history.some(h=>h.deposited>0)?'coated':'core',dryWax?'Lilin pemoles kering siap diaplikasikan.':'Bahan salut tahap ini telah disiapkan.'],
    wet:[waxOrWet,dryWax?'Lilin pemoles diaplikasikan pada permukaan tablet.':'Fase cair telah diaplikasikan pada permukaan tablet.'],
    distributed:[waxOrWet,dryWax?'Lilin tersebar melalui kontak dan pengguliran tablet.':'Bahan salut tersebar di permukaan tablet dan menunggu penyelesaian pengeringan.'],
    dried:['coated','Tahap penyalutan selesai. Tablet menunggu penampungan.'],
    unloaded:['coated','Tablet telah ditampung. Pertambahan massa kering berlaku untuk kumpulan inti pada percobaan ini.'],
  };
  const [form,description]=phases[run.phase];
  const state=snapshot(run.phase,form,(layerName&&run.phase!=='unloaded'?layerName+' · ':'')+description,moving);
  if(run.phase==='unloaded')state.recorded={id:run.id,source:run.plan.source,label:'Tablet tersalut yang ditampung',rows,groups:[
    {label:'Tablet baik',quantity:run.plan.count-run.reject,unit:'unit',kind:'tablet'},
    {label:'Reject model',quantity:run.reject,unit:'unit',kind:'tablet'},
  ]};
  return state;
}
export function engineeringMaterial(method:'wurster'|'spray',run:ParticleRun|undefined,moving:boolean):OperationMaterialState{
  if(!run)return snapshot('setup','empty',method==='wurster'?'Siapkan inti granul dan fase cair.':'Siapkan umpan cair independen.');
  const wurster=method==='wurster',incoming:Form=wurster?'granules':'liquid';
  if(run.phase==='running'){
    const pass=run.passes.length>1?'B':'A';
    const description=moving
      ?(wurster?'Inti bersirkulasi melintasi zona semprot bawah.':'Umpan teratomisasi. Setelah pengeringan, partikel menuju siklon.')
      :'Gerak ditahan pada checkpoint operasi. Penampungan alikuot ini masih menunggu.';
    const state=snapshot(moving?'running':'held',wurster?'circulation':'atomized','Alikuot '+pass+' · '+description,moving);
    if(run.passes.length>1)state.previous='Hasil sebelumnya · alikuot A sudah ditampung. Alikuot B menunggu penampungan.';
    return state;
  }
  if(run.phase!=='review'&&run.phase!=='closed')return snapshot(run.phase,incoming,wurster?'Inti granul dan fase cair ditimbang untuk dua alikuot independen.':'Umpan cair ditimbang untuk dua alikuot independen.');
  const pass=run.passes.at(-1);
  if(!pass)return snapshot(run.phase,incoming,'Bahan menunggu percobaan.');
  const which=run.passes.length===1?'A':'B',b=pass.result;
  const state=snapshot(run.phase,wurster?'coated':'particles','Alikuot '+which+' telah ditampung. Padatan dan air produk berasal dari neraca model.');
  const rows:Reading[]=[
    {label:'Percobaan dan alikuot',value:run.id+' · '+which},{label:'Lot fase cair',value:run.plan.fluid},
    {label:'Sumber padatan',value:run.plan.b02||run.plan.raw},{label:'Padatan masuk',value:fmt.format(b.solidIn)+' mg'},
    {label:'Padatan produk',value:fmt.format(b.productDry)+' mg'},{label:'Deposit dinding / residu / kehilangan',value:[b.deposit,b.residue,b.loss].map(n=>fmt.format(n)+' mg').join(' / ')},
    {label:'Air masuk / air produk / uap',value:[b.waterIn,b.productWater,b.evap].map(n=>fmt.format(n)+' mg').join(' / ')},
    {label:'Rendemen padatan',value:fmt.format(b.yieldPct)+' %'},{label:'Kadar air produk model',value:fmt.format(b.moisturePct)+' % basis basah'},
    {label:'Kondisi partikel relatif',value:b.sizeBand},
    {label:'Temuan model',value:b.observations.map(key=>findings[key][0]).join(' · ')||'Tanpa indikasi pada kondisi ini'},
  ];
  if(b.coatEfficiency!==null)rows.push({label:'Efisiensi penyalutan model',value:fmt.format(b.coatEfficiency)+' % dari padatan salut yang diaplikasikan'});
  state.recorded={id:run.id,source:(run.plan.b02||run.plan.raw)+' · '+run.plan.fluid+' · alikuot '+which,label:'Hasil alikuot '+which,rows,
    groups:[{label:wurster?'Granul tersalut · padatan':'Serbuk tertangkap · padatan',quantity:b.productDry,unit:'mg',kind:wurster?'core':'powder'}]};
  return state;
}
