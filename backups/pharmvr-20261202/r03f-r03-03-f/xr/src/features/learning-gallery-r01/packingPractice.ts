import type {GalleryRun,MachineCommand} from './galleryEquipment';
import type {MachinePractice,PracticeProfile} from './machinePractice';

export type LinePhase='forming'|'feeding'|'sealing'|'cutting'|'checking'|'insert'|'closing'|'coding';
export type Finding='form'|'seal'|'contents'|'leaflet'|'empty'|'misaligned'|'code';
export type PackingExercise='case'|'verify';
export type Disposition='good'|'hold';
type LineStep={phase:LinePhase;label:string;hint:string;seconds:number};
export type PackingPracticeProfile=PracticeProfile&{
 steps:readonly LineStep[];resultGood:string;supplyHint:string;loadHint:string;inspect:string;
 exercise:{phase:LinePhase;finding:Finding;task:string;repair:string;verify:string};
 assess:(phase:LinePhase,settings:MachinePractice['settings'])=>Finding|undefined;
};
export const blisterPractice:PackingPracticeProfile={
 line:true,
 title:'Blister',
 purpose:'Mengemas tablet satu per satu dalam kantong yang dibentuk dari film dan ditutup aluminium foil.',
 observe:'Ikuti film masuk ke cetakan, tablet mengisi kantong, kemudian foil menutup kemasan sebelum dipotong.',
 input:'Film pembentuk, aluminium foil dan tablet',output:'Kartu blister',
 resultGood:'Kantong terisi, foil rata, dan potongan utuh pada sampel latihan.',
 supplyHint:'Pasang film pembentuk dan foil penutup.',loadHint:'Isi hopper dengan tablet latihan.',
 inspect:'Periksa bentuk kantong, isi tiap kantong, dan tepi foil.',
 exercise:{phase:'feeding',finding:'empty',task:'Ikuti satu tablet dari pengisi ke kantong, lalu periksa seluruh kartu.',
  repair:'Bersihkan jalur pengisi tablet',verify:'Pastikan setiap kantong kembali terisi satu tablet.'},
 startLabel:'Jalankan lini blister',supplyLabel:'Pasang film dan foil',loadLabel:'Isi hopper tablet',
 collectLabel:'Ambil kartu blister',center:1.12,
 settings:[
  {name:'Kecepatan lini',unit:'siklus/mnt',initial:36,min:24,max:60,step:6,
   effect:'Gerak lini yang lebih cepat mengurangi waktu bahan berada di tiap stasiun latihan.'},
  {name:'Suhu pembentukan film',unit:'°C',initial:128,min:110,max:146,step:6,
   effect:'Film yang kurang lunak bisa menghasilkan kantong yang dangkal pada peragaan.'},
  {name:'Suhu penyegelan',unit:'°C',initial:166,min:148,max:190,step:6,
   effect:'Amati pengaruh setelan ini pada kondisi segel di sampel. Film, foil, tekanan, dan waktu kontak juga berpengaruh.'},
 ],
 parts:[
  {name:'Rol film pembentuk',use:'Melepas film dari gulungan dan menjaganya tetap sejajar saat ditarik ke cetakan.',point:[-3.15,1.16,.26],model:'Packing.Primary.FilmRoll',view:'infeed'},
  {name:'Cetakan kantong',use:'Membentuk kantong dari film lunak agar satu tablet dapat masuk ke setiap kantong.',point:[-1.94,1.08,.24],model:'Packing.Primary.FormingTool',view:'infeed'},
  {name:'Hopper dan pengisi',use:'Mengarahkan tablet ke kantong terbuka sebelum kemasan ditutup.',point:[-.35,1.34,.20],model:'Packing.Primary.Hopper',view:'process'},
  {name:'Rol aluminium foil',use:'Menyuplai lembar penutup yang ditempelkan pada film berisi tablet.',point:[1.30,1.73,.28],model:'Packing.Primary.FoilRoll',view:'process'},
  {name:'Pelat penyegel',use:'Menekan foil pada film dengan panas dan tekanan agar tiap kantong tertutup.',point:[2.14,1.19,.28],model:'Packing.Primary.SealTool',view:'process'},
  {name:'Pemberi kode dan pisau',use:'Memberi identitas contoh pada web, lalu memisahkannya menjadi kartu blister.',point:[4.22,1.22,.24],model:'Packing.Primary.CuttingTool',view:'outfeed'},
  {name:'Konveyor keluaran',use:'Membawa kartu blister ke titik pemeriksaan dan pemisahan sampel latihan.',point:[5.03,.90,.22],model:'Packing.Primary.OutputBelt',view:'outfeed'},
 ],
 steps:[
  {phase:'forming',label:'Pembentukan kantong',hint:'Film dipanaskan, lalu pelat membentuk kantong tablet.',seconds:2.05},
  {phase:'feeding',label:'Pengisian tablet',hint:'Tablet jatuh dari hopper ke kantong film. Cermati satu tablet per kantong.',seconds:2.25},
  {phase:'sealing',label:'Penyegelan',hint:'Aluminium foil turun ke atas film dan pelat menyegel area di sekeliling kantong.',seconds:2.25},
  {phase:'cutting',label:'Pemberian kode dan pemotongan',hint:'Kode ditambahkan dan alat potong melepas kartu blister menuju pemeriksaan.',seconds:2.05},
 ],
 assess:(phase,[rate,forming,sealing])=>{
  const contactPenalty=Math.max(0,(rate-42)/6);
  if(phase==='forming'&&forming<120+contactPenalty)return 'form';
  if(phase==='sealing'&&(sealing<157+contactPenalty*2||sealing>=188))return 'seal';
 },
};

export const stripPractice:PackingPracticeProfile={
 line:true,title:'Stripping',
 purpose:'Membungkus tablet satu per satu di antara dua lembar foil. Rol penyegel merekatkan kedua lembar di sekeliling tablet.',
 observe:'Ikuti foil atas dan bawah bertemu di rol. Amati tablet tertutup, lalu lihat jalur perforasi dan potongan strip.',
 input:'Tablet dan dua gulung foil berlapis',output:'Strip tablet',resultGood:'Tiap tablet terbungkus, garis perforasi terlihat, dan tepi strip utuh pada sampel latihan.',
 supplyHint:'Pasang dua gulung foil untuk membentuk dua jalur umpan.',loadHint:'Isi hopper dengan tablet latihan.',
 inspect:'Periksa posisi tiap tablet, tepi segel, dan garis sobeknya.',
 exercise:{phase:'sealing',finding:'misaligned',task:'Amati letak tablet saat dua foil masuk ke rol penyegel.',
  repair:'Pusatkan jalur umpan tablet',verify:'Pastikan kontur tablet berada di tengah dan jauh dari tepi segel.'},
 startLabel:'Jalankan lini stripping',supplyLabel:'Pasang dua gulung foil',loadLabel:'Isi hopper tablet',
 collectLabel:'Ambil strip tablet',center:1.15,
 settings:[
  {name:'Kecepatan lini',unit:'siklus/mnt',initial:36,min:24,max:60,step:6,effect:'Laju memengaruhi waktu kontak foil dengan rol pada latihan.'},
  {name:'Suhu penyegelan',unit:'°C',initial:148,min:128,max:172,step:4,effect:'Panas membantu dua web foil berlapis merekat di sekeliling tablet.'},
  {name:'Tekanan rol',unit:'bar',initial:3.5,min:2,max:5,step:.5,effect:'Pada latihan, tekanan terlalu kecil atau terlalu besar dapat mengubah tampilan segel.'},
 ],
 parts:[
  {name:'Rol foil atas',use:'Membawa lembar foil atas ke celah rol penyegel.',point:[-1.28,2.04,.26],model:'Packing.Strip.UpperRoll'},
  {name:'Rol foil bawah',use:'Membawa lembar foil bawah yang menyangga tablet saat kedua lembar bertemu.',point:[.98,1.53,.23],model:'Packing.Strip.LowerRoll'},
  {name:'Hopper dan jalur tablet',use:'Mengarahkan tablet dari wadah ke dua jalur umpan menuju rol penyegel.',point:[-.34,2.39,.22],model:'Packing.Strip.Hopper'},
  {name:'Rol penyegel',use:'Menekan dan memanaskan kedua lembar foil secara bersamaan di sekeliling tablet.',point:[-.19,1.34,.31],model:'Packing.Strip.SealRollers'},
  {name:'Roda perforasi',use:'Membuat garis sobek di antara bagian strip agar setiap dosis mudah dipisahkan.',point:[-.335,1.125,.31],model:'Packing.Strip.Perforator'},
  {name:'Pisau potong',use:'Memisahkan web yang sudah tersegel menjadi strip berisi beberapa tablet.',point:[-.195,.971,.31],model:'Packing.Strip.Cutter'},
  {name:'Konveyor keluaran',use:'Mengantar strip ke penampung untuk pemeriksaan visual.',point:[.93,.75,.32],model:'Packing.Strip.Outfeed'},
 ],
 steps:[
  {phase:'feeding',label:'Umpan tablet dan foil',hint:'Hopper menyalurkan tablet dari atas. Foil A dan B datang dari dua sisi sebelum bertemu di celah rol.',seconds:2.70},
  {phase:'sealing',label:'Penyegelan',hint:'Dua lembar foil bertemu dan disegel di sekeliling masing-masing tablet.',seconds:2.75},
  {phase:'cutting',label:'Perforasi dan potong',hint:'Web tersegel bergerak turun. Roda membuat garis sobek, pisau memisahkan strip, lalu konveyor membawanya keluar.',seconds:2.70},
 ],
 assess:(phase,[rate,temp,pressure])=>{
  if(phase==='sealing'&&(temp<142+Math.max(0,(rate-42)/3)||temp>167||pressure<3||pressure>4.55))return 'seal';
 },
};

export const cartonerPractice:PackingPracticeProfile={
 line:true,title:'Secondary Packing',
 purpose:'Memasukkan kemasan primer dan leaflet ke dalam karton, menutup flap, memberi kode, lalu memeriksa hasil.',
 observe:'Perhatikan sensor umpan, pendorong kotak, penutupan flap, dan pemisahan contoh yang isinya tidak lengkap.',
 input:'Kemasan primer, leaflet, dan karton datar',output:'Karton berisi produk',resultGood:'Jumlah kemasan dan leaflet sesuai contoh. Flap tertutup dan kode latihan terbaca.',
 supplyHint:'Siapkan karton datar dan leaflet pada majalah umpan.',loadHint:'Masukkan kemasan primer yang dipilih.',
 inspect:'Hitung kemasan dan leaflet. Periksa flap serta keterbacaan kode bets pada karton.',
 exercise:{phase:'coding',finding:'code',task:'Ikuti karton dari pengisian hingga pencetakan, lalu baca kode bets contoh.',
  repair:'Bersihkan kepala cetak kode',verify:'Pastikan kode bets terbaca lengkap pada karton baru.'},
 startLabel:'Jalankan cartoner',supplyLabel:'Siapkan leaflet dan karton',loadLabel:'Masukkan kemasan primer',
 collectLabel:'Ambil karton latihan',center:1.2,
 settings:[
  {name:'Kecepatan lini',unit:'karton/mnt',initial:36,min:24,max:66,step:6,effect:'Kecepatan mengubah laju pengambilan karton dan pemindahan produk.'},
  {name:'Jumlah kemasan',unit:'per karton',initial:2,min:1,max:4,step:1,effect:'Bandingkan isi dengan target latihan dua kemasan primer per karton.'},
  {name:'Jumlah leaflet',unit:'per karton',initial:1,min:0,max:2,step:1,effect:'Periksa apakah karton berisi satu leaflet sesuai contoh latihan.'},
 ],
 parts:[
  {name:'Majalah karton',use:'Menahan karton datar dan menyuplai satu karton ke pembuka.',point:[-1.25,1.66,.24],model:'Packing.Secondary.Magazine',view:'process'},
  {name:'Pengumpan leaflet',use:'Mengambil dan menyiapkan leaflet sebelum dimasukkan bersama produk.',point:[-2.45,1.54,.15],model:'Packing.Secondary.LeafletFeeder',view:'infeed'},
  {name:'Sensor isi',use:'Mendeteksi kemasan primer pada umpan dan membantu memastikan isi tersedia.',point:[-3.65,1.36,.22],model:'Packing.Secondary.InspectionSensor',view:'infeed'},
  {name:'Pembuka vakum',use:'Cawan hisap mengambil satu karton datar. Pemandu membuka badan karton dan menahannya agar siap diisi.',point:[-.32,1.69,.20],model:'Packing.Secondary.Vacuum',view:'process'},
  {name:'Pendorong produk',use:'Mendorong kemasan primer dan leaflet ke karton yang sudah dibuka.',point:[.84,1.42,.21],model:'Packing.Secondary.Pusher',view:'process'},
  {name:'Penutup flap',use:'Melipat dan mengunci flap karton sebelum hasilnya diperiksa.',point:[1.98,1.53,.21],model:'Packing.Secondary.Flaps',view:'outfeed'},
  {name:'Pencetak kode',use:'Memberi kode bets dan identitas contoh ke permukaan karton.',point:[2.67,1.55,.25],model:'Packing.Secondary.Coder',view:'outfeed'},
  {name:'Stasiun pemisah',use:'Mengarahkan karton yang perlu diperiksa ke jalur terpisah.',point:[4.96,1.06,.24],model:'Packing.Secondary.Reject',view:'outfeed'},
 ],
 steps:[
  {phase:'checking',label:'Periksa umpan dan leaflet',hint:'Kemasan primer diperiksa, lalu leaflet disiapkan dari pengumpan.',seconds:2.65},
  {phase:'insert',label:'Buka karton dan masukkan produk',hint:'Karton datar dibuka. Pendorong memasukkan kemasan primer dan leaflet.',seconds:3.02},
  {phase:'closing',label:'Tutup flap',hint:'Lidah karton dilipat. Amati flap luar menutup sebelum karton dikodekan.',seconds:2.20},
  {phase:'coding',label:'Kode dan pemeriksaan',hint:'Kode bets latihan dicetak. Sampel diperiksa dan diarahkan ke keluaran atau jalur pemisahan.',seconds:2.35},
 ],
 assess:(phase,[,packs,leaflets])=>{
  if(phase==='insert'&&leaflets!==1)return 'leaflet';
  if(phase==='insert'&&packs!==2)return 'contents';
 },
};

export const packingProfiles={blister:blisterPractice,strip:stripPractice,cartoning:cartonerPractice};

export function advancePacking(run:GalleryRun,dt:number,profile:PackingPracticeProfile):GalleryRun{
 const state=run.practice;
 if(!state)return run;
 const index=profile.steps.findIndex(step=>step.phase===state.phase);
 if(index<0)return run;
 const step=profile.steps[index],rate=state.settings[0]/profile.settings[0].initial;
 const progress=Math.min(1,state.progress+dt*rate/step.seconds);
 const caseFinding=state.exercise==='case'&&profile.exercise.phase===step.phase?profile.exercise.finding:undefined;
 const finding=state.finding??(progress>=.5?(caseFinding??profile.assess(step.phase,state.settings)):undefined);
 if(progress<1)return {...run,practice:{...state,progress,finding}};
 const next=profile.steps[index+1];
 return {...run,running:!!next,practice:{...state,phase:next?.phase??'done',progress:next?0:1,finding}};
}

export function packingNeedsDecision(run:GalleryRun,profile:PracticeProfile){
 const state=run.practice;
 return !!profile.line&&state?.phase==='done'&&(!state.disposition||!correctDisposition(state));
}

export const correctDisposition=(state:MachinePractice)=>state.disposition===(state.finding?'hold':'good');
export const dispositionControls:{id:MachineCommand;label:string}[]=[
 {id:'practice-good',label:'Lanjutkan sampel'},
 {id:'practice-hold',label:'Pisahkan sampel'},
];

export function packingResult(state:MachinePractice,profile:PackingPracticeProfile){
 if(state.finding==='form')return 'Ada kantong dangkal pada sampel. Periksa perubahan saat suhu pembentukan atau laju lini diubah.';
 if(state.finding==='seal')return 'Tepi segel tampak tidak rata pada sampel. Bandingkan setelan penyegelan dan laju lini.';
 if(state.finding==='leaflet')return 'Leaflet tidak lengkap atau berlebih pada sampel. Target latihan satu leaflet.';
 if(state.finding==='contents')return 'Jumlah kemasan primer tidak sesuai. Target latihan dua kemasan per karton.';
 if(state.finding==='empty')return 'Satu kantong kosong. Periksa jalur dari hopper ke kantong sebelum penyegelan.';
 if(state.finding==='misaligned')return 'Satu tablet menyentuh zona segel. Periksa posisi pengarah sebelum kedua foil bertemu.';
 if(state.finding==='code')return 'Sebagian kode bets tidak terbaca. Periksa kondisi kepala cetak sebelum mencoba lagi.';
 return profile.resultGood;
}

export function packingInspectionStatus(state:MachinePractice,profile:PackingPracticeProfile){
 const result=packingResult(state,profile);
 if(!state.disposition)return profile.inspect+' Pilih tindak lanjut.';
 if(!correctDisposition(state))return state.finding?'Pisahkan sampel yang memperlihatkan cacat. '+result:
  'Ciri yang diperiksa pada sampel ini sesuai. Pilih Lanjutkan sampel.';
 if(state.finding)return 'Sampel ditandai untuk dipisahkan. '+result;
 return state.exercise==='verify'?'Uji ulang sesuai. '+profile.resultGood:'Pemeriksaan sampel latihan selesai.';
}
