import {formulationExhibits} from './formulation';
import {LAB_EXHIBITS,type LabId} from './labContent';
export const LEARNING_GALLERY_PATH='/learning-gallery';
export type ProductionId='weighing'|'granulation'|'mixing'|'tabletting'|'coating'|'blister'|'cartoning';
export type ExhibitId=ProductionId|LabId|import('./formulation').FormulationId;
export type LearningMode='training'|'practice'|'assessment';
export const EXHIBITS=[
 {id:'weighing',number:'01',title:'Penimbangan',machine:'Timbangan presisi · Timbangan analitik',position:[-8,0,6],yaw:Math.PI/2,
 objective:'Menimbang berat bersih dan mengenali fungsi pelindung angin.',observe:'Pilih timbangan presisi dengan piring terbuka atau timbangan analitik dengan pintu kaca. Tekan bagian alat atau gunakan kontrol tertulis.',detail:'Tara menolkan berat wadah. Pada timbangan analitik, tutup pintu kaca dan tunggu angka stabil sebelum mencatat. Angka di stan ini adalah contoh latihan.',question:'Kapan pembacaan timbangan analitik dapat dicatat?',options:['Setelah pintu kaca tertutup dan indikator Stabil','Saat sedang menuangkan serbuk','Segera setelah meletakkan wadah'],answer:0},
 {id:'granulation',number:'02',title:'Granulasi',machine:'HSG / Wet Sieve / FBD / Dry Sieve',position:[-8,0,-2],yaw:Math.PI/2,
 objective:'Membedakan fungsi granulasi, pengayakan dan pengeringan.',observe:'Amati pembentukan granul, ayak basah, pengeringan dan ayak kering. Urutan aktual mengikuti proses yang disahkan.',detail:'HSG membentuk massa granul; FBD dipakai pada pengeringan. Angka proses resmi tidak disimulasikan.',question:'Apa fungsi FBD dalam rangkaian ini?',options:['Mengemas tablet','Mengeringkan granul','Mencetak karton'],answer:1},
 {id:'mixing',number:'03',title:'Final Mixing',machine:'IBC Bin · Drum Mixer · V-Blender',position:[-8,0,-10],yaw:Math.PI/2,
 objective:'Membedakan cara kerja tiga mesin pencampuran akhir.',observe:'Pilih IBC Bin Blender, Drum Mixer, atau V-Blender. Perhatikan cara wadah dipasang dan bagaimana bentuk wadah mengarahkan aliran granul.',detail:'Buka tampilan bagian dalam saat latihan untuk membandingkan aliran granul. Periksa pengunci dan pelindung sebelum menjalankan mesin.',question:'Apa yang diperiksa sebelum bin berputar?',options:['Buka pelindung','Pengunci dan pelindung aman','Lepas identitas bahan'],answer:1},
 {id:'tabletting',number:'04',title:'Tabletting',machine:'Rotary Tablet Press',position:[0,0,-9],yaw:0,
 objective:'Menghubungkan pengisian die, kompresi dan pengeluaran tablet.',observe:'Amati hopper, die yang beredar bersama turret, kompresi punch, lalu pengeluaran tablet. Gerak diperlambat untuk belajar.',detail:'Cutaway memperlihatkan die table dan pasangan punch. Ini ilustrasi mekanisme, bukan parameter atau spesifikasi produksi.',question:'Bagian mana yang mengompresi bahan di dalam die?',options:['Punch atas dan bawah','Layar HMI','Roda mesin'],answer:0},
 {id:'coating',number:'05',title:'Coating',machine:'Perforated Coating Pan',position:[8,0,-10],yaw:-Math.PI/2,
 objective:'Membedakan pan, semprotan dan aliran udara.',observe:'Tablet bergerak dalam pan berlubang. Semprotan dan udara mendukung pembentukan dan pengeringan lapisan.',detail:'Perforasi mendukung aliran udara. Warna visual bukan titik akhir atau bukti kelulusan proses.',question:'Mengapa aliran udara perlu dikendalikan?',options:['Mengganti identitas batch','Menghapus dokumentasi','Mendukung pengeringan lapisan'],answer:2},
 {id:'blister',number:'06',title:'Primary Packaging',machine:'Blister dan Strip Packing',position:[8,0,-2],yaw:-Math.PI/2,
 objective:'Mengenali pembentukan pocket, pengisian dan sealing.',observe:'Film membentuk pocket, tablet diisikan, lidding disegel, lalu strip dipotong. Integritas kemasan tetap diperiksa.',detail:'Rol film, jalur pocket, stasiun pengisian dan sealing memiliki fungsi yang berbeda.',question:'Apa yang diperiksa pada blister?',options:['Integritas segel dan identitas kemasan','Hanya kilau foil','Jumlah kursi operator'],answer:0},
 {id:'cartoning',number:'07',title:'Secondary Packaging',machine:'Cartoner / Finished Goods Quarantine',position:[8,0,6],yaw:-Math.PI/2,
 objective:'Membedakan pengemasan, karantina dan pelulusan.',observe:'Blister masuk karton bersama informasi produk. Finished goods tetap pada status karantina sampai keputusan resmi.',detail:'Exhibit pengetahuan ini tidak membuka akses fisik pengemasan sekunder di pabrik. Jalur dan izin tetap terpisah.',question:'Apakah masuk karton berarti produk otomatis diluluskan?',options:['Ya, selalu','Tidak; perlu pemeriksaan dan keputusan resmi','Ya, bila karton tampak bagus'],answer:1},
] satisfies {id:ProductionId;number:string;title:string;machine:string;position:[number,number,number];yaw:number;objective:string;observe:string;detail:string;question:string;options:string[];answer:number}[];
export const ALL_EXHIBITS=[...EXHIBITS,...LAB_EXHIBITS,...formulationExhibits];
export type Exhibit=typeof ALL_EXHIBITS[number];
export const PRACTICE_STEPS=['Periksa jalur granul dan hopper','Tutup pelindung mesin','Jalankan demonstrasi','Hentikan dan refleksikan'] as const;
export type PracticeState={step:number;running:boolean;observedSeconds:number;feedback:string;reflected:boolean};
export const initialPractice:PracticeState={step:0,running:false,observedSeconds:0,feedback:'Periksa hopper sebelum menggerakkan mesin.',reflected:false};
export function practiceAction(s:PracticeState,a:'inspect'|'guard'|'start'|'stop'|'reflect'):PracticeState {
 if(a==='inspect'&&s.step===0)return {...s,step:1,feedback:'Jalur granul diperiksa secara visual. Tutup pelindung.'};
 if(a==='guard'&&s.step===1)return {...s,step:2,feedback:'Pelindung tertutup. Demonstrasi lokal siap.'};
 if(a==='start'&&s.step===2)return {...s,step:3,running:true,feedback:'Amati turret dan gerak kompresi punch.'};
 if(a==='stop'&&s.step===3&&s.observedSeconds>=2)return {...s,step:4,running:false,feedback:'Gerak dihentikan. Jelaskan hubungan punch, die dan turret.'};
 if(a==='reflect'&&s.step===4)return {...s,reflected:true,feedback:'Refleksi latihan tersimpan sementara di halaman ini; bukan kompetensi resmi.'};
 return {...s,feedback:a==='stop'&&s.running?'Amati gerak kompresi terlebih dahulu.':'Urutan belum sesuai. Ikuti tahap yang ditampilkan.'};
}
export function measuredPracticeTime(s:PracticeState,delta:number,visible:boolean):PracticeState {
 return s.running&&visible&&Number.isFinite(delta)&&delta>0?{...s,observedSeconds:s.observedSeconds+Math.min(delta,.1)}:s;
}
