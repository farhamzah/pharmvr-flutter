import type { Area } from '../rd-complex-r01/layout';
import type { ExhibitId } from '../learning-gallery-r01/content';
import { granulationProfiles } from '../learning-gallery-r01/granulationPractice';
import { machinePracticeProfiles } from '../learning-gallery-r01/machinePractice';
import { tabletPressParts } from '../learning-gallery-r01/tabletPressParts';
import { fluidBedModelOrigin, fluidBedPartPoints } from './privateFbd';

export type XYZ = [number, number, number];
export type Part = { name: string; english: string; purpose: string; point: XYZ };
export type Station = {
  id: string; equipmentId: string; area: Area; exhibit: ExhibitId; device?: string;
  name: string; at: XYZ; scale: number; parts: Part[]; principle: string;
  practice: string; safety: string; reference: string; source: string;
  replaces?: string;
};
const part = (name: string, english: string, purpose: string, point: XYZ): Part => ({name, english, purpose, point});
const pilot = 'pilot' as const;
const testing = 'testing' as const;
const sotax = 'https://www.sotax.com/physicaltesting';
const granulationParts = (id: 'fbd' | 'wet' | 'dry') => granulationProfiles[id].parts.map((p,index) => {
  const coordinates = id === 'fbd' ? fluidBedPartPoints[index] ?? p.position : p.position;
  const s = id === 'fbd' ? 1 : granulationProfiles[id].scale;
  const english: Record<string,string> = {
    AirInlet:'Air inlet', Distributor:'Distributor plate', Chamber:'Fluidization chamber',
    Filter:'Filter bag', ProductBowl:'Product bowl', Exhaust:'Exhaust duct', Hopper:'Feed hopper', Rotor:'Oscillating rotor',
    Screen:'Sizing screen', Bin:'Discharge bin',
  };
  const point = coordinates.map((coordinate,axis) => coordinate * s + (id === 'fbd' ? fluidBedModelOrigin[axis] : [0,.04,-.25][axis])) as XYZ;
  return part(p.label,english[p.model.split('.').pop() ?? ''] ?? p.label,p.use,point);
});
const mixParts = (v: boolean) => [
  part(v?'Kaki V':'Bin bahan',v?'V-shell':'Intermediate bulk container','Wadah terpasang pada poros. Pergantian orientasi membagi dan menyatukan kembali granul.',[0,1.24,.72]),
  part('Pengunci wadah','Clamp','Menahan wadah atau penutup selama putaran. Pastikan penguncian sebelum START.',[.90,1.38,.81]),
  part('Pelindung','Safety guard','Membatasi akses ke zona putar. Buka hanya saat mesin berhenti.',[-1.22,.95,1.04]),
  part('Keluaran bahan','Discharge valve','Mengalirkan bahan ke wadah penerima setelah mesin berhenti pada posisi bongkar.',[0,.50,.68]),
];
export const equipment: readonly Station[] = [
  {id:'fbd',equipmentId:'fluid_bed_dryer',area:pilot,exhibit:'granulation',device:'fbd',name:'Pengering fluid bed',at:[-14.2,0,-18.2],scale:1,replaces:'fbd.glb',parts:granulationParts('fbd'),
   principle:'Udara melewati distributor dan mengangkat bed. Filter menahan fines, sementara kadar air model turun selama pengeringan.',
   practice:'Jalankan dua batch dengan jumlah granul basah berbeda. Bandingkan tren dan catat kapan titik akhir tercapai.',
   safety:'Periksa wadah, distributor dan filter sebelum menjalankan. Jika bed tidak terangkat atau pembacaan menyimpang, hentikan dan tinjau setelan.',
   reference:'GEA · Pengeringan, distributor dan filter',source:'https://www.gea.com/en/products/dryers-particle-processing/fluid-beds/fluid-bed-rd-processing/#mp-1'},
  {id:'wet-screen',equipmentId:'wet_screen',area:pilot,exhibit:'granulation',device:'wet',name:'Pengayak granul basah',at:[-17.5,0,-16.7],scale:.68,replaces:'wet-sieve.glb',parts:granulationParts('wet'),
   principle:'Rotor melewatkan massa basah melalui ayakan untuk membatasi gumpalan sebelum pengeringan.',
   practice:'Muat massa dari rute basah. Bandingkan keluaran pada dua setelan bukaan dengan keadaan awal yang sama.',
   safety:'Periksa guard, ayakan dan wadah keluaran. Hentikan rotor sebelum membersihkan massa yang menumpuk.',
   reference:'L.B. Bohle · Grinding and sieving',source:'https://www.lbbohle.com/pharma-machines-processes/grinding-sieving'},
  {id:'dry-mill',equipmentId:'mill',area:pilot,exhibit:'granulation',device:'dry',name:'Mill dan ayakan kering',at:[-23.8,0,-16.5],scale:.68,replaces:'dry-sieve.glb',parts:granulationParts('dry'),
   principle:'Rotor membawa granul ke ayakan. Bukaan mengatur fraksi yang lolos, sementara gumpalan besar tertahan.',
   practice:'Ubah bukaan ayakan pada satu batch pembanding dan catat perubahan fraksi tertahan.',
   safety:'Hentikan mesin sebelum memeriksa rotor atau membersihkan penumpukan. Periksa identitas ayakan sebelum memulai.',
   reference:'L.B. Bohle · Grinding and sieving',source:'https://www.lbbohle.com/pharma-machines-processes/grinding-sieving'},
  {id:'ibc',equipmentId:'mixer_ibc',area:pilot,exhibit:'mixing',device:'ibc',name:'IBC Bin Blender',at:[-28,0,-16.6],scale:.67,replaces:'ibc-blender.glb',parts:mixParts(false),
   principle:'Bin terkunci pada lengan penggerak. Putaran menukar posisi partikel tanpa impeller internal.',
   practice:'Bandingkan distribusi tiga zona setelah mengganti jumlah putaran. Coba satu kondisi setiap kali.',
   safety:'Bin harus terkunci dan pagar tertutup. Bila pelindung atau pengunci gagal, hentikan dan periksa posisi bongkar.',
   reference:'GEA · IBC blenders',source:'https://www.gea.com/en/products/product-handling-systems/contained-materials-handling-systems/ibc-blenders/'},
  {id:'v-blender',equipmentId:'mixer_v',area:pilot,exhibit:'mixing',device:'v-blender',name:'V-Blender',at:[-28,0,-16.6],scale:.67,replaces:'ibc-blender.glb',parts:mixParts(true),
   principle:'Dua kaki tabung V membagi dan menggabungkan material selama putaran. Amati pola jatuh melalui potongan model.',
   practice:'Bandingkan bahan berukuran serupa dan berbeda. Catat kondisi yang menghasilkan distribusi kurang seragam.',
   safety:'Tutup kedua sisi dan periksa pelindung. Tunggu posisi bongkar sebelum membuka keluaran.',
   reference:'ROSS · V Blender',source:'https://www.mixers.com/products/tumble-blenders/v-blenders/'},
  {id:'drum',equipmentId:'mixer_drum',area:pilot,exhibit:'mixing',device:'drum',name:'Drum mixer',at:[-28,0,-16.6],scale:.67,replaces:'ibc-blender.glb',parts:mixParts(false),
   principle:'Drum berputar membawa bed melewati sisi yang terangkat dan zona jatuh. Pengisian dan putaran memengaruhi distribusi.',
   practice:'Amati bed sebelum dan sesudah putaran. Bandingkan pembacaan tiga zona dengan satu perubahan setelan.',
   safety:'Periksa penutup dan penguncian drum. Tunggu posisi bongkar sebelum membuka wadah.',
   reference:'SERVOLIFT · Drum Blenders',source:'https://www.servolift.de/en/products/blenders/drum-blenders'},
  {id:'press',equipmentId:'tablet_press',area:pilot,exhibit:'tabletting',name:'Mesin tablet rotary',at:[-28,0,-25.8],scale:.68,replaces:'press-body.glb',
   parts:tabletPressParts.map(p=>part(p.name,p.label,p.use,p.target)),
   principle:'Granul masuk dari hopper. Turret membawa die dan punch melewati pengisian, prakompresi, kompresi utama dan ejeksi.',
   practice:'Amati rol dan punch dari sudut berbeda. Buka pelindung saat berhenti lalu buktikan motor menolak START sebelum pelindung ditutup.',
   safety:'Periksa pelindung dan hentikan putaran sebelum memeriksa ruang turret. IPC tablet tersedia pada latihan S07.',
   reference:'Fette Compacting · Tablet presses',source:'https://www.fette-compacting.com/en/production-solutions/tablet-presses/i-series'},
  {id:'capsule',equipmentId:'capsule_filler',area:pilot,exhibit:'capsule',name:'Pembanding pengisi kapsul rotary',at:[-28,0,-25.8],scale:.65,replaces:'press-body.glb',parts:[
    part('Hopper cangkang','Shell hopper','Memasok cangkang tertutup ke turret.',[-.91,2.50,.02]),
    part('Hopper bahan','Powder hopper','Memasok serbuk atau pelet ke mekanisme dosis.',[.44,2.43,.01]),
    part('Meja putar','Turret','Memindahkan cangkang melewati pemisahan, pengisian dan penutupan.',[-.22,1.26,.31]),
    part('Pemisah hasil','Reject sorting','Mengalihkan kapsul latihan berdasarkan pemeriksaan massa.',[1.13,.91,.76]),
   ],principle:'Turret memindahkan cangkang melalui stasiun pemisahan, pengisian, penutupan dan pemilahan.',
   practice:'Jalankan dua pengaturan takaran dengan cangkang yang sama. Bandingkan keluaran yang dialihkan. Gunakan aktivitas S08 untuk alur semiotomatis.',
   safety:'Pastikan identitas cangkang dan bahan. Jangan membuka pelindung saat turret bergerak.',
   reference:'Syntegon · GKF capsule filling',source:'https://www.syntegon.com/solutions/pharma/capsule-filling-machines/gkf-selection-series/'},
  {id:'film',equipmentId:'coating_pan',area:pilot,exhibit:'coating',name:'Mesin salut film',at:[-28,0,-25.8],scale:.64,replaces:'press-body.glb',
   parts:machinePracticeProfiles.coating.parts.map((p,i)=>part(p.name,
    ['Perforated pan','Mixing baffles','Spray lance','Inspection door','Solution tank','Air inlet','Exhaust'][i],p.use,p.point)),
   principle:'Pan berlubang membalik tablet. Semprotan membasahi bed sementara aliran udara mengeringkan lapisan.',
   practice:'Ubah satu setelan semprotan atau putaran. Bandingkan cakupan yang terlihat dan tanda pengeringan pada model.',
   safety:'Periksa tangki larutan, pompa, guard dan aliran udara. Hentikan semprotan ketika proses gagal mengering.',
   reference:'L.B. Bohle · Film Coater BFC',source:'https://www.lbbohle.com/pharma-machines-processes/pharma-tablet-coating-systems/filmcoater-bfc'},
  {id:'hardness',equipmentId:'hardness',area:testing,exhibit:'physical-testing',device:'hardness',name:'Penguji kekerasan tablet',at:[4.5,0,-10],scale:.78,replaces:'hardness.glb',parts:[
    part('Rahang penekan','Moving jaw','Bertemu tablet dan meneruskan gaya sampai tablet retak.',[-.38,1.58,.36]),
    part('Dudukan tablet','Sample stage','Menjaga tablet pada orientasi pengujian.',[.03,1.51,.40]),
    part('Layar gaya','Force display','Menampilkan gaya pecah setelah siklus selesai.',[.10,1.34,.60]),
   ],principle:'Rahang bergerak menekan satu unit. Gaya pecah dibaca setelah tablet retak.',
   practice:'Masukkan tablet baru, jalankan rahang, dan amati keadaan sebelum serta setelah pecah.',
   safety:'Periksa orientasi tablet. Catat hasil asli dan tahan investigasi bila pembacaan meragukan.',
   reference:'USP · Tablet Breaking Force',source:'https://doi.usp.org/USPNF/USPNF_M99937_02_01.html'},
  {id:'friability',equipmentId:'friability',area:testing,exhibit:'physical-testing',device:'friability',name:'Friabilator tablet',at:[5.9,0,-10],scale:.76,replaces:'friability.glb',parts:[
    part('Drum uji','Friability drum','Membawa tablet berulang untuk mensimulasikan abrasi dan benturan.',[0,1.70,.46]),
    part('Bilah angkat','Lifting baffle','Mengangkat tablet sebelum tablet jatuh kembali.',[-.22,1.75,.63]),
    part('Penutup drum','Drum lid','Menahan sampel di dalam drum selama putaran.',[.28,1.70,.69]),
   ],principle:'Drum dan bilah mengangkat lalu menjatuhkan tablet. Kehilangan massa diukur melalui penimbangan sebelum dan sesudah.',
   practice:'Masukkan sampel dan amati putaran serta jatuhnya tablet. Gunakan catatan latihan untuk membandingkan kehilangan massa.',
   safety:'Pastikan drum ditutup. Tunggu putaran berhenti sebelum mengeluarkan sampel.',
   reference:'SOTAX · Physical testing',source:sotax},
  {id:'disintegration',equipmentId:'disintegration',area:testing,exhibit:'physical-testing',device:'disintegration',name:'Penguji waktu hancur',at:[7.3,0,-10],scale:.76,replaces:'disintegration.glb',parts:[
    part('Rak tabung','Basket rack','Membawa tabung sampel naik-turun di dalam medium.',[0,1.79,.36]),
    part('Gelas medium','Media beaker','Menampung medium tempat rak bergerak.',[-.02,1.48,.41]),
    part('Batang penggerak','Drive shaft','Meneruskan langkah vertikal dan mengangkat rak saat berhenti.',[0,2.05,.33]),
   ],principle:'Rak menggerakkan tablet di dalam medium. Periksa kondisi tablet secara fisik terhadap definisi hancur metode.',
   practice:'Buktikan rak naik-turun saat START. Hentikan dan periksa posisi rak serta keadaan tablet.',
   safety:'Periksa media dan susunan rak sebelum menghidupkan. Jangan mengambil tabung saat rak bergerak.',
   reference:'SOTAX · Physical testing',source:sotax},
  {id:'dissolution',equipmentId:'dissolution',area:testing,exhibit:'dissolution',name:'Penguji disolusi dayung',at:[8.8,0,-10],scale:.75,replaces:'dissolution.glb',parts:[
    part('Bejana disolusi','Dissolution vessel','Menampung medium untuk setiap unit uji.',[-.40,1.55,.40]),
    part('Dayung','Paddle shaft','Mengatur pengadukan medium di sekitar tablet.',[.17,1.87,.35]),
    part('Penangas air','Water bath','Mendukung kestabilan temperatur bejana.',[.03,1.33,.51]),
   ],principle:'Dayung mengaduk medium secara terkendali. Profil dibentuk dari titik sampel terhadap waktu.',
   practice:'Jalankan dayung dan amati tablet di bejana. Gunakan aktivitas S12 untuk mencocokkan sampel dan menghitung profil.',
   safety:'Periksa posisi dayung, media dan penangas sebelum mulai. Catat waktu pengambilan dan identitas bejana.',
   reference:'USP · Dissolution',source:'https://doi.usp.org/USPNF/USPNF_M99470_03_03.html'},
  {id:'hplc',equipmentId:'hplc',area:testing,exhibit:'hplc',name:'Kromatografi cair HPLC',at:[7.85,0,-12.05],scale:.64,parts:[
    part('Autosampler','Autosampler','Mengambil volume injeksi dari vial latihan.',[-.25,1.67,.42]),
    part('Pompa dan aliran','Pump and solvent line','Mendorong fase gerak menuju injektor dan kolom.',[-.69,1.45,.44]),
    part('Kolom','Analytical column','Memisahkan komponen berdasarkan interaksi fase diam dan fase gerak.',[-.42,1.99,.43]),
    part('Kromatogram','Chromatogram monitor','Menampilkan respons detektor terhadap waktu.',[.68,1.94,.38]),
   ],principle:'Pompa mengalirkan fase gerak. Setelah injeksi, kolom memisahkan komponen yang terbaca sebagai puncak.',
   practice:'Siapkan aliran, pasang vial, tutup autosampler, lalu ikuti sinyal saat kromatogram terbentuk.',
   safety:'Samakan identitas vial dan dokumen kerja. Jika aliran belum siap, jangan melewati interlock.',
   reference:'Agilent · High Performance Autosampler',source:'https://www.agilent.com/cs/library/usermanuals/Public/G1367-90014_HiP-ALS_USR_EN.pdf'},
  {id:'uvvis',equipmentId:'uvvis',area:testing,exhibit:'uv-vis',name:'Spektrofotometer UV–Vis',at:[4.65,0,-12.05],scale:.68,parts:[
    part('Kompartemen','Sample compartment','Menempatkan kuvet pada jalur optik sambil membatasi cahaya luar.',[.15,1.79,.41]),
    part('Dudukan kuvet','Cuvette holder','Menahan kuvet dengan orientasi optik yang tetap.',[.10,1.66,.41]),
    part('Layar absorbansi','Absorbance display','Menampilkan sinyal relatif terhadap blanko latihan.',[-.48,1.55,.60]),
   ],principle:'Sinar melewati kuvet. Intensitas relatif terhadap blanko digunakan untuk membaca absorbansi.',
   practice:'Nolkan instrumen dengan blanko terlebih dahulu, lalu ganti kuvet dengan sampel latihan dan amati sinyal.',
   safety:'Cocokkan blanko dan kuvet. Periksa kebersihan serta orientasi kuvet sebelum mengulang pembacaan.',
   reference:'Agilent · Cary 60 UV–Vis',source:'https://www.agilent.com/library/brochures/5990-7789EN_Cary_60_UV-Vis_Brochure.pdf'},
];

export function equipmentForArea(area: string) {
  return equipment.filter(station => station.area === area);
}
