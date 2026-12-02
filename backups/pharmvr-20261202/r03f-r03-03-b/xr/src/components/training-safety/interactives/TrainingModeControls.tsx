import { useState } from 'react';
import { useXR } from '@react-three/xr';
import { SceneSpatialPanel, type SpatialAction } from '../../scene-ui/SceneSpatialPanel';
import UnifiedInteractable from '../../navigation/UnifiedInteractable';
import { CanvasSign } from '../../lobby/AtriumPrimitives';
import { isPresentationPaused } from '../../../features/player-resume-r01/presentationPause';
import { useAppStore } from '../../../stores/useAppStore';
import {
  assessmentUnavailable, practiceActions, practiceCount, practiceHint, practiceTask, trainingModeLabels,
  type PracticeEvent, type PracticeState, type TrainingRoomMode,
} from './trainingRoomModes';

const modes = ['learn', 'practice', 'assessment'] as const;
const descriptions = {
  learn: 'Materi dan langkah berpanduan',
  practice: 'Tindakan mandiri dengan umpan balik',
  assessment: 'Periksa ketersediaan asesmen kinerja',
} satisfies Record<TrainingRoomMode, string>;

export type TrainingModeControlsProps = {
  mode: TrainingRoomMode;
  onModeChange: (mode: TrainingRoomMode) => boolean;
  practice: PracticeState;
  onPractice: (event: PracticeEvent) => void;
};

export function TrainingModeSelector({ mode, onModeChange, disabled }: Pick<TrainingModeControlsProps, 'mode' | 'onModeChange'> & { disabled: boolean }) {
  return <div className="training-mode-options" role="group" aria-label="Mode Ruang Orientasi">
    {modes.map(option => <button key={option} aria-pressed={mode === option} disabled={disabled}
      title={descriptions[option]} onClick={() => onModeChange(option)}>{trainingModeLabels[option]}</button>)}
  </div>;
}

export function TrainingPracticeTask({ practice, onPractice }: Pick<TrainingModeControlsProps, 'practice' | 'onPractice'>) {
  const complete = practice.completed === practiceCount;
  const hint = practiceHint(practice);
  return <>
    <p>{practiceTask}</p>
    <p>Tindakan selesai {practice.completed}/{practiceCount} · Belum dinilai</p>
    <div className="training-practice-feedback" role="status">
      {practice.feedback && <p>{practice.feedback}</p>}
      {hint && <p>{hint}</p>}
    </div>
    {!complete && <div className="training-practice-actions">
      {practiceActions.map(action => <button key={action.id} onClick={() => onPractice(action.id)}>{action.label}</button>)}
      <button onClick={() => onPractice('hint')} disabled={Boolean(hint)}>Lihat petunjuk</button>
    </div>}
    {(practice.completed > 0 || practice.feedback || hint) && <button onClick={() => onPractice('retry')}>Ulangi praktik</button>}
  </>;
}

export function TrainingSpatialModes({ mode, onModeChange, practice, onPractice }: TrainingModeControlsProps) {
  const { isPresenting } = useXR();
  const platform = useAppStore(state => state.platform);
  if (!isPresenting && platform !== 'cardboard') return null;
  return <TrainingSpatialModePanel mode={mode} onModeChange={onModeChange} practice={practice} onPractice={onPractice} />;
}

function TrainingSpatialModePanel({ mode, onModeChange, practice, onPractice }: TrainingModeControlsProps) {
  const [view, setView] = useState<'closed' | 'modes' | 'activity'>('closed');
  const open = () => {
    if (!document.hidden && !isPresentationPaused()) setView(mode === 'practice' ? 'activity' : 'modes');
  };
  const change = (option: TrainingRoomMode) => { if (onModeChange(option)) setView('activity'); };
  const action = (id: string, label: string, run: () => void): SpatialAction => ({ id, label, run });
  const selectMode = action('choose-mode', 'Pilih mode lain', () => setView('modes'));
  const retry = action('retry', 'Ulangi praktik', () => onPractice('retry'));
  const complete = practice.completed === practiceCount;
  const hint = practiceHint(practice);
  let title = trainingModeLabels[mode];
  let text = '';
  let actions: SpatialAction[] = [];
  if (view === 'modes') {
    title = 'Pilih mode orientasi';
    text = 'Belajar dengan panduan, berlatih mandiri, atau periksa ketersediaan asesmen.';
    actions = modes.map(option => action(option, trainingModeLabels[option], () => change(option)));
  } else if (mode === 'learn') {
    text = 'Buka poster CPOB di dinding kiri. Video dan checklist dapat dilanjutkan setelah kembali ke tampilan layar.';
    actions = [selectMode];
  } else if (mode === 'assessment') {
    title = 'Asesmen Kinerja';
    text = assessmentUnavailable;
    actions = [selectMode];
  } else {
    title = `Praktik Mandiri · ${practice.completed}/${practiceCount}`;
    text = hint || practice.feedback || practiceTask;
    actions = complete ? [retry, selectMode] : [
      ...practiceActions.map(option => action(`practice-${practice.completed}-${option.id}`, option.label, () => onPractice(option.id))),
      { ...action('hint', 'Lihat petunjuk', () => onPractice('hint')), disabled: Boolean(hint) },
      retry, selectMode,
    ];
  }
  if (view === 'closed') return <group position={[-3.76, 1.86, 4.63]} rotation={[0, Math.PI, 0]}>
    <UnifiedInteractable id="training-mode-station" label="Mode Training" type="button" onSelect={open}>
      {({ hovered }) => <CanvasSign text="Mode Training" sub={trainingModeLabels[mode]} width={1.18} height={.34}
        bg={hovered ? '#287d87' : '#164b58'} />}
    </UnifiedInteractable>
  </group>;
  return <SceneSpatialPanel id={`training-mode-${view}-${mode}`} title={title} text={text} actions={actions}
    modal onClose={() => setView('closed')} launcher={{ label: 'Mode Training', open, controls: [] }} />;
}
