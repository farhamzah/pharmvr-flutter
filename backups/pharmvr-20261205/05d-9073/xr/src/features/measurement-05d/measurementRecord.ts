import type {Ledger, Sample, Source, Test} from '../analytical-c/ledger';
import {METHODS, type Raw, type StationId} from '../analytical-c/methods';
import type {Reading, RecordedMaterial} from '../mechanism-05c/types';

const origins:Record<NonNullable<Test['observationOrigin']>,string>={
  'synthetic-reference':'Pembacaan dataset latihan berversi',
  'learner-entered-local':'Observasi yang dimasukkan operator',
  'pilot-placebo-observation':'Observasi operator pada alikuot placebo Pilot',
  'stability-learner-observation':'Observasi operator pada sampel stabilitas',
};
const valueText=(n:number)=>Number(n.toFixed(6)).toLocaleString('id-ID',{maximumFractionDigits:6});
const csv=(s:string|undefined)=>s?.split(',').map(value=>value.trim())??[];
const measure=(value:string,unit:string)=>unit?value+' '+unit:value;
const field=(label:string,value:string|number):Reading=>({label,value});
const quantity=(mg:number|null,units:number|null)=>
  [mg===null?'':valueText(mg)+' mg',units===null?'':units+' unit'].filter(Boolean).join(' · ')||'Tidak tercatat';
const observationType=(test:Test)=>test.observationOrigin?origins[test.observationOrigin]:'Asal observasi belum tercatat';

export type SieveFraction={label:string;mass:string;percent:number};
export type RecordedMeasurement=RecordedMaterial&{chart?:{
  method:'dissolution'|'hplc'|'uv';
  points:{x:number;y:number}[];
  fit?:{slope:number;intercept:number};
}};
export function sieveFractions(test:Test):SieveFraction[]{
  if(test.station!=='sieve'||!test.result||!test.raw)return [];
  const openings=csv(test.raw.openings),retained=csv(test.raw.retained);
  if(!openings.length||openings.length!==retained.length)return [];
  return openings.flatMap((opening,i)=>{
    const label=Number(opening)===0?'Fraksi pan':'Tertahan '+Number(opening)+' µm';
    const pct=test.result!.values.find(row=>row.label===label);
    return pct&&retained[i]!==''?[{label,mass:retained[i],percent:pct.value}]:[];
  });
}

function sourceRows(source:Source):Reading[]{
  return [field('Lot asal',source.originLot),field('Induk',source.parent),field('Wadah sumber',source.id),
    field('Kondisi pada alokasi',source.condition),field('Jumlah pada alokasi',quantity(source.massMg,source.units)),
    field('Tujuan',source.purpose),field('Versi sumber',source.modelVersion)];
}
function rawRows(station:StationId,raw:Raw):Reading[]{
  return METHODS[station].fields.flatMap(f=>raw[f.key]?.trim()?[field('Data mentah · '+f.label,measure(raw[f.key],f.unit))]:[]);
}

const unitFields:Partial<Record<StationId,string[]>>={
  visual:['appearance','marks'],balance:['masses'],dimensions:['thickness','diameters'],breaking:['forces'],
  capsule:['gross','shell'],disintegration:['times'],
};
function namedUnits(test:Test):Reading[]{
  const keys=unitFields[test.station];
  if(!keys||!test.raw||!test.unitIds.length)return [];
  const values=keys.map(k=>({column:METHODS[test.station].fields.find(f=>f.key===k)!,values:csv(test.raw?.[k])}));
  return test.unitIds.flatMap((id,i)=>{
    const readings=values.filter(row=>row.values[i]!==undefined)
      .map(row=>row.column.label+' '+measure(row.values[i],row.column.unit));
    return readings.length?[field('Unit terbit · '+id,readings.join(' · '))]:[];
  });
}

export function recordedTest(book:Ledger,test:Test|undefined,authority:string):RecordedMeasurement|undefined{
  if(!test?.result||test.status==='digunakan')return;
  const sample=book.samples.find(row=>row.id===test.sampleId&&row.station===test.station&&row.source.id===test.sourceId);
  if(!sample)return;
  const attempts=book.tests.filter(row=>row.sampleId===test.sampleId&&row.station===test.station&&row.mode===test.mode);
  const index=attempts.findIndex(row=>row.id===test.id);
  if(index<0)return;
  const kind=index===0?'Hasil awal':'Uji ulang '+index;
  const rows:Reading[]=[...sourceRows(sample.source),field('Pengujian terpilih',test.id),field('Jenis rekaman',kind),
    field('Metode',test.methodVersion),field('Porsi pengujian',quantity(test.issuedMg,test.firstUnit===null?null:test.quantity)),
    field('Asal pembacaan',observationType(test)),field('Penyimpanan',authority)];
  if(test.datasetId)rows.push(field('Dataset latihan',test.datasetId));
  rows.push(...rawRows(test.station,test.raw??{}),...namedUnits(test));
  for(const value of test.result.values)rows.push(field('Hasil · '+value.label,measure(valueText(value.value),value.unit)));
  const series=test.result.series;
  if(series?.length&&(test.station==='dissolution'||test.station==='hplc'||test.station==='uv')){
    for(const point of series)rows.push(test.station==='dissolution'?
      field('Profil pada '+valueText(point.x)+' menit',valueText(point.y)+' % acuan'):
      field('Standar '+valueText(point.x)+' µg/mL',valueText(point.y)+' respons terkoreksi blanko'));
  }
  rows.push(field('Dasar perhitungan',test.result.basis),field('Interpretasi operator',test.interpretation??'Belum tercatat'));
  for(const [i,attempt] of attempts.entries()){
    if(!attempt.result||attempt.id===test.id)continue;
    rows.push(field(i===0?'Rekaman hasil awal terkait':'Rekaman uji ulang '+i,attempt.id+' · '+attempt.status));
  }
  for(const action of test.instrument?.actions??[]){
    const label=action.kind==='trip'?'Interlock instrumen':'Koreksi instrumen';
    rows.push(field(label+' · '+action.seconds+' s',action.note));
  }
  if(test.reviewNote)rows.push(field('Catatan telaah lokal',test.reviewNote));
  rows.push(field('Status rekaman',test.status));

  const fractions=sieveFractions(test);
  const groups:RecordedMaterial['groups']=fractions.length?
    fractions.map(x=>({label:x.label,quantity:Number(x.mass),unit:'g',kind:'powder'})):
    !METHODS[test.station].destructive&&test.unitIds.length?
      [{label:'Unit yang diperiksa',quantity:test.unitIds.length,unit:'unit',kind:sample.source.form==='capsule'?'capsule':'tablet'}]:
      [];
  let chart:RecordedMeasurement['chart'];
  if(series?.length&&sample.source.provenance==='synthetic-analytical'&&
    (test.station==='dissolution'||test.station==='hplc'||test.station==='uv')){
    chart={method:test.station,points:series.map(point=>({...point}))};
    if(test.station!=='dissolution'){
      const slope=test.result.values.find(row=>row.label==='Kemiringan')?.value;
      const intercept=test.result.values.find(row=>row.label==='Intersep')?.value;
      if(slope!==undefined&&intercept!==undefined)chart.fit={slope,intercept};
    }
  }
  return {id:test.id,source:sample.source.id,label:kind+' · '+METHODS[test.station].label,rows,groups,chart};
}

export function recordedReception(book:Ledger,source:Source|undefined,station:StationId,authority:string,mode?:Test['mode']):RecordedMeasurement|undefined{
  if(!source)return;
  const sample=book.samples.find(row=>row.id===source.id&&row.station===station);
  const holds=book.holds.filter(row=>row.sourceId===source.id&&row.station===station);
  if(!sample&&!holds.length)return;
  const rows:Reading[]=[...sourceRows(source),field('Metode',METHODS[station].version),field('Penyimpanan',authority)];
  for(const hold of holds)rows.push(field('Penahanan · '+hold.at,hold.reason));
  if(sample){
    rows.push(field('Identitas penerimaan',sample.id),field('Saldo saat ini',quantity(sample.remainingMg,sample.remainingUnits)));
    for(const test of book.tests.filter(row=>row.sampleId===sample.id&&row.station===station&&(!mode||!row.mode||row.mode===mode))){
      rows.push(field('Pengeluaran · '+test.id,quantity(test.issuedMg,test.firstUnit===null?null:test.quantity)+' · '+test.status));
    }
  }
  return {id:source.id,source:source.originLot,label:sample?'Penerimaan tercatat':'Penahanan tercatat',rows,groups:[]};
}

export type MeasurementLive={
  station:StationId|'intake'|'lims';phase:string;label:string;sourceId?:string;testId?:string;resultId?:string;
  sourceKind?:string;running:boolean;observations:Reading[];fractions?:SieveFraction[];
};

export function liveTest(p:{
  station:StationId;stage:number;progress:number;running:boolean;alarm:boolean;setup:string[];
  raw:Raw;test?:Test;sample?:Sample;
}):MeasurementLive{
  const {station,stage,progress,running,alarm,setup}=p, sample=p.sample;
  const test=sample&&p.test?.sampleId===sample.id&&p.test.station===station?p.test:undefined;
  const recorded=stage===3&&test?.result&&test.status!=='digunakan'?test:undefined;
  const phase=recorded?'recorded':!test?'unissued':alarm?'interlock':stage===2?'observations':running?'running':progress===3?'ready-to-read':'setup';
  const labels:Record<string,string>={'unissued':'Pilih dan keluarkan sampel sebelum memulai pengukuran.','recorded':'Hasil tersimpan pada pengujian ini.',
    'interlock':'Gerak tertahan oleh interlock.','observations':'Lembar pembacaan terbuka. Angka yang diisi masih berupa draf.',
    'running':'Siklus instrumen sedang berjalan.','ready-to-read':'Langkah alat selesai. Buka lembar pengamatan untuk mencatat pembacaan.',
    'setup':'Persiapan dan posisi sampel mengikuti tindakan pada alat.'};
  const observations:Reading[]=[];
  if(test){
    observations.push(field('Alikuot untuk pengujian',quantity(test.issuedMg,test.firstUnit===null?null:test.quantity)));
    if(station==='balance')observations.push(field('Tara wadah',setup.includes('balance-tare')?'Tindakan tara sudah dilakukan. Nilai tara dan bruto tidak direkam metode unit.':'Tindakan tara belum dilakukan dalam siklus ini.'));
    if(stage===2&&!recorded){
      const count=METHODS[station].fields.filter(f=>p.raw[f.key]?.trim()).length;
      observations.push(field('Kolom draf yang telah diisi',count+' dari '+METHODS[station].fields.length));
    }
    if(recorded)observations.push(field('Asal pembacaan',observationType(recorded)));
  }
  return {station,phase,label:labels[phase],running:!!test&&running&&!alarm&&stage===1,sourceId:sample?.source.id,testId:test?.id,resultId:recorded?.id,
    sourceKind:sample?.source.provenance,observations,fractions:recorded?sieveFractions(recorded):undefined};
}
