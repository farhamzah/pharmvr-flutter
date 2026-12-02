import {useLayoutEffect, useRef, useState} from 'react';
import {Html} from '@react-three/drei';
import UnifiedInteractable from '../../components/navigation/UnifiedInteractable';
import {CanvasSign} from '../../components/lobby/AtriumPrimitives';
import {SceneSpatialPanel, type SpatialAction} from '../../components/scene-ui/SceneSpatialPanel';
import {useRequiredSceneDevices} from '../../components/scene-ui/SceneDeviceControls';
import {useLobbyDialogFocus} from '../../components/lobby/prototype/LobbyControlHelp';
import {learningChoices, pressName} from './press';
import {parts} from '../tablet-b03/equipment';
import type {Mode} from '../tablet-b03/trial';
import {rdCanInput, useRd} from '../rd-complex-r01/store';
import './pressEntry.css';

export type EntryStep = 'entry' | 'explore' | 'training' | 'practice' | 'assessment' | 'controls';
type Props = {
  step: Exclude<EntryStep, 'controls'>;
  navigate: (step: EntryStep) => void;
  mode: Mode;
  locked: boolean;
  assessed: boolean;
  spatial: boolean;
  part: string;
  focusPart: (part: string) => void;
  chooseMode: (mode: Mode) => void;
  close: () => void;
};

export default function PressEntry({step, navigate, mode, locked, assessed, spatial, part, focusPart, chooseMode, close}: Props) {
  const devices = useRequiredSceneDevices();
  const [help, setHelp] = useState(false);
  const panel = useRef<HTMLElement>(null);
  useLobbyDialogFocus(!spatial, '[data-press-entry]');
  useLayoutEffect(() => {
    setHelp(false);
    if (panel.current) {
      panel.current.scrollTop = 0;
      panel.current.querySelector<HTMLElement>('h2')?.focus({preventScroll:true});
    }
  }, [step]);

  const actions: (SpatialAction & {description?:string})[] = [];
  const action = (id: string, label: string, run: () => void, disabled = false, description?:string) => {
    actions.push({id, label, disabled, description, run: () => {
      const state = useRd.getState();
      if (rdCanInput() && state.panel === 'tablet-dev' && !state.hudOpen && !disabled) run();
    }});
  };
  const choose = (next: Mode, page: EntryStep) => {
    if (next !== 'Assessment' && (!locked || next === mode)) chooseMode(next);
    navigate(page);
  };
  const back = () => navigate('entry');
  let title = pressName;
  let text = locked ? 'Pilihan belajar mengikuti tugas atau lot yang sedang Anda gunakan.' : 'Apa yang ingin Anda pelajari?';
  if (step === 'entry') {
    for (const next of Object.keys(learningChoices) as Mode[]) {
      const item = learningChoices[next];
      action(item.page, item.label, () => choose(next, item.page), next !== 'Assessment' && locked && mode !== next, item.description);
    }
    if (spatial && !locked) text = 'PharmVR · Ruang 04. Apa yang ingin Anda pelajari?';
  } else if (step === 'explore') {
    title = learningChoices.Explorer.label;
    text = part === 'hopper' ? 'Corong bahan (hopper) berada di atas mesin. Corong menampung dan menyalurkan granul ke pengumpan.'
      : part === 'feeder' ? 'Pengumpan (feeder) menerima granul dari corong, lalu menyalurkannya ke lubang cetakan (die). Bagian yang dipilih ditandai pada mesin.'
      : 'Vira · Temukan corong di atas mesin. Pilih corong pada model atau pilih Corong bahan.';
    action('hopper', 'Corong bahan (hopper)', () => focusPart('hopper'));
    action('feeder', 'Pengumpan (feeder)', () => focusPart('feeder'));
    if (part && part!=='hopper' && part!=='feeder') text = 'Bagian yang dipilih · '+parts.xl[part as keyof typeof parts.xl]+'.';
    if (spatial) {
      const ordered=Object.keys(parts.xl);
      action('part', 'Bagian berikutnya', () => focusPart(ordered[(ordered.indexOf(part)+1)%ordered.length]));
    }
    action('whole', 'Lihat seluruh mesin', () => focusPart(''));
  } else if (step === 'training' || step === 'practice') {
    const training = step === 'training';
    title = training ? learningChoices.Training.label : learningChoices.Practice.label;
    text = training ? 'Vira · Mulai dari persiapan. Periksa sumber bahan dan status mesin pada panel kontrol.'
      : help ? 'Vira · Perhatikan hubungan setelan mesin, siklus, dan hasil pengamatan IPC Anda.'
      : 'Siapkan percobaan dan amati hasilnya. Anda dapat meminta bantuan Vira.';
    action('controls', 'Buka panel mesin', () => navigate('controls'));
    if (!training) action('help', help ? 'Tutup bantuan Vira' : 'Minta bantuan Vira', () => setHelp(!help));
  } else {
    title = learningChoices.Assessment.label;
    text = assessed ? 'Tugas Anda aktif. Status mesin, pengunci keselamatan dan kontrol perangkat tersedia.'
      : 'Buka tugas Uji Kompetensi dari akun mahasiswa untuk memulai. Akses mengikuti penugasan Anda.';
    if (assessed) action('resume', 'Kembali ke tugas aktif', close);
  }
  if (step !== 'entry') action('back', 'Kembali ke mesin', back);
  action('room', 'Kembali ke ruangan', close);
  if (spatial) return <SceneSpatialPanel key={step} id={'press-entry-' + step} title={title} text={text}
    actions={step==='entry'?[]:actions} modal beside holdAnchor launcher={{label:pressName, open:back, controls:[
      {id:'pause', label:'Jeda', run:() => devices.controls?.pause()},
      {id:'exit', label:devices.stereo.enabled?'Keluar Cardboard':'Keluar VR', run:() => {
        if (devices.stereo.enabled) devices.stereo.exit(); else void devices.session.exit();
      }},
    ]}}>
      {step==='entry'&&actions.map((a,i)=><UnifiedInteractable ui key={a.id} id={'press-entry-entry:'+a.id} label={a.label} onSelect={a.run} disabled={a.disabled}>
        {({hovered,gazeProgress})=><group position={[i===4?0:i%2===0?-.42:.42,i===4?-.78:.025-Math.floor(i/2)*.36,.02]}>
          <CanvasSign text={a.label} width={i===4?1.35:.79} height={.15} bg={a.disabled?'#566b69':hovered||gazeProgress>0?'#267f82':'#215b56'}/>
          {a.description&&<CanvasSign text={a.description} wrap width={.79} height={.18} position={[0,-.167,0]} bg="#e1ebe4" fg="#153f38"/>}
        </group>}
      </UnifiedInteractable>)}
    </SceneSpatialPanel>;
  return <Html wrapperClass="rd-host-overlay press-entry-layer" onOcclude={()=>{}} style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}>
    <section className="press-entry" data-press-entry={step} role="dialog" aria-modal="true" aria-labelledby="press-entry-title"
      ref={panel} onPointerDown={e => e.stopPropagation()} onPointerUp={e => e.stopPropagation()} onClick={e => e.stopPropagation()}
      onKeyDown={e => {if (e.key === 'Escape') {e.preventDefault(); e.stopPropagation(); close();}}}>
      <small>{step === 'entry' ? 'PharmVR · Ruang 04' : pressName}</small>
      <h2 id="press-entry-title" tabIndex={-1}>{title}</h2><p aria-live="polite">{text}</p>
      {step==='explore'&&<label className="press-parts">Fokus komponen<select value={part} onChange={e=>focusPart(e.target.value)}>
        <option value="">Mesin utuh</option>{Object.entries(parts.xl).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select></label>}
      <div className="press-actions">{actions.map(a => <button type="button" key={a.id} data-press-action={a.id}
        aria-pressed={a.id === 'hopper' || a.id === 'feeder' ? a.id === part : undefined}
        disabled={a.disabled} onClick={a.run}><strong>{a.label}</strong>{a.description&&<span className="press-description">{a.description}</span>}</button>)}</div>
    </section>
  </Html>;
}
