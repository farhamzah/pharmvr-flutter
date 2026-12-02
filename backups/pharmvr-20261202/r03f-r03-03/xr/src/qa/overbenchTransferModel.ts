import { H1_ITEMS, hygieneWalkable, type PointXZ } from '../components/hygiene/architecture/facilityLayout';
export type TransferPhase = 'IDLE'|'SEATED'|'OUTDOOR_STORED'|'PRODUCTION_ON'|'CONFIRM'|'LANDED'|'CANCELLED'|'ACCESS_REVIEW';
export type TransferAction = 'SIT'|'STORE_OUTDOOR'|'DON_PRODUCTION'|'REVIEW'|'CONFIRM_TRANSFER'|'CANCEL'|'RETURN'|'CONTINUE'|'ACCESS';
const bench=H1_ITEMS.B;
export const TRANSFER_LAYOUT=Object.freeze({
 bench:bench.center, seat:[bench.center[0]-.32,1.14,bench.center[2]-.02] as const,
 approach:{x:bench.center[0]-.32,z:bench.center[2]-.80},
 landing:{x:bench.center[0]-.32,z:bench.center[2]+.70},
 reach:.80, content:'CONTENT_VALIDATION_REQUIRED', official:false,
});
export function transferApproach(p:PointXZ){return p.z<bench.center[2]-.48&&hygieneWalkable(p.x,p.z)&&Math.hypot(p.x-TRANSFER_LAYOUT.approach.x,p.z-TRANSFER_LAYOUT.approach.z)<=TRANSFER_LAYOUT.reach;}
export const transferActive=(p:TransferPhase)=>['SEATED','OUTDOOR_STORED','PRODUCTION_ON','CONFIRM','ACCESS_REVIEW'].includes(p);
export function transferNext(phase:TransferPhase,action:TransferAction):TransferPhase {
 if(action==='CANCEL'&&transferActive(phase))return 'CANCELLED';
 if(action==='RETURN'&&phase==='LANDED')return 'CANCELLED';
 if(action==='CONTINUE'&&(phase==='LANDED'||phase==='CANCELLED'))return 'IDLE';
 if(action==='ACCESS'&&(phase==='IDLE'||phase==='CANCELLED'))return 'ACCESS_REVIEW';
 if(action==='SIT'&&(phase==='IDLE'||phase==='CANCELLED'))return 'SEATED';
 if(action==='STORE_OUTDOOR'&&phase==='SEATED')return 'OUTDOOR_STORED';
 if(action==='DON_PRODUCTION'&&phase==='OUTDOOR_STORED')return 'PRODUCTION_ON';
 if(action==='REVIEW'&&phase==='PRODUCTION_ON')return 'CONFIRM';
 if(action==='CONFIRM_TRANSFER'&&phase==='CONFIRM')return 'LANDED';
 return phase;
}
/** Confirmation is bound to this destination; it never grants an ordinary teleport exemption. */
export function transferLandingAllowed(p:PointXZ){return Math.hypot(p.x-TRANSFER_LAYOUT.landing.x,p.z-TRANSFER_LAYOUT.landing.z)<.001&&hygieneWalkable(p.x,p.z);}
export const TRANSFER_COPY:Record<TransferPhase,{title:string;body:string;action?:TransferAction;label?:string}>={
 IDLE:{title:'Overbench · prototype',body:'Dekati sisi luar bangku. Duduk hanya dimulai setelah Anda memilih.',action:'SIT',label:'Duduk di overbench'},
 SEATED:{title:'Duduk · ilustrasi alas kaki',body:'Model 3D memperlihatkan pelepasan dan penyimpanan sepatu luar. Ilustrasi ini belum menjadi SOP.',action:'STORE_OUTDOOR',label:'Peragakan simpan sepatu luar'},
 OUTDOOR_STORED:{title:'Sepatu luar · tersimpan pada ilustrasi',body:'Lihat sepatu produksi berpindah dari kompartemen ilustrasi ke penanda kaki. Tidak mencatat tugas resmi.',action:'DON_PRODUCTION',label:'Peragakan kenakan sepatu produksi'},
 PRODUCTION_ON:{title:'Ilustrasi selesai · tetap duduk',body:'Anda belum berpindah zona. Tinjau posisi berdiri sebelum melanjutkan.',action:'REVIEW',label:'Tinjau perpindahan'},
 CONFIRM:{title:'Konfirmasi pindah ke sisi bersih',body:'Pindah secara sukarela ke penanda berdiri di seberang bangku. Tidak perlu melompat atau memanjat. Tampilan layar diarahkan ke wastafel; arah kepala XR tetap mengikuti Anda.',action:'CONFIRM_TRANSFER',label:'Ya, pindahkan saya ke titik berdiri'},
 LANDED:{title:'Berada di sisi bersih · QA',body:'Lanjutkan menuju wastafel. Perpindahan ini tidak menyatakan Anda siap atau mengubah progres resmi.',action:'CONTINUE',label:'Lanjut jelajah ke wastafel'},
 CANCELLED:{title:'Kembali ke posisi awal',body:'Prototype dihentikan. Ilustrasi direset; tidak ada progres resmi yang disimpan.',action:'SIT',label:'Coba duduk lagi'},
 ACCESS_REVIEW:{title:'Evaluasi akses datar · belum tersedia',body:'Partisi tetap tertutup. Passage terkontrol, bantuan, ruang manuver dan pelepasan darurat masih perlu persetujuan. Gate terkunci tidak dianggap sebagai bukti egress aman.'},
};
