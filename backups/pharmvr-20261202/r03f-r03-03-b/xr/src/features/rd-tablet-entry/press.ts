export const pressName = 'Mesin Cetak Tablet';

export const learningChoices = {
  Explorer: {label:'Kenali Mesin', description:'Mengenal bagian mesin dan fungsinya.', page:'explore'},
  Training: {label:'Belajar Terpandu', description:'Pelajari cara menjalankan mesin langkah demi langkah bersama Vira.', page:'training'},
  Practice: {label:'Latihan Mandiri', description:'Coba jalankan mesin dan amati hasilnya sendiri.', page:'practice'},
  Assessment: {label:'Uji Kompetensi', description:'Kerjakan tugas untuk mengukur kemampuan Anda.', page:'assessment'},
} as const;

export function inPressReach(pose: {x: number; z: number}, position: readonly number[]) {
  const [x, z] = position;
  return Math.hypot(pose.x - x, pose.z - z) <= 4;
}
