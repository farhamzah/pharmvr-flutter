import type {Mode} from '../tablet-b03/trial';

export function pilotGuidance(mode:Mode,area:string){
  if(mode==='Assessment')return 'Gunakan kontrol untuk membuka atau menutup pelindung, menjeda tampilan, atau keluar dari alat. Jika akses tidak aman, hentikan percobaan. Catat sendiri pengamatan, alasan keputusan dan refleksi.';
  if(area==='testing')return mode==='Training'?'Pilih instrumen dan buka Demonstrasi Vira. Cocokkan identitas sampel dan revisi metode sebelum menggunakan alikuot.':mode==='Practice'?'Periksa satuan dan asal pembacaan. Bandingkan percobaan dengan metode yang sama dan tulis alasan Anda.':'Periksa bagian alat, mekanisme pengukuran dan lokasi sampling di ruang 05.';
  if(mode==='Explorer')return 'Pilih alat untuk memeriksa bagian, posisi kerja dan gerak mekanismenya. Gunakan cutaway untuk melihat komponen internal.';
  if(mode==='Practice')return 'Tinjau tujuan trial dan sumber bahan di ELN. Bandingkan pengamatan dengan dugaan Anda dan catat perubahan yang perlu diuji lagi.';
  return area==='reception'?'Pilih proyek yang sedang Anda pelajari. Nyatakan satu pertanyaan trial dan identitas sumber bahan sebelum menuju zona kerja.':'Periksa identitas bahan, kondisi alat dan akses kerja. Jalankan langkah proses sambil mengamati keadaan bahan, lalu hubungkan hasil dan catatan ke lot yang digunakan.';
}
