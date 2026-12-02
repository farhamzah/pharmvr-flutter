import type {ActivityId} from './catalog';
import type {Readings} from './activityTypes';

type ReadingPair={label:string; a:number; b:number; unit:string};
type PracticeStudy={title:string; setting:string; check:string};

export const compatibilityStudies=[
  {title:'API dengan API',setting:'Dua zat aktif model',check:'Bandingkan masing-masing pembanding dengan campuran pada kondisi yang sama. Telusuri perubahan tiap sinyal sebelum memilih tindak lanjut.'},
  {title:'API dengan eksipien',setting:'Zat aktif dan bahan tambahan model',check:'Gunakan identitas bahan dan lot. Hubungkan perbedaan antara pembanding dan campuran dengan kondisi studi yang tercatat.'},
  {title:'Produk dengan pengemas',setting:'Produk model dengan material kontak',check:'Catat bahan kontak, kondisi penyimpanan dan identitas pembanding. Pertahankan jejak sampel saat meninjau perubahan.'},
] satisfies PracticeStudy[];

export const formulaComparisons:readonly PracticeStudy[]=[
  {title:'Granul',setting:'Partikel dengan ukuran yang dapat ditelusuri',check:'Catat kebutuhan bahan pengikat dan perlakuan ukuran sesuai rute. Nyatakan apakah granul akan dinilai sebagai hasil sendiri atau dipakai sebagai antara.'},
  {title:'Tablet',setting:'Massa unit, kemampuan dikempa dan integritas tablet',check:'Jelaskan alasan memilih serbuk siap kempa atau granul. Hubungkan catatan bahan dan alur kerja dengan kompresi dan pemeriksaan IPC.'},
  {title:'Kapsul keras',setting:'Aliran isi, ukuran shell dan sambungan',check:'Hubungkan formula dengan kemampuan umpan untuk mengisi body. Jaga identitas dan verifikasi massa isi berdasarkan tara shell.'},
];

const learningNotes={
  'S01-FORM':{
    title:'Label, COA dan kartu formula',
    note:'Telusuri ID bahan dan lot pada wadah ke dokumen penerimaan. Catat massa bersih setelah tara dan kaitkan peran bahan dengan bentuk sediaan serta urutan proses.',
    compact:'Periksa label bahan dan COA. Massa bersih berasal dari massa kotor dikurangi tara.',
  },
  'S02-COMPAT':{
    title:'Pembanding dan campuran',
    note:'Jaga kondisi studi yang sama untuk kedua vial. Gunakan selisih sinyal latihan sebagai bahan telaah bersama kondisi dan identitas sampel.',
    compact:'Bandingkan dua vial pada kondisi dan interval yang sama. Selisih sinyal memerlukan telaah.',
  },
  'S03-POWDER':{
    title:'Pulvis, pulveres dan homogenitas',
    note:'Pulvis adalah serbuk. Pulveres dibagi ke kemasan takaran. Cocokkan massa batch, amati dua titik pengambilan, lalu kaitkan pembagian dengan etiket dan catatan lot.',
    compact:'A dan B menunjukkan posisi berbeda pada batch yang sama. Pertahankan kedua lokasi saat mencatat hasil.',
  },
  'S04-PSD':{
    title:'Penggilingan dan klasifikasi',
    note:'Rotor mill memperkecil partikel. Ayakan memisahkan fraksi berdasarkan bukaan. Pertahankan massa masuk dan timbang fraksi tertahan serta lolos sesudah proses.',
    compact:'Mill memperkecil partikel. Sieve mengelompokkan fraksi. Cocokkan semua fraksi dengan massa masuk.',
  },
  'S05-S06-WET-COMPARISON':{
    title:'Rangkaian basah dan serah terima',
    note:'HSG membentuk massa basah, ayakan basah mengatur gumpalan, FBD mengeringkan bed, dan mill serta ayakan kering menyiapkan fraksi untuk evaluasi. Pertahankan lot saat alikuot diserahkan.',
    compact:'HSG → ayakan basah → FBD → mill dan ayakan kering. Jaga lot alikuot dan pembanding.',
  },
  'S05-DRY-DIRECT':{
    title:'Pemadatan, penggilingan dan kempa langsung',
    note:'Rute kering mengubah serbuk menjadi pita sebelum mill dan ayakan. Cabang kempa langsung memakai bahan awal dengan jejak lot yang sama dan tahapan pencampuran serta penyiapan umpan yang sesuai.',
    compact:'Kering memakai pemadat rol lalu mill dan ayakan. Kempa langsung membawa cabang serbuk ke penyiapan umpan.',
  },
  'S06-FOUR-METHODS':{
    title:'Empat pengujian pada dua contoh',
    note:'Pertahankan pasangan granul A dan serbuk B. Bedakan massa dan volume mentah dari fraksi tertahan, densitas, dan susut massa yang dihitung dari hasil aktual latihan.',
    compact:'Ayak, aliran, densitas curah dan ketuk, serta susut massa memakai pasangan A dan B.',
  },
  'S07-PRESS':{
    title:'Rangkaian kempa dan IPC',
    note:'Final mix masuk dari hopper ke feeder. Turret membawa die melewati pengisian, kompresi dan ejeksi. Kaitkan penampakan maupun massa dan gaya pecah contoh dengan catatan setelan.',
    compact:'Hopper → feeder → die pada turret → kompresi → ejeksi. Kaitkan contoh IPC dengan setelan.',
  },
  'S08-CAPSULE':{
    title:'Pisahkan, isi dan kunci kapsul',
    note:'Jaga hubungan lot bahan pengisi dan shell. Amati orientasi badan serta tutup saat pemisahan, pengisian dan penguncian.',
    compact:'Pisahkan shell, isi badan, lalu kunci. Lacak identitas pengisi dan shell.',
  },
  'S09-QC-PAIR':{
    title:'Identitas contoh pada QC fisik',
    note:'Rahang, drum friabilitas dan basket waktu hancur menghasilkan pembacaan yang berbeda. Catat lot setiap unit selama perpindahan dari baki ke alat.',
    compact:'Pertahankan label lot pada penimbangan, uji kekerasan, friabilitas dan waktu hancur.',
  },
  'S10-FILM':{
    title:'Gerak inti, semprot dan udara',
    note:'Seimbangkan gerak bed, pengabutan dan pengeringan menurut model latihan. Amati distribusi lapisan dan catat keadaan inti saat pengambilan contoh.',
    compact:'Amati bed bergerak, pola semprot dan pengeringan sebelum menilai contoh salut.',
  },
  'S10-SUGAR':{
    title:'Lapisan bertahap',
    note:'Hubungkan tahap pelapisan, kondisi bed dan pengeringan. Gunakan contoh dari tahap yang tercatat untuk meninjau tampilan permukaan.',
    compact:'Lacak tahap lapisan dan pengeringan serta contoh yang berasal dari tahap tersebut.',
  },
  'S11-FBC':{
    title:'Fluidisasi dan pelapisan',
    note:'Jaga bed terfluidisasi sebelum pengabutan. Hubungkan kondisi udara dan semprotan dengan pembentukan lapisan pada partikel.',
    compact:'Cermati fluidisasi dan pengabutan sebelum menilai pelapisan partikel.',
  },
  'S11-SD':{
    title:'Umpan, droplet dan pemisahan serbuk',
    note:'Susuri umpan dari atomizer ke ruang pengering dan pengumpul. Catat kondisi masing-masing tahap ketika membandingkan keluaran.',
    compact:'Ikuti umpan → atomizer → ruang pengering → pengumpul serbuk.',
  },
  'S12-PROFILE':{
    title:'Bejana, waktu dan sampel',
    note:'Pertahankan identitas bejana dan waktu pengambilan. Hubungkan setiap titik sampel dengan profil, alat dan kondisi metode latihan.',
    compact:'Tandai identitas bejana dan waktu ketika mengambil setiap sampel.',
  },
  'S13-SUP':{
    title:'Pengisian cetakan torpedo',
    note:'Kenali bentuk dan urutan rongga cetakan sebelum mengisi. Pertahankan identitas contoh saat meninjau unit serta permukaan model.',
    compact:'Lacak rongga cetakan dan kondisi pengisian ketika memeriksa unit torpedo.',
  },
  'S13-OVU':{
    title:'Pengisian cetakan',
    note:'Kenali bentuk rongga dan rute massa ke cetakan. Pertahankan urutan pengisian serta jejak rongga ketika memeriksa unit model.',
    compact:'Periksa identitas dan urutan rongga sebelum pengisian dan pemeriksaan unit.',
  },
  'S14-QBD':{
    title:'Faktor, respons dan keputusan percobaan',
    note:'Susun faktor dan respons model sebelum menjalankan percobaan. Kaitkan temuan dengan data tiap run dan tinjau kebutuhan konfirmasi.',
    compact:'Tetapkan faktor dan respons, pertahankan urutan run, lalu telaah data percobaan.',
  },
} satisfies Partial<Record<ActivityId,{title:string;note:string;compact:string}>>;

export const practiceLearning:Partial<Record<ActivityId,{title:string;note:string;compact:string}>>=learningNotes;

function pair(facts:Readings, label:string, a:string, b:string, unit:string, convert=(value:number)=>value):ReadingPair[] {
  const first=facts[a],second=facts[b];
  return typeof first==='number'&&typeof second==='number'
    ?[{label,a:convert(first),b:convert(second),unit}]:[];
}

export function comparisonReadings(id:ActivityId, facts:Readings):ReadingPair[] {
  if(id==='S02-COMPAT')return [
    ...pair(facts,'Sinyal mentah','Sinyal mentah pembanding','Sinyal mentah campuran',String(facts['Unit sinyal mentah']??'')),
    ...pair(facts,'Sinyal','Sinyal pembanding (indeks)','Sinyal campuran (indeks)','indeks'),
  ];
  if(id==='S03-POWDER')return pair(facts,'Pembacaan homogenitas','A · sisi dekat (indeks)','B · sisi jauh (indeks)','indeks');
  if(id==='S04-PSD')return [
    ...pair(facts,'Fraksi kasar','Awal kasar (g)','Akhir kasar (g)','g'),
    ...pair(facts,'Fraksi halus','Awal halus (g)','Akhir halus (g)','g'),
  ];
  if(id==='S05-S06-WET-COMPARISON')return pair(facts,'Fraksi kasar','Fraksi kasar granul (g)','Fraksi kasar pembanding (g)','g');
  if(id==='S05-DRY-DIRECT')return pair(facts,'Granul kering dan serbuk langsung','Granul kering (g)','Serbuk pembanding (g)','g');
  if(id!=='S06-FOUR-METHODS')return [];
  const mass=facts['Massa awal per contoh (g)'];
  return [
    ...pair(facts,'Massa tertahan','Tertahan A (g)','Tertahan B (g)','g'),
    ...pair(facts,'Waktu alir','Waktu alir A (s)','Waktu alir B (s)','s'),
    ...pair(facts,'Laju alir','Laju alir A (g/s)','Laju alir B (g/s)','g/s'),
    ...pair(facts,'Volume curah','Curah A (mL)','Curah B (mL)','mL'),
    ...pair(facts,'Volume setelah ketuk','Ketuk A (mL)','Ketuk B (mL)','mL'),
    ...pair(facts,'Sisa massa sesudah pengeringan','Sisa massa A (g)','Sisa massa B (g)','g'),
    ...(typeof mass==='number'&&mass>0?[
      ...pair(facts,'Fraksi tertahan','Tertahan A (g)','Tertahan B (g)','%',value=>100*value/mass),
      ...pair(facts,'Densitas curah','Curah A (mL)','Curah B (mL)','g/mL',value=>mass/value),
    ]:[]),
    ...pair(facts,'Densitas ketuk','Densitas ketuk A (g/mL)','Densitas ketuk B (g/mL)','g/mL'),
    ...pair(facts,'Rasio Hausner','Rasio Hausner A','Rasio Hausner B',''),
    ...pair(facts,'Indeks Carr','Indeks Carr A (%)','Indeks Carr B (%)','%'),
    ...pair(facts,'Susut massa model','Susut model A (%)','Susut model B (%)','%'),
  ];
}

export function comparisonSamples(id:ActivityId):readonly [string,string] {
  if(id==='S02-COMPAT')return ['Pembanding','Campuran'];
  if(id==='S03-POWDER')return ['Sisi dekat','Sisi jauh'];
  if(id==='S04-PSD')return ['Awal','Akhir'];
  if(id==='S05-DRY-DIRECT')return ['Granul kering','Serbuk langsung'];
  return ['Granul A','Serbuk B'];
}
