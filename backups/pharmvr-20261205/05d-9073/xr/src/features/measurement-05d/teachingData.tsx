import {calculate,datasetVersion,exampleRaw,METHODS,type Form,type StationId} from '../analytical-c/methods';
import type {Reading} from '../mechanism-05c/types';

export const formName:Record<Form,string>={powder:'Serbuk',granule:'Granul',tablet:'Tablet',capsule:'Kapsul',dispersion:'Larutan latihan',suppository:'Supositoria',ovule:'Ovula'};
const number=(v:number)=>v.toLocaleString('id-ID',{maximumSignificantDigits:6});
export const reasoning:Record<StationId,string>={
  balance:'Neraca yang sudah ditara memberikan massa neto. Massa neto = massa bruto − tara. Lembar latihan ini menyimpan massa neto setiap unit.',
  flow:'Bagi massa yang lewat orifis dengan waktu alir. Sudut diam dihitung dari arctan(tinggi tumpukan / jari-jari alas).',
  density:'Bagi massa yang sama dengan volume awal dan volume akhir. Indeks Carr = 100 × (V awal − V ketuk) / V awal. Rasio Hausner = V awal / V ketuk.',
  sieve:'Bagi massa pada setiap tingkat, termasuk pan, dengan massa awal, lalu kalikan 100. Jumlah massa yang berhasil ditampung menunjukkan pemulihan.',
  lod:'Kurangi massa akhir dari massa awal. Bagi selisihnya dengan massa sampel awal setelah tara dan kalikan 100. Komponen volatil lain dapat ikut hilang.',
  dimensions:'Pertahankan pasangan diameter dan ketebalan untuk unit yang sama. Hitung rerata setiap sumbu secara terpisah.',
  breaking:'Catat gaya saat tiap tablet pecah dalam newton, lalu hitung rerata gaya antarunit.',
  friability:'Bersihkan debu sebelum menimbang kembali kelompok tablet. Persen kehilangan = 100 × (massa awal − massa akhir) / massa awal.',
  capsule:'Untuk setiap unit, kurangi massa cangkang kosong dari massa kapsul utuh. Pertahankan urutan pasangan sebelum menghitung rerata massa isi.',
  visual:'Baca deskripsi dan penanda setiap unit. Jumlahkan unit dengan temuan lalu bagi dengan jumlah unit yang diperiksa.',
  disintegration:'Catat saat tiap unit mencapai akhir pengamatan pada kondisi metode. Rerata waktu dihitung dari catatan per unit.',
  dissolution:'Pada tiap waktu, jumlahkan analit yang masih ada dalam bejana dengan analit yang terambil sebelumnya. Gunakan volume bejana sesuai penggantian media, koreksi pengenceran, lalu bagi massa analit dengan massa acuan.',
  hplc:'Gunakan konsentrasi standar dan area puncak setelah koreksi blanko. Hitung konsentrasi sampel dari garis kalibrasi dalam rentang standar, lalu terapkan faktor pengenceran.',
  uv:'Ukur pada panjang gelombang yang sama. Koreksi respons standar dan sampel dengan blanko, gunakan garis kalibrasi dalam rentang standar, lalu terapkan faktor pengenceran.',
};

export function teachingData(id:StationId,form:Form) {
  const method=METHODS[id],raw=exampleRaw(id,form),result=calculate(id,raw);
  const inputs:Reading[]=method.fields.filter(f=>raw[f.key]?.trim()).map(f=>({
    label:f.label,value:raw[f.key]+(f.unit?' '+f.unit:''),
  }));
  const outputs:Reading[]=result.values.map(v=>({label:v.label,value:number(v.value)+(v.unit==='1'?'':' '+v.unit)}));
  const source=datasetVersion(id,form)+' · '+method.version;
  const rows:Reading[]=[{label:'Sumber',value:source},{label:'Cara memperoleh hasil',value:reasoning[id]},
    ...inputs.map(r=>({...r,label:'Data latihan · '+r.label})),...outputs.map(r=>({...r,label:'Hasil hitung · '+r.label}))];
  const slope=result.values.find(v=>v.label==='Kemiringan')?.value,intercept=result.values.find(v=>v.label==='Intersep')?.value;
  const fit=slope===undefined||intercept===undefined?undefined:{slope,intercept};
  return {source,inputs,outputs,rows,series:result.series,fit};
}

export function SampleChart({station,points,fit,recordId}:{station:StationId;points:readonly {x:number;y:number}[];fit?:{slope:number;intercept:number};recordId?:string}) {
  if(points.length<2)return null;
  const profile=station==='dissolution';
  const xmin=Math.min(...points.map(p=>p.x)),xmax=Math.max(...points.map(p=>p.x));
  const ymin=Math.min(0,...points.map(p=>p.y)),ymax=Math.max(...points.map(p=>p.y));
  const x=(v:number)=>44+220*(v-xmin)/(xmax-xmin||1),y=(v:number)=>100-78*(v-ymin)/(ymax-ymin||1);
  const axisX=profile?'Waktu (menit)':'Konsentrasi standar (µg/mL)';
  const axisY=profile?'Pelepasan (% acuan)':station==='uv'?'Absorbansi terkoreksi':'Area terkoreksi (respons)';
  const caption=recordId?(profile?'Profil pelepasan':'Kalibrasi standar')+' · '+recordId:
    profile?'Profil pelepasan analit sintetis':'Kalibrasi standar sintetis';
  return <figure className="measurement-chart"><figcaption>{caption}</figcaption>
    <svg viewBox="0 0 290 142" role="img" aria-label={axisY+' terhadap '+axisX}><title>{axisY+' terhadap '+axisX}</title>
      <text x="4" y="12">{axisY}</text><path d="M42 19V102H268" fill="none" stroke="currentColor"/>
      {profile&&<polyline points={points.map(p=>x(p.x)+','+y(p.y)).join(' ')} fill="none" stroke="#217270" strokeWidth="2"/>}
      {fit&&<line x1={x(xmin)} y1={y(fit.slope*xmin+fit.intercept)} x2={x(xmax)} y2={y(fit.slope*xmax+fit.intercept)} stroke="#217270"/>}
      {points.map((p,i)=><circle key={i} cx={x(p.x)} cy={y(p.y)} r="3" fill="#1a645c"><title>{number(p.x)+' · '+number(p.y)}</title></circle>)}
      <text x="2" y="29">{number(ymax)}</text><text x="4" y="103">{number(ymin)}</text><text x="41" y="117">{number(xmin)}</text>
      <text x="268" y="117" textAnchor="end">{number(xmax)}</text><text x="154" y="136" textAnchor="middle">{axisX}</text>
    </svg></figure>;
}
