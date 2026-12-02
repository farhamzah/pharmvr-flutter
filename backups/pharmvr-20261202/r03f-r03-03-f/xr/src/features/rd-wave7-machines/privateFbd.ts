import type { GalleryRun } from '../learning-gallery-r01/galleryEquipment';
import type { XYZ } from './catalogue';

export const fluidBedModelOrigin: XYZ = [0, 0, 0];
export const fluidBedFilterPart = 3;
export const trolleyOffset: XYZ = [0, 0, .67];
export const fluidBedPartPoints: readonly XYZ[] = [
  [-.18,.46,-.14],[-.42,1.109,.08],[-.42,1.51,.20],[-.42,2.18,.065],
  [-.42,.97,.215],[-.16,2.735,-.26],
];

// Coordinates belong to this teaching model, with y measured from the machine floor.
export const fluidBedAirRoute: [XYZ[], XYZ[]] = [
  [
    [.32,.46,-.16],[-.11,.46,-.21],[-.42,.52,-.12],[-.42,.685,0],
    [-.42,1.11,0],[-.42,1.52,0],[-.42,2.18,0],
  ],
  [
    [-.42,2.18,0],[-.42,2.625,0],[-.42,2.71,-.11],[-.31,2.735,-.26],[.08,2.735,-.26],[.20,2.60,-.27],[.20,1.85,-.27],
  ],
];

export function fluidBedMovingPart(point: XYZ, index: number): XYZ {
  if (index !== 1 && index !== 4) return point;
  return point.map((coordinate, axis) =>
    coordinate + trolleyOffset[axis]) as XYZ;
}

export function fluidBedAirStatus(run: GalleryRun, paused: boolean) {
  const flowing = run.powered && run.running && !run.filterShaking && run.granulation?.phase === 'drying';
  return {
    flowing,
    advancing: flowing && !paused,
    label: paused ? 'Dijeda' : run.filterShaking ? 'Berhenti · filter dibersihkan' : flowing ? 'Mengalir melalui bed' : 'Berhenti',
  };
}

export function fluidBedNextCheck(run: GalleryRun) {
  if (!run.powered) return 'Periksa kesiapan alat lalu nyalakan daya.';
  if (run.filterShaking) return 'Pembersihan filter sedang berlangsung. Tunggu sebelum menjalankan blower atau mengambil produk.';
  if (run.running) return 'Lihat granul terangkat, lalu ikuti penurunan kadar air. Hentikan bila bed gagal terangkat dan periksa distribusi aliran serta muatan.';
  switch (run.granulation?.phase) {
    case 'finished':
      return run.guardClosed
        ? 'Target kadar air simulasi tercapai. Tarik troli setelah pengeringan selesai sebelum mengambil granul kering.'
        : 'Troli sudah keluar. Ambil granul kering dan catat hasilnya.';
    case 'collected':
      return 'Granul kering sudah diambil. Catat hasil dan bandingkan dengan muatan awal.';
    case 'loaded':
      return run.guardClosed
        ? 'Wadah terkunci. Periksa distributor dan filter sebelum menjalankan blower.'
        : 'Granul basah sudah dimuat. Pasang dan kunci kembali wadah sebelum menjalankan blower.';
    case 'drying':
      return 'Pengeringan dihentikan. Wadah tetap terkunci. Periksa bed yang mengendap dan kondisi filter sebelum melanjutkan.';
    default:
      return run.guardClosed
        ? 'Tarik troli untuk membuka akses pengisian granul.'
        : 'Cocokkan jumlah granul basah, lalu muat wadah pada troli.';
  }
}
