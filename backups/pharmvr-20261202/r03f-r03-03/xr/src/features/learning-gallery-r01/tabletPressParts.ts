import {EXHIBITS} from './content';

type Point = [number, number, number];
type Part = {id: string; name: string; label: string; use: string; look: string; phase: string; angle: readonly [number,number]; target: Point; marker: Point};

export const tabletPressExhibit = EXHIBITS.find(item => item.id === 'tabletting')!;
export const tabletPressMount = {
  position: [0, .22, -.25] as Point,
  benchScale: .94,
  machineScale: .9,
};

// Targets are in the existing press-body and live-turret model coordinates.
export const tabletPressParts = [
  {id:'hopper', name:'Hopper (corong bahan)', label:'Hopper',
    use:'Menampung granul atau serbuk dan menyalurkannya ke feeder.',
    phase:'Pengisian', look:'Perhatikan mulut yang lebar dan saluran bawah yang menyempit menuju feeder.', angle:[0.3,0.35],
    target:[-.55, 2.77, -.32], marker:[-1.48, 2.87, 1.05]},
  {id:'feeder', name:'Feeder (pengumpan)', label:'Feeder',
    use:'Mendistribusikan bahan dari hopper ke lubang die saat turret berputar.',
    phase:'Pengisian', look:'Tampilan terbuka memperlihatkan roda pengumpan yang membantu meratakan aliran bahan.', angle:[0.7,0.35],
    target:[-.55, 1.84, -.32], marker:[-1.48, 2.46, 1.06]},
  {id:'turret', name:'Turret (meja putar)', label:'Turret',
    use:'Membawa die dan pasangan punch melewati pengisian, kompresi, dan pengeluaran tablet.',
    phase:'Satu putaran proses', look:'Lihat deret lubang pada meja putar dan pemandu punch di atas serta di bawahnya.', angle:[0.48,0.37],
    target:[0, 1.76, .76], marker:[-1.48, 2.05, 1.07]},
  {id:'die', name:'Die (cetakan tablet)', label:'Die',
    use:'Lubangnya menampung bahan saat dikompresi dan menentukan bentuk sisi tablet.',
    phase:'Pembentukan tablet', look:'Lihat lubang tembus pada silinder cetakan. Dinding lubang membentuk keliling tablet.', angle:[0.63,0.31],
    target:[-.118, 1.79, .67], marker:[-1.48, 1.64, 1.08]},
  {id:'lower', name:'Punch bawah (penekan bawah)', label:'Punch bawah',
    use:'Membentuk dasar rongga die saat pengisian, menopang bahan saat kompresi, lalu naik untuk mengeluarkan tablet.',
    phase:'Pengisian dan pengeluaran', look:'Perhatikan ujung cetak yang menghadap ke atas. Ujung ini menyangga bahan di dalam die.', angle:[0.06,0.42],
    target:[0, 1.46, .68], marker:[-1.48, 1.23, 1.09]},
  {id:'upper', name:'Punch atas (penekan atas)', label:'Punch atas',
    use:'Turun ke dalam die dan menekan bahan dengan bantuan punch bawah hingga tablet terbentuk.',
    phase:'Kompresi', look:'Ujung cetak menghadap ke bawah. Kepala yang lebar di atas menerima gaya dari rol.', angle:[0.07,-0.37],
    target:[0, 2.04, .68], marker:[1.48, 2.87, 1.05]},
  {id:'pre', name:'Rol prakompresi', label:'Prakompresi',
    use:'Memberi tekanan awal melalui punch untuk merapatkan bahan dan mengurangi udara sebelum kompresi utama.',
    phase:'Prakompresi', look:'Amati roda baja berdiameter kecil. Rol atas dan bawah bekerja pada kepala punch di tahap awal.', angle:[.07,.24],
    target:[-.27, 2.31, .69], marker:[1.48, 2.46, 1.06]},
  {id:'main', name:'Rol kompresi utama', label:'Kompresi utama',
    use:'Meneruskan gaya utama ke punch untuk memadatkan bahan di dalam die.',
    phase:'Kompresi utama', look:'Amati roda baja berdiameter lebih besar. Pasangan rol bekerja pada punch untuk membentuk tablet di dalam die.', angle:[.07,.24],
    target:[.28, 2.27, .71], marker:[1.48, 2.05, 1.07]},
  {id:'ejection', name:'Bilah pengarah tablet', label:'Pengarah tablet',
    use:'Mengarahkan tablet yang telah didorong keluar oleh punch bawah ke saluran keluaran.',
    phase:'Pengeluaran tablet', look:'Perhatikan ujung bilah yang tipis. Ujung ini menyentuh sisi tablet di atas meja putar.', angle:[0.46,0.44],
    target:[.89, 1.90, -.19], marker:[1.48, 1.64, 1.08]},
  {id:'guard', name:'Pintu pelindung', label:'Pelindung',
    use:'Membatasi kontak operator dengan bagian bergerak sambil memungkinkan pengamatan melalui kaca.',
    phase:'Perlindungan operator', look:'Lihat kaca, pegangan, dan engsel yang memungkinkan operator mengamati area turret.', angle:[0.13,-0.35],
    target:[.49, 1.47, .97], marker:[1.48, 1.23, 1.09]},
] as const satisfies readonly Part[];

export type TabletPressPartId = typeof tabletPressParts[number]['id'];
export type TabletPressInspection = TabletPressPartId | 'overview';
export type PressPartView={yaw:number;pitch:number};
export const pressPartOrientations=[
 {id:'left',label:'Putar kiri',symbol:'←',yaw:-.52,pitch:0},
 {id:'right',label:'Putar kanan',symbol:'→',yaw:.52,pitch:0},
 {id:'higher',label:'Lihat dari atas',symbol:'↑',yaw:0,pitch:.33},
 {id:'lower',label:'Lihat dari bawah',symbol:'↓',yaw:0,pitch:-.33},
 {id:'reset',label:'Atur ulang sudut',symbol:'Awal',yaw:0,pitch:0},
] as const;
export type PressPartTurn=typeof pressPartOrientations[number]['id'];

// Both roller pairs use the same reference height so their relative size stays visible.
export const tabletPressDisplay={center:[0,1.88,.38] as Point,span:1.89,rollerReferenceHeight:.74};

export function turnPressPart(view:PressPartView,turn:PressPartTurn):PressPartView{
 if(turn==='reset')return {yaw:0,pitch:0};
 const {yaw,pitch}=pressPartOrientations.find(item=>item.id===turn)!;
 return {yaw:view.yaw+yaw,pitch:Math.max(-.82,Math.min(.72,view.pitch+pitch))};
}

export function tabletPressPart(id: TabletPressInspection) {
  return tabletPressParts.find(part => part.id === id);
}

export function tabletPressPose(inspection:TabletPressInspection, portrait:boolean, landscape:boolean) {
  const whole=inspection==='overview';
  const target = whole?[0,1.94,1.04]:tabletPressDisplay.center;
  const scale = tabletPressMount.benchScale * tabletPressMount.machineScale;
  const [mountX,mountY,mountZ]=tabletPressMount.position;
  const [x,y,z]=tabletPressExhibit.position;
  const worldX=x+mountX+target[0]*scale,worldY=y+mountY+target[1]*scale,worldZ=z+mountZ+target[2]*scale;
  const distance=whole?4.25:portrait?3.37:landscape?3.44:3.74;
  const camera:Point=[worldX,worldY+.10,worldZ+distance];
  const dx=portrait?0:whole?landscape?.9:.83:landscape?1.02:.81;
  const dy=-.10-(portrait?(whole?.62:1.40):0);
  return {position:camera,yaw:Math.atan2(-dx,distance),pitch:Math.atan2(dy,Math.hypot(dx,distance))};
}
