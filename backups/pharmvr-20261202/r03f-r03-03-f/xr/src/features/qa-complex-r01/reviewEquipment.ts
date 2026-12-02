import type {Area} from './layout';

export type EquipmentId = 'scanner' | 'recorder' | 'calibrator' | 'reader';
export type Operation = 'power' | 'select' | 'scan' | 'play' | 'previous' | 'next' | 'zero' | 'measure';
type Button = {id: Operation; label: string; disabled?: boolean; active?: boolean};
type Equipment = {title: string; instruction: string; room: Area};

export const equipment: Record<EquipmentId, Equipment> = {
  scanner:{title:'Pemindai dokumen',instruction:'Pilih salinan SOP dan pindai untuk membaca identitas dan status versi.',room:'documents'},
  recorder:{title:'Perekam tren FBD',instruction:'Putar rekaman atau maju per kejadian. Bandingkan waktu gangguan dengan catatan BMR.',room:'deviation'},
  calibrator:{title:'Kalibrator tekanan diferensial',instruction:'Nyalakan, atur titik nol, lalu bandingkan pembacaan contoh dengan referensi demonstrasi.',room:'validation'},
  reader:{title:'Pemindai label kemasan',instruction:'Pilih contoh leaflet atau karton. Pindai kode dan bandingkan dengan rekaman bahan kemas.',room:'audit'},
};

export function equipmentIn(room: Area) {
  return (Object.keys(equipment) as EquipmentId[]).find(id=>equipment[id].room===room);
}

export type EquipmentState = {
  scanner:{powered:boolean; sample:0|1; read:boolean};
  recorder:{playing:boolean; index:number};
  calibrator:{powered:boolean; zeroed:boolean; read:boolean};
  reader:{powered:boolean; sample:0|1; read:boolean};
};

export function initialEquipment(): EquipmentState {
  return {
    scanner:{powered:false,sample:0,read:false},
    recorder:{playing:false,index:0},
    calibrator:{powered:false,zeroed:false,read:false},
    reader:{powered:false,sample:0,read:false},
  };
}

export const recorderFrames = [
  {time:'Sebelum 10.14',label:'Awal segmen rekaman',description:'Bandingkan catatan waktu produksi dengan log Engineering.',level:'Referensi visual'},
  {time:'10.14',label:'Gangguan mulai tercatat',description:'Aliran udara dicatat di bawah rentang proses latihan.',level:'Di bawah rentang'},
  {time:'10.14–10.22',label:'Delapan menit terdampak',description:'Hubungkan interval dengan rekaman bets dan investigasi dampak proses.',level:'Di bawah rentang'},
  {time:'10.22',label:'Batas akhir interval tercatat',description:'Penyebab dan dampak pada bets belum terverifikasi.',level:'Tinjau bukti lanjutan'},
] as const;

export function operateEquipment(state: EquipmentState, id: EquipmentId, action: Operation): EquipmentState {
  if (id === 'scanner' || id === 'reader') {
    const item = state[id];
    if (action === 'power') return {...state,[id]:{...item,powered:!item.powered,read:false}};
    if (!item.powered) return state;
    if (action === 'select') return {...state,[id]:{...item,sample:item.sample===0?1:0,read:false}};
    if (action === 'scan') return {...state,[id]:{...item,read:true}};
    return state;
  }
  if (id === 'calibrator') {
    const item = state.calibrator;
    if (action === 'power') return {...state,calibrator:{powered:!item.powered,zeroed:false,read:false}};
    if (item.powered && action === 'zero') return {...state,calibrator:{...item,zeroed:true,read:false}};
    if (item.powered && item.zeroed && action === 'measure') return {...state,calibrator:{...item,read:true}};
    return state;
  }
  const item = state.recorder;
  const last = recorderFrames.length - 1;
  if (action === 'play') return {...state,recorder:item.playing?{...item,playing:false}:{index:item.index===last?0:item.index,playing:true}};
  if (action === 'previous' && item.index > 0) return {...state,recorder:{playing:false,index:item.index-1}};
  if (action === 'next' && item.index < last) {
    const index = item.index + 1;
    return {...state,recorder:{index,playing:item.playing && index<last}};
  }
  return state;
}

export function equipmentButtons(state: EquipmentState, id: EquipmentId): Button[] {
  if (id === 'recorder') return [
    {id:'play',label:state.recorder.playing?'Jeda rekaman':'Putar rekaman',active:state.recorder.playing},
    {id:'previous',label:'Kejadian sebelumnya',disabled:state.recorder.index===0},
    {id:'next',label:'Kejadian berikutnya',disabled:state.recorder.index===recorderFrames.length-1},
  ];
  const item = state[id];
  const power: Button = {id:'power',label:item.powered?'Matikan alat':'Nyalakan alat',active:item.powered};
  if (id === 'calibrator') return [
    power,
    {id:'zero',label:'Atur titik nol',disabled:!state.calibrator.powered,active:state.calibrator.zeroed},
    {id:'measure',label:'Ambil pembacaan',disabled:!state.calibrator.zeroed},
  ];
  const names = id === 'scanner'?['SOP 02','SOP 01']:['leaflet','karton'];
  return [
    power,
    {id:'select',label:'Pilih '+names[state[id].sample===0?1:0],disabled:!item.powered},
    {id:'scan',label:id==='scanner'?'Pindai dokumen':'Pindai label',disabled:!item.powered},
  ];
}

export function equipmentReading(state: EquipmentState, id: EquipmentId) {
  if (id === 'recorder') {
    const frame=recorderFrames[state.recorder.index];
    return {title:frame.time, value:frame.level, details:frame.label+'. '+frame.description};
  }
  const item=state[id];
  if (!item.powered) return {title:'Daya mati',value:'—',details:'Nyalakan alat untuk memulai demonstrasi.'};
  if (id === 'scanner') {
    const name = state.scanner.sample===0?'SOP 02':'SOP 01';
    return state.scanner.read
      ? {title:'Identitas dokumen terbaca',value:name+' · '+(state.scanner.sample===0?'Berlaku pada kasus':'Historis'),details:'Cocokkan hasil pindai dengan daftar dokumen untuk mencatat penelaahan.'}
      : {title:'Salinan dipilih',value:name,details:'Masukkan salinan dan pilih Pindai dokumen.'};
  }
  if (id === 'reader') {
    const name=state.reader.sample===0?'Leaflet':'Karton';
    return state.reader.read
      ? {title:'Label contoh terbaca',value:name+' · '+(state.reader.sample===0?'SIM-LF-01':'SIM-KT-01'),details:'Identitas terbaca. Rekaman hitung ulang masih perlu diperiksa.'}
      : {title:'Label siap dipindai',value:name,details:'Arahkan pembaca ke barcode pada label contoh.'};
  }
  if (state.calibrator.read) return {title:'Pembacaan demonstrasi',value:'49 Pa · Referensi 50 Pa',details:'Angka latihan ini membantu membandingkan indikasi dengan referensi. Sertifikat dan bukti kualifikasi tetap perlu ditelusuri.'};
  return state.calibrator.zeroed
    ? {title:'Titik nol siap',value:'0 Pa',details:'Ambil pembacaan untuk membandingkan dengan referensi latihan.'}
    : {title:'Siap diatur',value:'— Pa',details:'Atur titik nol sebelum mengambil pembacaan.'};
}
