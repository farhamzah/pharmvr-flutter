
export const progressFields = [
  ['name', 'Mahasiswa / akun'],
  ['classroom', 'Kelas aktif'],
  ['module', 'Modul pembelajaran'],
  ['activity', 'Aktivitas VR / progres modul'],
  ['pretest', 'Pretest'],
  ['posttest', 'Posttest'],
  ['history', 'Ringkasan penyelesaian VR'],
  ['competency', 'Hasil belajar dan kompetensi'],
] as const;

export const progressSections = [
  { title: 'Akun dan aktivitas', fields: progressFields.slice(0,4) },
  { title: 'Penilaian dan penyelesaian', fields: progressFields.slice(4) },
] as const;

export type ProgressField=typeof progressFields[number][0];
export type ProgressSnapshot=Partial<Record<ProgressField,string>>;
export type ProgressView =
  | { status: 'idle' | 'loading' | 'sign_in' | 'unavailable' }
  | { status: 'restricted'; accountName?: string }
  | { status: 'ready'|'partial'; data: ProgressSnapshot; unavailableFields?:readonly ProgressField[]; technicalAccessExpiresAt?:number };

export const progressMessage:Record<ProgressView['status'],string> = {
  idle:'Buka monitor untuk melihat progres akun.',
  loading:'Memuat progres akun…',
  sign_in:'Masuk melalui Student Web untuk melihat progres akun.',
  restricted:'Data belajar memerlukan izin. Periksa akses di Student Web.',
  unavailable:'Progres belum dapat dimuat. Coba muat ulang.',
  ready:'Ringkasan akun',
  partial:'Sebagian data belum dapat dimuat. Data yang sudah diterima tetap ditampilkan.',
};
const emptyValues:Record<keyof ProgressSnapshot,string> = {
  name:'Belum ada nama akun',
  classroom:'Belum ada data kelas',
  module:'Belum ada sesi aktif',
  activity:'Belum ada aktivitas tercatat',
  pretest:'Belum ada hasil',
  posttest:'Belum ada hasil',
  history:'Belum ada penyelesaian tercatat',
  competency:'Belum ada skor',
};
const pendingValues:Record<Exclude<ProgressView['status'],'ready'|'partial'>,string> = {
  idle:'Belum diperiksa',
  loading:'Memuat…',
  sign_in:'Perlu masuk',
  restricted:'Akses diperlukan',
  unavailable:'Belum termuat',
};
export function progressValue(view:ProgressView,field:keyof ProgressSnapshot){
  if('data' in view)return view.data[field]??(view.unavailableFields?.includes(field)?'Belum termuat':emptyValues[field]);
  if(view.status==='restricted'&&field==='name'&&view.accountName)return view.accountName;
  return pendingValues[view.status];
}
