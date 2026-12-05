import type {Formula,Project,Experiment,Study as PairStudy,Mode} from '../development-d/notebook';
import {amountUnit,type Study,type Dossier,type Transfer} from '../stability-e/archive';
import type {DevelopmentRecord} from './types';
import type {Reading} from '../mechanism-05c/types';
import {factorialKeys,centreKeys} from '../rd-wave6-activities/industrialReadings';

type Context='standalone'|'integrated';
export type RecordLink={area:string;entry:string;owner:string;record:DevelopmentRecord};
type Item=readonly [string,number|string|undefined];
const rows=(...items:Item[]):Reading[]=>items.flatMap(([label,value])=>value===undefined||value===''?[]:[{label,value}]);
const origin=(scope:Context)=>scope==='standalone'?'Catatan latihan satu alat':'Catatan proyek terintegrasi';
function link(area:string,entry:string,scope:Context,id:string,label:string,values:Reading[],figure?:DevelopmentRecord['figure']):RecordLink{
  return {area,entry,owner:area==='stability'||entry==='sender'||entry==='receiver'?'stability-e':'development-d',
    record:{id,label,source:origin(scope),rows:values,groups:[],figure}};
}
function formulaRows(p:Project,f:Formula){
  return rows(['Proyek',p.id],['Versi formula',f.id],['Tanggal versi',f.at],['Lot formula',f.lot],['Bahan pertama',f.ingredient],['Lot bahan pertama',f.materialLots?.ingredient],['Basis',f.base],['Lot basis',f.materialLots?.base],['QTPP',f.target],['CQA',f.cqa]);
}
type Series={name:string;points:{x:number;y:number}[]};
function Chart({series,xUnit,yUnit}:{series:Series[];xUnit:string;yUnit:string}){
  const points=series.flatMap(s=>s.points).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(!points.length)return null;
  const x0=series[0].points[0].x,x1=series[0].points.at(-1)!.x;
  const lo=Math.min(0,...points.map(p=>p.y)),hi=Math.max(...points.map(p=>p.y));
  const x=(n:number)=>40+(n-x0)/(x1-x0||1)*236,y=(n:number)=>108-(n-lo)/(hi-lo||1)*78;
  const colors=['#455765','#576999','#a26621','#7b4991','#176d62'];
  return <figure data-development-chart><figcaption>Pembacaan tersimpan · {yUnit} terhadap {xUnit}</figcaption><svg viewBox="0 0 305 138" role="img" aria-label={'Seri dari catatan '+series.map(s=>s.name).join(', ')}>
    <path d="M40 22V108H279" fill="none" stroke="currentColor"/>{series.map((s,i)=><polyline key={s.name} fill="none" stroke={colors[i%colors.length]} strokeWidth="2" points={s.points.map(p=>x(p.x)+','+y(p.y)).join(' ')}/>)}
    <g fontSize="10" fill="currentColor"><text x="2" y="32">{Number(hi.toFixed(3))}</text><text x="2" y="109">{Number(lo.toFixed(3))}</text><text x="39" y="127">{x0}</text><text x="249" y="127">{x1} {xUnit}</text></g></svg>
    {series.map((s,i)=><small key={s.name} style={{color:colors[i%colors.length]}}>{s.name} · </small>)}</figure>;
}
export function workbookRecord(area:string,entry:string,scope:Context,mode:Mode,p?:Project,f?:Formula,x?:Experiment,s?:PairStudy):RecordLink|undefined{
  if(!p||!f||f.authorMode!==mode||mode==='Assessment')return;
  const base=formulaRows(p,f);
  if(['dsc','ftir','identity','compatibility'].includes(entry)){
    if(!s||s.formula!==f.id||s.mode!==mode)return;
    const channel=entry==='dsc'?'DSC':entry==='ftir'?'ATR-FTIR':undefined;
    const selected=s.data.filter(d=>!channel||d.ch===channel);
    if(channel&&!selected.length)return;
    const values=base.concat(rows(['Studi',s.id],['Pasangan',s.pair],['Lot A',s.lotA],['Lot B',s.lotB],['Preparasi',s.preparation],['Kondisi',s.condition]));
    for(const d of selected){
      if(!d.points.length)continue;
      const peak=d.points.reduce((a,b)=>a.y>b.y?a:b);
      values.push({label:d.ch+' · '+d.s,value:d.method+' · '+d.points.length+' titik · maksimum '+peak.y+' '+d.unit+' pada '+peak.x+' '+d.xUnit});
    }
    values.push(...rows(['Interpretasi tercatat',s.argument],['Pemeriksaan lanjutan',s.next]));
    const plot=channel&&selected.length?<Chart series={selected.map(d=>({name:d.s,points:d.points}))} xUnit={selected[0].xUnit} yUnit={selected[0].unit}/>:undefined;
    return link(area,entry,scope,s.id,'Rekaman studi pembanding',values,plot);
  }
  if(['doe','balance','dose','bath','chiller','mould','ovula'].includes(entry)){
    if(!x||x.formula!==f.id||x.mode!==mode||!x.run.observations.length)return;
    const values=base.concat(rows(['Percobaan',x.run.id],['Metode',x.run.caseId],['Status percobaan',x.run.phase],['Hipotesis sebelum konfirmasi',x.prediction]));
    for(const obs of x.run.observations){
      values.push({label:'Tahap '+obs.sequence+' · '+obs.operation,value:obs.message});
      if(obs.supplied!=null)values.push({label:'Masukan operator · '+obs.operation,value:obs.supplied});
    }
    values.push(...Object.entries(x.run.facts).map(([label,value])=>({label,value})));
    if(x.portions){values.push(...x.portions.containers.map(u=>({label:u.id,value:u.g+' g'})));
      values.push(...rows(['Sisa tercatat saat pembagian',x.portions.unallocatedG+' g'],['Telaah porsi',x.portions.review?.action]));}
    values.push(...rows(['Interpretasi tersimpan',x.report]));
    const measured=[...factorialKeys,...centreKeys,'Aktual model (indeks)'].flatMap((k,i)=>typeof x.run.facts[k]==='number'?[{x:i+1,y:Number(x.run.facts[k])}]:[]);
    const figure=entry==='doe'&&measured.length>1?<Chart series={[{name:'Respons R1–R7 dan C1 yang tersedia',points:measured}]} xUnit="run" yUnit="indeks"/>:undefined;
    return link(area,entry,scope,x.run.id,'Rekaman percobaan terpilih',values,figure);
  }
  if(entry==='risk')for(const r of p.risks.filter(r=>r.formula===f.id))base.push(...rows(['CMA',r.cma],['CPP',r.cpp],['Hipotesis risiko',r.hypothesis],['Prioritas',r.priority],['Kendali',r.control]));
  if(entry==='review'){
    for(const n of p.notes.filter(n=>n.formula===f.id&&n.mode===mode))base.push(...rows(['Keputusan · '+n.at,n.decision],['Alasan',n.reason],['Referensi',n.references.join(', ')]));
    for(const l of p.links.filter(l=>l.projectFormula===f.id&&l.mode===mode))base.push(...rows(['Jejak hasil '+l.test,[l.study,l.experiment,l.lot,l.sourceAliquot,l.aliquot,l.method].filter(Boolean).join(' → ')]));
  }
  return link(area,entry,scope,f.id,'Rekaman versi formula',base);
}
type Packet=ReturnType<typeof import('../stability-e/dossier').snapshot>;
type ExposureEvidence=Pick<Packet,'stability'|'stabilityResults'>;
function hasExposureEvidence(value:unknown):value is ExposureEvidence{
  if(!value||typeof value!=='object')return false;
  const p=value as Partial<ExposureEvidence>;
  return Array.isArray(p.stability)&&p.stability.every(s=>s&&typeof s.id==='string'&&Array.isArray(s.alarms)&&Array.isArray(s.pulls))&&Array.isArray(p.stabilityResults);
}
export function sourceHolds(packet:unknown):Reading[]{
  if(!hasExposureEvidence(packet))return [];
  return packet.stability.flatMap(s=>s.alarms.filter(a=>a&&a.disposition==='hold').map(a=>{
    const ids=new Set(s.pulls.map(p=>p.id));
    const results=packet.stabilityResults.filter(r=>r&&ids.has(r.sample)).map(r=>r.id);
    return {label:'Studi '+s.id+' · '+a.id,value:'HOLD tercatat · lot '+s.lot+' · '+(results.length?'hasil yang perlu ditelaah: '+results.join(', '):'belum ada hasil terkait')};
  }));
}
export function archiveRecord(entry:string,scope:Context,mode:Mode,p?:Project,f?:Formula,s?:Study,d?:Dossier,t?:Transfer):RecordLink|undefined{
  if(!p||!f||f.authorMode!==mode||mode==='Assessment')return;
  const base=formulaRows(p,f);
  if(entry==='sender'||entry==='receiver'){
    if(!d||d.project!==p.id||d.formula!==f.id||d.formulaTime!==f.at||d.mode!==mode)return;
    base.push(...rows(['Dossier',d.id],['Waktu pembekuan',d.at],['Pengirim',d.sending],['Penerima',d.receiving],['Penyusun',d.author],['Tujuan',d.objective]));
    if(t?.dossier===d.id){base.push(...rows(['Penelaah',t.reviewer],['Rekomendasi',t.decision],['Dasar',t.rationale],['Risiko residual',t.residual],['Kendali',t.control],['Tindak lanjut',t.next]));
      for(const g of t.gaps)base.push({label:g.topic,value:[g.status,g.basis,g.evidenceRef].filter(Boolean).join(' · ')});}
    else base.push({label:'Review penerima',value:'Belum tercatat pada dossier ini'});
    if(hasExposureEvidence(d.packet)){
      for(const st of d.packet.stability)base.push(...rows(['Studi dalam dossier',st.id],['Lot dan asal studi',st.lot+' · '+st.source]));
      for(const result of d.packet.stabilityResults)base.push({label:'Hasil dalam dossier '+result.id,value:result.sample+' · '+result.method});
      base.push(...sourceHolds(d.packet));
    }
    return link('review',entry,scope,d.id,'Dossier pengirim dan telaah penerima',base);
  }
  if(!s||s.project!==p.id||s.formula!==f.id||s.formulaTime!==f.at||s.mode!==mode)return;
  const unit=amountUnit(s.form);
  base.push(...rows(['Studi',s.id],['Lot studi',s.lot],['Wadah',s.container],['Asal',s.origin],['Percobaan asal',s.originRun],['Kemasan',s.pack],['Setpoint',s.temp+' °C · '+s.rh+' %RH'],['Jam model',s.hour],['Jadwal (hari)',s.days.join(', ')],['Cadangan retain',s.retain+' '+unit],['Sisa tersedia untuk penarikan',(s.stock-s.retain-s.pulls.reduce((a,v)=>a+v.qty,0))+' '+unit]));
  for(const r of s.readings)base.push({label:'Jam '+r.hour+' · '+r.event,value:r.c+' °C · '+r.rh+' %RH'});
  for(const a of s.alarms)base.push(...rows(['Excursion',a.id],['Pemulihan kondisi pada jam',a.recovered],['Investigasi',a.investigation],['Tindakan koreksi',a.corrective],['Penutupan pada jam',a.closed],['Disposisi',a.disposition]));
  for(const r of s.pulls)base.push({label:r.id,value:r.qty+' '+unit+' · hari '+r.day+' · '+r.station+' · '+r.method});
  base.push(...rows(['Interpretasi studi',s.interpretation]));
  return link('stability',entry,scope,s.id,'Rekaman paparan dan penarikan',base);
}
