import {PremiumActionButton} from '../../navigation/PremiumTouchControls';
import {useBrowserFullscreen} from '../../scene-ui/useBrowserFullscreen';
export function LobbyFullscreenButton(){
 const f=useBrowserFullscreen();
 return <><PremiumActionButton onAction={f.toggle} disabled={f.busy||(!f.supported&&!f.active)} aria-pressed={f.active} aria-describedby="lobby-fullscreen-note">
  {f.busy?'Mengubah tampilan…':f.active?'Keluar layar penuh':'Layar penuh'}
 </PremiumActionButton><p id="lobby-fullscreen-note" role={f.message?'status':undefined}>{f.message||(!f.supported?'Layar penuh halaman tidak tersedia pada browser ini. Gunakan menu layar penuh browser jika tersedia.':'Gunakan tombol ini untuk masuk atau keluar layar penuh. Esc juga dapat digunakan untuk keluar.')}</p></>;
}
