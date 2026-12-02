import { useEffect, useState } from 'react';
import EquipmentScene from './EquipmentScene';
import { equipment, levelLabel, modeLabel, type EquipmentId, type LearningMode, type Level, type Parameter } from './catalog';
import { applyAction, equipmentEvidence, newRun, type EquipmentAction } from './process';
import partCatalog from './parts.json';
import './equipment.css';

type Parts = Record<string, { name: string; purpose: string }>;
const machineParts = partCatalog.machines as Record<string, { parts: Parts }>;
const phaseLabels = {
  setup: 'Pemeriksaan alat', ready: 'Siap dijalankan', running: 'Proses berjalan', observed: 'Hasil teramati',
  collected: 'Hasil tercatat', filling: 'Pengisian mold', cooling: 'Pendinginan', ready_release: 'Siap diperiksa',
  complete: 'Percobaan selesai',
} as const;
const labels: Partial<Record<EquipmentAction['type'], string>> = {
  inspect: 'Inspeksi', set: 'Ubah parameter', prepare: 'Persiapan', start: 'Mulai proses', observe: 'Pengamatan',
  stop: 'Hentikan proses', collect: 'Ambil hasil', correct: 'Koreksi', fill: 'Pengisian rongga',
  cool: 'Mulai pendinginan', check_cooling: 'Pemeriksaan pendinginan', release: 'Lepas cetakan',
  submit: 'Pencatatan hasil', pause: 'Jeda', resume: 'Lanjut',
};
const statusLabels = { accepted: 'Tercatat', blocked: 'Tertahan', hold: 'HOLD', corrected: 'Dikoreksi' };
const parameterLabels = { airflow: 'Aliran udara simulasi', feed: 'Umpan simulasi', cooling: 'Pendinginan simulasi' };
const cavityLabels = { empty: 'Kosong', filled: 'Terisi', underfilled: 'Kurang isi' };

interface WorkbenchProps {
  initialEquipment?: EquipmentId;
  onExit?: () => void;
}

export default function Workbench({ initialEquipment = 'S11-FBC', onExit }: WorkbenchProps) {
  const [run, setRun] = useState(() => newRun(initialEquipment, 'training', 'normal'));
  const [hint, setHint] = useState(false);
  const [panel, setPanel] = useState<'control' | 'parts' | 'evidence'>('control');
  const spec = equipment[run.equipmentId];
  const parts = machineParts[spec.partKey].parts;
  const part = run.selectedPart ? parts[run.selectedPart] : null;
  const latest = run.events[run.events.length - 1];
  const mold = spec.kind === 'mold';
  const finished = run.phase === 'complete';
  const settingsLocked = run.events.length > 0 && !finished;
  const experimentalParameters: readonly Parameter[] = mold ? ['cooling'] : ['airflow', 'feed'];
  const dispatch = (action: EquipmentAction) => {
    if (action.type === 'inspect' && !parts[action.part]) return;
    setRun(current => applyAction(current, action));
  };
  const restart = (id = run.equipmentId, mode = run.mode, variant = run.variant) => {
    setRun(newRun(id, mode, variant));
    setPanel('control');
    setHint(false);
  };

  function exportEvidence() {
    const data = new Blob([JSON.stringify(equipmentEvidence(run), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${run.equipmentId}-bukti-sintetis.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  useEffect(() => {
    document.title = `${spec.title} · PharmVR P1`;
  }, [spec.title]);

  const primary = (type: EquipmentAction['type'], title: string, secondary = false) =>
    <button key={type} type="button" className={secondary ? 'secondary' : 'primary'}
      data-testid={'command-' + type} disabled={run.paused} onClick={() => dispatch({ type } as EquipmentAction)}>
      {title}
    </button>;

  return <main className="eq-app" data-testid="equipment-preview" data-phase={run.phase} data-paused={run.paused}>
    <header className="eq-header">
      <div className="eq-header-inner">
        <div className="eq-brand"><strong>PharmVR</strong><span>R&amp;D</span></div>
        <span className="eq-scope">Latihan lokal · Data sintetis</span>
        {onExit && <button className="secondary" onClick={onExit}>Kembali ke R&amp;D</button>}
      </div>
    </header>

    <div className="eq-shell">
      <nav aria-label="Skenario peralatan" className="eq-scenarios">
        {(Object.values(equipment)).map(item => <button key={item.id}
          aria-pressed={run.equipmentId === item.id} disabled={settingsLocked && run.equipmentId !== item.id}
          data-testid={'case-' + item.id} onClick={() => { if (run.equipmentId !== item.id) restart(item.id); }}>
          {item.title}
        </button>)}
      </nav>

      <section className="eq-title">
        <div><p>{spec.room} · Skala {spec.scale.toLowerCase()}</p><h1>{spec.title}</h1></div>
        <div className="eq-run-settings">
          <label>Mode<select aria-label="Mode" value={run.mode} disabled={settingsLocked}
            onChange={event => restart(run.equipmentId, event.target.value as LearningMode)}>
            {Object.entries(modeLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
          <label>Kasus<select aria-label="Kasus" value={run.variant} disabled={settingsLocked}
            onChange={event => restart(run.equipmentId, run.mode, event.target.value as EquipmentRunVariant)}>
            <option value="normal">Normal</option><option value="deviation">Penyimpangan</option>
          </select></label>
        </div>
      </section>

      <div className="eq-layout">
        <section className="eq-stage" aria-label="Peralatan interaktif 3D">
          <div className="eq-canvas"><EquipmentScene key={spec.id} spec={spec} run={run} parts={Object.keys(parts)}
            inspect={name => { dispatch({ type: 'inspect', part: name }); setPanel('parts'); }}
            fill={index => { dispatch({ type: 'fill', cavity: index }); setPanel('control'); }} /></div>
          <div className="eq-stage-top">
            <span className={run.hold ? 'eq-chip hold' : 'eq-chip'} data-testid="process-status">
              {run.paused ? 'Dijeda' : run.hold ? 'HOLD · ' + spec.faultLabel : phaseLabels[run.phase]}
            </span>
            <button type="button" className="eq-pause" data-testid="process-pause"
              onClick={() => dispatch({ type: run.paused ? 'resume' : 'pause' })}>{run.paused ? 'Lanjutkan' : 'Jeda'}</button>
          </div>
          <div className="eq-stage-foot">
            <span>Geser untuk memutar · Pilih bagian untuk fokus</span>
            {part && <strong>{part.name}</strong>}
          </div>
        </section>

        <section className="eq-panel" aria-label="Konsol dan bukti">
          <nav aria-label="Panel peralatan" className="eq-panel-tabs">
            <button aria-pressed={panel === 'control'} onClick={() => setPanel('control')}>Kontrol</button>
            <button aria-pressed={panel === 'parts'} onClick={() => setPanel('parts')}>Bagian alat</button>
            <button aria-pressed={panel === 'evidence'} onClick={() => setPanel('evidence')} data-testid="panel-evidence">Bukti</button>
          </nav>

          {panel === 'control' && <div className="eq-panel-body">
            <div className="eq-vira">
              <strong>Vira · {modeLabel[run.mode]}</strong>
              <p>{run.mode === 'training' ? spec.modeling : run.mode === 'assessment' ? spec.assessment :
                hint ? spec.coaching : 'Lakukan inspeksi dan jalankan percobaan. Bantuan tersedia bila diperlukan.'}</p>
              {run.mode === 'practice' && <button className="text-button" onClick={() => setHint(value => !value)}>
                {hint ? 'Sembunyikan petunjuk' : 'Minta petunjuk'}
              </button>}
            </div>

            <div className="eq-parameters">
              {experimentalParameters.map(parameter => <label key={parameter} className="eq-parameter">
                {parameterLabels[parameter]}
                <select aria-label={parameterLabels[parameter]} value={run.levels[parameter]} disabled={run.paused || finished}
                  onChange={event => dispatch({ type: 'set', parameter, value: event.target.value as Level })}>
                  {Object.entries(levelLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>)}
            </div>

            {mold && <div className="eq-mold">
              <div><strong>Rongga mold</strong><span>{run.cavities.filter(value => value === 'filled').length}/10 terisi</span></div>
              <div className="eq-cavities">
                {run.cavities.map((value, index) =>
                  <button key={index} type="button" className={'cavity ' + value}
                    aria-label={`Rongga ${index + 1} · ${cavityLabels[value]}`}
                    data-testid={`cavity-${index + 1}`}
                    disabled={run.phase !== 'filling' || run.paused || Boolean(run.hold) || value !== 'empty'}
                    onClick={() => dispatch({ type: 'fill', cavity: index })}>{String(index + 1).padStart(2, '0')}</button>)}
              </div>
            </div>}

            <div className="eq-actions">
              {settingsLocked && <button className="secondary" onClick={() => restart()}>Mulai percobaan baru</button>}
              {run.phase === 'setup' && <button className="secondary" onClick={() => setPanel('parts')}>Buka inspeksi alat</button>}
              {run.phase === 'setup' && primary('prepare', 'Konfirmasi kesiapan')}
              {run.hold && !mold && run.phase === 'running' && primary('stop', 'Hentikan alat')}
              {run.hold && <button className="secondary" onClick={() => setPanel('parts')}>Periksa bagian alat</button>}
              {run.hold && (mold || run.phase === 'ready') && primary('correct', 'Catat koreksi')}
              {!run.hold && run.phase === 'ready' && primary('start', mold ? 'Mulai pengisian' : spec.kind === 'coater' ? 'Aktifkan proses salut' : 'Mulai atomisasi')}
              {!run.hold && run.phase === 'running' && <>
                {primary('observe', 'Amati hasil proses')}{primary('stop', 'Hentikan alat', true)}
              </>}
              {!run.hold && run.phase === 'observed' && primary('collect', 'Ambil sampel hasil')}
              {!run.hold && run.phase === 'filling' && primary('cool', 'Mulai pendinginan')}
              {run.phase === 'cooling' && primary('check_cooling', 'Periksa kesiapan pelepasan')}
              {run.phase === 'ready_release' && primary('release', 'Lepas cetakan')}
            </div>

            {latest && latest.status !== 'accepted' && <div role="status" className="eq-alert" data-testid="process-feedback">
              {latest.status === 'corrected' ? 'Koreksi tercatat. Periksa kembali kondisi proses.' :
                latest.status === 'hold' ? 'Terjadi penyimpangan. Catat pemeriksaan sebelum melanjutkan.' :
                run.mode === 'assessment' ? 'Tindakan tertahan. Tinjau keadaan alat.' : latest.facts.reason}
            </div>}
            {(run.phase === 'collected' || finished) && <div className="eq-observation" data-testid="collected-result">
              <h2>{mold ? (run.equipmentId === 'S13-SUP' ? '10 unit torpedo dilepas' : '10 unit ovoid dilepas') :
                spec.kind === 'coater' ? 'Partikel bersalut diamati' : 'Serbuk tertampung'}</h2>
              <label>{spec.reflection}<textarea value={run.observation} disabled={run.paused || finished}
                onChange={event => dispatch({ type: 'note', value: event.target.value })} data-testid="observation" /></label>
              {!finished && primary('submit', 'Simpan pengamatan')}
              {finished && <button className="secondary" onClick={() => restart()}>Percobaan baru</button>}
            </div>}
          </div>}

          {panel === 'parts' && <div className="eq-panel-body">
            <h2>Inspeksi bagian</h2>
            <div className="eq-parts">{Object.entries(parts).map(([id, item]) =>
              <button key={id} type="button" aria-pressed={run.selectedPart === id} disabled={run.paused || finished}
                data-testid={'part-' + id} onClick={() => dispatch({ type: 'inspect', part: id })}>{item.name}</button>)}</div>
            {part && <div className="eq-description" data-testid="part-purpose"><h3>{part.name}</h3><p>{part.purpose}</p></div>}
            <button className="secondary" onClick={() => setPanel('control')}>Kembali ke kontrol</button>
          </div>}

          {panel === 'evidence' && <div className="eq-panel-body">
            <h2>Jejak percobaan</h2>
            <p className="eq-muted">Bukti pratinjau lokal · Belum dinilai</p>
            <ol className="eq-evidence">
              {run.events.map(item => <li key={item.sequence}>
                <strong>{labels[item.action] ?? item.action}</strong>
                <span>{statusLabels[item.status]}{item.correctionFor ? ` · Koreksi aktivitas ${item.correctionFor}` : ''}</span>
              </li>)}
            </ol>
            {run.events.length > 0 && <button className="secondary" onClick={exportEvidence}>Unduh bukti sintetis</button>}
          </div>}
        </section>
      </div>
      <footer className="eq-refs">
        <span>Rujukan mekanisme · Setelan simulasi masih draf</span>
        {spec.references.map(ref => <a key={ref.url} href={ref.url} target="_blank" rel="noreferrer">{ref.title}</a>)}
      </footer>
    </div>
  </main>;
}

type EquipmentRunVariant = ReturnType<typeof newRun>['variant'];
