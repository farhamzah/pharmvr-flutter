import {useEffect} from 'react';

export function useLobbyDialogFocus(open:boolean,selector:string){
  useEffect(()=>{
    if(!open)return;
    const dialog=document.querySelector<HTMLElement>(selector);
    if(!dialog)return;
    const controls=()=>Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),summary,[tabindex]:not([tabindex="-1"])')).filter(element=>element.getClientRects().length>0&&!element.closest('[hidden],[inert]'));
    const first=()=>controls()[0];
    const key=(event:KeyboardEvent)=>{
      if(event.key!=='Tab')return;
      const items=controls(),start=items[0],end=items[items.length-1],current=document.activeElement;
      if(!start){event.preventDefault();return;}
      if(!dialog.contains(current)||(event.shiftKey?current===start:current===end)){
        event.preventDefault();(event.shiftKey?end:start).focus();
      }
    };
    const focus=()=>{if(!dialog.contains(document.activeElement))first()?.focus();};
    focus();document.addEventListener('keydown',key);document.addEventListener('focusin',focus);
    return()=>{document.removeEventListener('keydown',key);document.removeEventListener('focusin',focus);};
  },[open,selector]);
}

export function LobbyControlHelp(){
  return <div className="lobby-control-help">
    <p><strong>Pilih.</strong> Klik atau sentuh tombol. Pada Quest, arahkan ray dan tekan trigger. Pada gaze, tahan pandangan sampai cincin penuh; alihkan pandangan untuk membatalkan.</p>
    <p><strong>Pindah dan kembali.</strong> Pilih tujuan dari panel. Untuk menjelajah, gunakan WASD atau joystick; drag layar untuk melihat. Teleport hanya menuju titik yang aman.</p>
    <p><strong>Keyboard.</strong> Gunakan Tab untuk menuju Tampilan 3D sebelum bergerak. Saat fokus ada di panel, tombol panah menggulir panel dan tidak menggerakkan pemain.</p>
    <p><strong>Jeda.</strong> Tombol Jeda atau Esc menghentikan tampilan latihan. Pilih Lanjutkan untuk kembali. Waktu sesi resmi tetap mengikuti server.</p>
    <p>Beristirahat bila tidak nyaman. Latihan kontrol ini tidak menilai pengetahuan atau keterampilan farmasi.</p>
  </div>;
}
