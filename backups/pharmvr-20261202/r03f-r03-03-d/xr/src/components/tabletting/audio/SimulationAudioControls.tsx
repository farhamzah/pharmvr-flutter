import {useSimulationAudioStore} from '../../../stores/useSimulationAudioStore';
import {requestSimulationAudio} from './audioContract';
import './simulationAudio.css';
/** SimulationShell screen-space slot; immersive XR never mounts HTML shell. */
export function SimulationAudioControls(){
 const {volume,muted,setVolume,toggleMute,playback,outputRms}=useSimulationAudioStore();
 return <details data-shell-region="SimulationAudioControls" className="phvr-simulation-audio">
  <summary aria-label="Kontrol suara simulasi">Audio · {playback==='idle'?'Aktifkan':muted?'Senyap':`${Math.round(volume*100)}%`}</summary>
  <p role="status">{playback==='active'&&muted?'Audio siap · senyap':playback==='active'&&volume===0?'Audio siap · volume nol':({idle:'Klik Aktifkan suara',loading:'Memuat rekaman…',active:'Suara aktif',blocked:'Browser menahan suara — klik Aktifkan',error:'Rekaman gagal dimuat — coba lagi',unsupported:'Browser ini tidak mendukung audio'})[playback]}</p>
  <button type="button" onClick={()=>requestSimulationAudio()} disabled={playback==='loading'}>{playback==='active'?'Pulihkan audio':'Aktifkan suara'}</button>
  <button type="button" onClick={()=>requestSimulationAudio(true)} disabled={playback==='loading'||muted||volume===0}>Tes suara tablet</button>
  <meter min="0" max=".1" value={Math.min(.1,outputRms)} aria-label="Level keluaran audio"/>
  <button type="button" onClick={toggleMute} aria-pressed={muted} data-audio-action="mute">{muted?'Batalkan senyap':'Senyapkan suara'}</button>
  <label>Volume simulasi<input type="range" min="0" max="100" step="5" value={Math.round(volume*100)} aria-label="Volume simulasi" onChange={e=>setVolume(Number(e.target.value)/100)}/></label>
 </details>;
}
