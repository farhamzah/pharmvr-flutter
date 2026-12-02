import {create} from 'zustand';
import {rooms, doors, type Area} from '../rd-complex-r01/layout';
import {b07Hardware, b07Zones, type B07ZoneId} from '../rd-complex-r01/B07Zones';
import {devInstruments, devZones} from '../rd-complex-r01/developmentPlan';
import {pressName} from './press';

export type Point = {x:number; z:number};
export type Place = {id:string; code:string; name:string; area:string; purpose:string; equipment:string[]; words:string; stop:Point; marker:Point};
const point = (x:number,z:number):Point=>({x,z});
const points = (position:readonly number[])=>point(position[0],position[2]);
const roomText:Record<Area,[string,string,string]> = {
  design:['Desain formulasi','Merancang formula, risiko mutu dan percobaan.','qbd desain eksperimen rancangan'],
  pre:['Karakterisasi bahan','Mengenali sifat bahan sebelum membuat formula.','preformulasi preformulation dsc ftir'],
  formulation:['Laboratorium formulasi','Menimbang dan mencampur bahan untuk membuat prototipe.','formula racik timbangan'],
  pilot:['Ruang Pengembangan Proses','Mencoba proses pembuatan dalam skala pengembangan.','pilot plant ruang 04 proses produksi'],
  testing:['Pengujian prototipe','Menguji sifat fisik dan pelepasan zat dari sediaan.','disolusi prototype testing'],
  stability:['Stabilitas dan arsip sampel','Memantau perubahan sampel selama penyimpanan.','stability arsip stabilitas'],
  review:['Telaah dan transfer teknologi','Meninjau hasil dan menyiapkan penyerahan proses.','tech transfer pengembangan'],
};
export const zoneNames:Record<B07ZoneId,string> = {
  prep:'Persiapan percobaan',wet:'Granulasi basah',dry:'Granulasi kering',tablet:'Pencampuran akhir dan pencetakan tablet',
  capsule:'Pengisian kapsul',coating:'Penyalutan',particle:'Rekayasa partikel',sampling:'Pengambilan sampel dan pencatatan',
};
const hardwareNames:Record<string,string> = {
  hsg:'Granulator geser tinggi',fbd:'Pengering unggun terfluidisasi',hw:'Penggiling palu',cw:'Penggiling kerucut',
  as:'Pengayak analitik',bt:'Pemadat rol',press:'Wadah penerima premiks',lm:'Pencampur laboratorium',xl:pressName,
  sa:'Pengisi kapsul semiotomatis',aft:'Pengisi kapsul otomatis',film:'Alat penyalut film',sugar:'Panci penyalut gula',
  wurster:'Penyalut partikel Wurster',spray:'Pengering semprot',
};
const zonePurpose:Record<B07ZoneId,string> = {
  prep:'Menyiapkan dan menimbang bahan.',wet:'Membuat dan mengeringkan granul basah.',dry:'Memadatkan dan mengecilkan ukuran bahan.',
  tablet:'Mencampur bahan dan mencetak tablet.',capsule:'Mengisi bahan ke dalam cangkang kapsul.',coating:'Melapisi permukaan tablet.',
  particle:'Membentuk atau melapisi partikel.',sampling:'Mengambil sampel dan mencatat percobaan.',
};
export const processZones:Place[]=b07Zones.map((z,i)=>{
  const machines=b07Hardware.filter(m=>m.zone===z.id);
  const equipment=machines.map(m=>hardwareNames[m.id]);
  if(z.id==='prep')equipment.push('Neraca preparasi');
  if(z.id==='sampling')equipment.push('Meja pengambilan sampel');
  const stop=points(z.position);
  return {id:'zone-'+z.id,code:String.fromCharCode(65+i),name:zoneNames[z.id],area:'pilot',purpose:zonePurpose[z.id],
    equipment,words:z.name+' '+machines.map(m=>m.name).join(' '),stop,marker:stop};
});
const pressUnit=b07Hardware.find(m=>m.id==='xl')!;
export const pressPlace:Place={id:'xl',code:'★',name:pressName,area:'pilot',purpose:'Memadatkan campuran menjadi tablet.',
  equipment:['PharmVR'],words:'tablet press mesin kempa kompresi pencetak cetak tablet korsch xl 100 pro',
  stop:processZones.find(z=>z.id==='zone-tablet')!.stop,marker:point(...pressUnit.anchor)};
export const roomPlaces:Place[]=[
  {id:'reception',code:'00',name:'Resepsionis',area:'reception',purpose:'Memulai kunjungan dan menentukan tujuan.',equipment:['Meja penerima tamu'],words:'reception lobi masuk',stop:point(0,8),marker:point(-.4,8.7)},
  {id:'receiving',code:'00B',name:'Penerimaan sampel',area:'receiving',purpose:'Memeriksa identitas bahan dan wadah.',equipment:['Meja verifikasi sampel','Rak sampel'],words:'material logistik',stop:point(7.7,8.1),marker:point(7.8,8.7)},
  ...rooms.map(r=>{
    const dev=devZones.find(z=>z.area===r.id);
    const door=doors.find(d=>d.id===r.id)!;
    const stop=dev?points(dev.position):r.id==='pilot'?processZones[0].stop:r.id==='testing'?point(4.72,-7.37):point(3.55,-15.96);
    const equipment=dev?devInstruments.filter(i=>i.room===dev.id).map(i=>i.name):
      r.id==='pilot'?processZones.flatMap(z=>z.equipment):
      r.id==='testing'?['Neraca','Pengayak analitik','Alat uji fisik tablet','Alat uji waktu hancur','Alat disolusi','Kromatograf','Spektrofotometer']:
      ['Lemari uji stabilitas','Rak arsip sampel','Meja pemantauan'];
    return {id:r.id,code:r.n,name:roomText[r.id][0],purpose:roomText[r.id][1],words:roomText[r.id][2]+' '+r.name,
      equipment,area:r.id,stop,marker:r.id==='pilot'?point(-16,-20):point(r.x,door.vertical?r.z:r.z+.7)};
  }),
];
export const places=[pressPlace,...roomPlaces,...processZones];
export const locationName=(area:string)=>{const r=roomPlaces.find(p=>p.id===area);return r?r.code+' · '+r.name:'Koridor pengembangan';};
export function searchPlaces(query:string,scope:'facility'|'zones'){
  const terms=query.trim().toLocaleLowerCase('id').split(/\s+/).filter(Boolean);
  const candidates=terms.length?scope==='zones'?[pressPlace,...processZones]:places:scope==='zones'?processZones:roomPlaces;
  return candidates.filter(p=>terms.every(t=>[p.code,p.name,p.words,p.equipment.join(' '),p.purpose].join(' ').toLocaleLowerCase('id').includes(t)));
}
type Guide={destination:string|null; track:(id:string|null)=>void};
export const useGuide=create<Guide>(set=>({destination:null,track:destination=>set({destination})}));
