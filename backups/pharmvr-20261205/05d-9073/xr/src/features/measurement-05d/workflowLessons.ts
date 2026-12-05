import type {Lesson, Stage} from '../mechanism-05c/types';

const step = (id:string, title:string, observe:string, why:string):Stage => ({id,title,observe,why});

export const workflowLessons:Record<'intake'|'lims',Lesson> = {
  intake:{
    name:'Penerimaan sampel',
    stages:[
      step('overview','Dari wadah ke permintaan uji','Ikuti satu wadah dari sisi penerimaan ke pemindaian dan baki keputusan.','Petugas harus dapat menelusuri sampel dari lot asal sampai ke metode dan jumlah yang diminta.'),
      step('source','Temukan alokasi asal','Wadah membawa label. Kartu di sebelahnya menggambarkan permintaan uji dari sumber yang dipilih.','Lot asal, induk dan ID alikuot memiliki makna berbeda. ID alikuot menunjukkan wadah yang akan diterima.'),
      step('scan','Pindai label wadah','Pembaca menyorot label. Hasil pindai dan permintaan ditampilkan berdampingan untuk diperiksa.','Pemindaian membantu menyalin data. Penerimaan tetap membutuhkan verifikasi identitas dan kondisi.'),
      step('verify','Cocokkan label dan permintaan','Bandingkan ID, lot, kondisi, jumlah, tujuan dan revisi metode.','Kesalahan satu identitas dapat mengaitkan hasil yang benar ke sampel yang keliru. Gunakan satuan massa atau jumlah unit sesuai label.'),
      step('receive','Pisahkan diterima dan ditahan','Ikuti wadah ke baki diterima atau baki tahan sesuai hasil pemeriksaan.','Penerimaan yang cocok menyimpan identitas asal. Penahanan menyimpan alasan sehingga percobaan penerimaan dapat ditelusuri.'),
      step('issue','Keluarkan bagian untuk diuji','Wadah asal tetap memiliki kartu. Bagian yang dikeluarkan mendapat kartu pengujian terpisah.','Penerimaan dan penggunaan merupakan tindakan berbeda. Penggunaan mengurangi saldo dan mencatat jumlah serta ID uji.'),
      step('result','Bandingkan keputusan penerimaan','Bandingkan alur label yang cocok dengan alur label berbeda. Periksa baki dan rekaman yang menyertainya.','Jika ditahan, petugas memeriksa alasan dan mengulang verifikasi terhadap sumber yang benar sebelum menguji.'),
    ],
    normal:'Contoh label cocok. Wadah masuk ke baki diterima. Bagian untuk pengujian baru dikeluarkan melalui tindakan berikutnya.',
    deviation:'Contoh identitas tidak cocok. Wadah masuk ke baki tahan. Alasan disimpan bersama percobaan verifikasi dan alikuot belum diterbitkan untuk diuji.',
    modelNote:'Peragaan memakai wadah dan kartu contoh. Gunakan buku kerja untuk memeriksa lot, alikuot dan riwayat yang tercatat pada konteks Anda.'
  },
  lims:{
    name:'LIMS · Telaah hasil',
    stages:[
      step('overview','Dari sampel ke telaah','Ikuti kartu sampel, percobaan awal, pengujian ulang dan catatan telaah pada satu meja.','Identitas dan urutan rekaman membantu penelaah membedakan observasi, perhitungan dan kesimpulan.'),
      step('trace','Telusuri identitas','Temukan kartu asal sampel, metode dan ID percobaan di bawah rekaman pengujian.','Hasil dapat disandingkan bila identitas sumber, metode dan versinya cocok. Konteks latihan dan proses memiliki catatan sendiri.'),
      step('raw','Buka observasi sumber','Lembar data mentah muncul di bawah identitas pengujian. Periksa satuan dan asal setiap pembacaan.','Lembar latihan berversi dan catatan pengamatan operator memiliki asal data yang berbeda.'),
      step('result-initial','Periksa hasil awal','Hasil perhitungan dan interpretasi pengamat terhubung ke lembar data mentah yang sama.','Penelaah dapat menelusuri hasil ke masukan, satuan, metode dan ID pengujian asal.'),
      step('repeat','Bandingkan uji ulang','Lembar uji ulang ditempatkan di samping hasil awal. Keduanya membawa identitas percobaan tersendiri.','Pengujian ulang memerlukan pengeluaran bagian uji yang sah dan saldo yang sesuai. Hasil awal tetap tersedia.'),
      step('review','Tambahkan catatan telaah','Penelaah menambahkan catatan pada percobaan terpilih. Koreksi instrumen, bila pernah dilakukan, tetap ada di riwayat alat.','Catatan koreksi instrumen mencatat tindakan pemulihan. Catatan telaah menjelaskan pemeriksaan hasil tanpa menimpa data mentah.'),
      step('result','Baca riwayat menurut konteks','Bandingkan pengujian tunggal dengan kasus yang memerlukan penelusuran dan pengujian ulang.','Catatan perangkat dapat dibaca kembali pada konteksnya. Draf jurnal akun dan persetujuan ahli memiliki kewenangan berbeda.'),
    ],
    normal:'Contoh satu hasil awal dengan asal data, interpretasi dan catatan telaah yang tertaut.',
    deviation:'Contoh yang memerlukan tindak lanjut. Hasil awal dan pengujian ulang tetap berdampingan. Catatan penelaah menjelaskan alasan serta rekaman yang dibandingkan.',
    modelNote:'Alur ini memperagakan catatan dan kewenangan lokal. ID, hasil, pengujian ulang dan telaah aktual hanya tampil dari konteks buku kerja yang dipilih.'
  }
};
