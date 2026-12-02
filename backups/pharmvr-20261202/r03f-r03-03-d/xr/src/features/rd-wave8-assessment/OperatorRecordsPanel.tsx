import { useEffect, useRef, useState, type FormEvent } from 'react';
import { SceneSpatialPanel, type SpatialAction } from '../../components/scene-ui/SceneSpatialPanel';
import { requestOperatorRecords, validAnswer, type OperatorField, type OperatorRecord,
  type OperatorRecords, type RecordValue, type RecordValues } from './operatorRecords';
import './operator-records.css';

type Props = {
  trialId: string; caseId: string; spatial: boolean; disabled: boolean; editable: boolean;
  onPause?: () => void; onExit?: () => void;
};
const letterSets = ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVWXYZ', '01234', '56789', '.,-/%'];

function labelFor(field: OperatorField, value: RecordValue | undefined): string {
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  if (field.type === 'select' || field.type === 'multi') {
    const ids = Array.isArray(value) ? value : [value];
    return ids.map(id => field.options.find(option => option.id === id)?.label ?? '').join(', ');
  }
  return typeof value === 'string' ? value : '';
}

function toggle(value: RecordValue | undefined, id: string): string[] {
  const selected = Array.isArray(value) ? value : [];
  if (selected.includes(id)) return selected.filter(item => item !== id);
  return selected.length >= 8 ? selected : [...selected, id];
}

function ResponseField({ field, value, change }: {
  field: OperatorField; value?: RecordValue; change: (value: RecordValue) => void;
}) {
  if (field.type === 'multi') {
    const selected = Array.isArray(value) ? value : [];
    return <fieldset className="w9-record-multiple">
      <legend>{field.label}</legend>
      {field.options.map(option => {
        const order = selected.indexOf(option.id);
        return <label key={option.id}>
          <input type="checkbox" checked={order >= 0} onChange={() => change(toggle(value, option.id))} />
          {option.label}{order >= 0 && ' (' + (order + 1) + ')'}
        </label>;
      })}
    </fieldset>;
  }
  if (field.type === 'text') {
    return <label>{field.label}<textarea aria-label={field.label} rows={3} maxLength={1000} value={typeof value === 'string' ? value : ''}
      onChange={event => change(event.target.value)} /></label>;
  }
  if (field.type === 'boolean') {
    return <label>{field.label}<select aria-label={field.label} value={typeof value === 'boolean' ? String(value) : ''}
      onChange={event => { if (event.target.value) change(event.target.value === 'true'); }}>
      <option value="" disabled>Pilih</option><option value="true">Ya</option><option value="false">Tidak</option>
    </select></label>;
  }
  if (field.type !== 'select') return null;
  return <label>{field.label}<select aria-label={field.label} value={typeof value === 'string' ? value : ''}
    onChange={event => change(event.target.value)}>
    <option value="" disabled>Pilih</option>
    {field.options.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
  </select></label>;
}

function RecordForm({ record, values, disabled, editable, save, change }: {
  record: OperatorRecord; values: RecordValues; disabled: boolean; editable: boolean;
  save: (id: string) => void; change: (id: string, field: string, value: RecordValue) => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(record.id);
  }
  return <details className="w9-record-item" data-record-id={record.id} data-record-saved={record.submitted}>
    <summary>{record.criterion_id + ' · ' + record.title}
      {record.correction_required ? ' · Periksa ulang' : record.submitted ? ' · Tersimpan' : ''}</summary>
    {record.correction_required && <p role="status">Label belum cocok. Periksa dokumen penerimaan dan pilih ulang.</p>}
    {record.submitted && !record.correction_required || !editable
      ? record.values && <dl className="w6-reading-list">
        {record.fields.map(field => <div key={field.id}><dt>{field.label}</dt>
          <dd>{labelFor(field, record.values?.[field.id])}</dd></div>)}
      </dl>
      : <form onSubmit={submit} aria-label={record.title}>
        <fieldset disabled={disabled}>
          {record.fields.map(field => <ResponseField key={field.id} field={field} value={values[field.id]}
            change={value => change(record.id, field.id, value)} />)}
          <button disabled={!record.fields.every(field => validAnswer(field, values[field.id]))} type="submit">
            {record.correction_required ? 'Periksa ulang label' : 'Simpan catatan'}
          </button>
        </fieldset>
      </form>}
  </details>;
}

export default function OperatorRecordsPanel({ trialId, caseId, spatial, disabled, editable, onPause, onExit }: Props) {
  const [packet, setPacket] = useState<OperatorRecords>();
  const [drafts, setDrafts] = useState<Record<string, RecordValues>>({});
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [position, setPosition] = useState(0);
  const [keyboard, setKeyboard] = useState<string>();
  const [showReadings, setShowReadings] = useState(false);
  const [reading, setReading] = useState<string>();
  const active = useRef<AbortController | null>(null);
  const alive = useRef(false);
  const scope = { trialId, caseId };

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      active.current?.abort();
      active.current = null;
    };
  }, []);

  function change(id: string, field: string, value: RecordValue) {
    setDrafts(current => ({ ...current, [id]: { ...current[id], [field]: value } }));
  }

  async function sync(recordId?: string) {
    if (disabled || active.current) return;
    const target = recordId && packet?.records.find(record => record.id === recordId);
    const values = recordId ? drafts[recordId] ?? {} : {};
    if (recordId && (!target || target.submitted && !target.correction_required || uncertain || !editable
      || !target.fields.every(field => validAnswer(field, values[field.id])))) return;
    const controller = new AbortController();
    active.current = controller;
    const deadline = window.setTimeout(() => controller.abort('deadline'), 20000);
    setBusy(true);
    setStatus('');
    try {
      const next = await requestOperatorRecords(scope, controller.signal,
        recordId && packet ? {
          event_id: crypto.randomUUID(), revision: packet.revision, record_id: recordId,
          values: Object.fromEntries(Object.entries(values).map(([id, value]) =>
            [id, typeof value === 'string' ? value.trim() : value])),
        } : undefined);
      if (!alive.current || controller.signal.aborted) return;
      if (recordId && (!packet || next.revision <= packet.revision
        || !next.records.some(record => record.id === recordId && record.submitted))) throw new Error();
      setPacket(next);
      setUncertain(false);
      if (recordId) {
        const saved = next.records.find(record => record.id === recordId);
        setStatus(saved?.correction_required ? 'Label belum cocok. Periksa dokumen penerimaan.'
          : 'Catatan tersimpan pada percobaan ini.');
        setDrafts(current => ({ ...current, [recordId]: {} }));
        if (!saved?.correction_required) openRecord(null);
      } else if (!next.available) setStatus('Catatan belum tersedia untuk percobaan ini.');
    } catch {
      if (!alive.current || active.current !== controller) return;
      if (recordId) setUncertain(true);
      setStatus(recordId ? 'Penyimpanan belum terkonfirmasi. Periksa status sebelum mencoba lagi.'
        : 'Catatan operator belum dapat dibaca.');
    } finally {
      window.clearTimeout(deadline);
      if (active.current === controller) {
        active.current = null;
        if (alive.current) setBusy(false);
      }
    }
  }

  function openRecord(id: string | null) {
    setSelected(id);
    setPosition(0);
    setKeyboard(undefined);
    setShowReadings(false);
    setReading(undefined);
  }

  if (!spatial) {
    return <section className="w6-activity-card w9-operator-records" aria-label="Catatan operator">
      <h3>Catatan operator</h3>
      {!packet && <button type="button" disabled={busy || disabled} onClick={() => { void sync(); }}>Buka catatan operator</button>}
      {uncertain && <button type="button" disabled={busy || disabled} onClick={() => { void sync(); }}>Periksa status</button>}
      {busy && <p role="status">Memeriksa catatan…</p>}
      {status && <p role="status">{status}</p>}
      {packet?.observations.length ? <details><summary>Dokumen dan pembacaan percobaan</summary>
        <dl className="w6-reading-list">{packet.observations.map(item =>
          <div key={item.id}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>
      </details> : null}
      {packet?.records.map(record => <RecordForm key={record.id} record={record} values={drafts[record.id] ?? {}}
        disabled={disabled || busy || uncertain} editable={editable} change={change} save={id => { void sync(id); }} />)}
    </section>;
  }

  const actions: SpatialAction[] = [];
  const canClick = !disabled && !busy;
  const add = (id: string, label: string, run: () => void, cannot = false) => {
    actions.push({ id, label, run, disabled: !canClick || cannot });
  };
  const record = packet?.records.find(item => item.id === selected);
  const field = record?.fields[position];
  const locked = record?.submitted && !record.correction_required;
  const values = locked ? record.values ?? {} : (record && drafts[record.id]) ?? {};
  const response = field ? values[field.id] : undefined;
  const observation = packet?.observations.find(item => item.id === reading);
  let detail = busy ? 'Memeriksa catatan…' : status;
  if (!show) {
    add('show', 'Catatan operator', () => { setShow(true); if (!packet) void sync(); });
    if (onPause) add('pause', 'Jeda', onPause);
    if (onExit) add('exit', 'Keluar', onExit);
  } else if (!packet || uncertain) {
    add('read', 'Periksa status', () => { void sync(); });
  } else if (showReadings) {
    add('record-list', 'Kembali ke catatan', () => { setShowReadings(false); setReading(undefined); });
    if (observation) {
      detail = observation.label + ' · ' + observation.value;
      add('reading-list', 'Semua pembacaan', () => setReading(undefined));
    } else {
      packet.observations.forEach(item => add('reading-' + item.id, item.label, () => setReading(item.id)));
    }
  } else if (record && field) {
    detail = [field.label, (position + 1) + '/' + record.fields.length,
      record.correction_required ? 'Periksa ulang label' : '', labelFor(field, response).slice(-155)].filter(Boolean).join(' · ');
    const write = (value: RecordValue) => change(record.id, field.id, value);
    add('list', 'Kembali ke daftar', () => openRecord(null));
    if (position > 0) add('previous', 'Bagian sebelumnya', () => { setPosition(position - 1); setKeyboard(undefined); });
    if (position < record.fields.length - 1) {
      add('following', 'Bagian berikutnya', () => { setPosition(position + 1); setKeyboard(undefined); });
    } else if (editable && !locked) {
      add('save', record.correction_required ? 'Periksa ulang label' : 'Simpan catatan', () => { void sync(record.id); },
        !record.fields.every(item => validAnswer(item, values[item.id])));
    }
    if (editable && !locked) {
      switch (field.type) {
        case 'boolean':
          add('yes', 'Ya', () => write(true));
          add('no', 'Tidak', () => write(false));
          break;
        case 'select':
          field.options.forEach(option => add('option-' + option.id, option.label, () => write(option.id)));
          break;
        case 'multi':
          field.options.forEach(option => add('option-' + option.id, option.label, () => write(toggle(response, option.id))));
          break;
        case 'text': {
          const line = typeof response === 'string' ? response : '';
          add('space', 'Spasi', () => write(line + ' '), line.length >= 1000);
          add('erase', 'Hapus huruf', () => write(line.slice(0, -1)), !line);
          if (keyboard) {
            add('letters', 'Kelompok huruf', () => setKeyboard(undefined));
            Array.from(keyboard).forEach((letter, index) =>
              add('key-' + index, letter, () => write(line + letter), line.length >= 1000));
          } else {
            letterSets.forEach((letters, index) => add('keys-' + index, letters, () => setKeyboard(letters)));
          }
          break;
        }
      }
    }
  } else {
    if (packet.observations.length) add('readings', 'Dokumen dan pembacaan', () => setShowReadings(true));
    packet.records.forEach(item => add('record-' + item.id,
      item.title + (item.correction_required ? ' · Periksa ulang' : item.submitted ? ' · Tersimpan' : ''), () => openRecord(item.id)));
  }
  return <SceneSpatialPanel id="w9-operator-records" title={record?.title ?? 'Catatan operator'}
    modal={show} beside={!show} holdAnchor text={detail} actions={actions}
    pageResetKey={[show, record?.id, position, keyboard, showReadings, reading].join(':')}
    onClose={show ? () => { setShow(false); openRecord(null); } : undefined} />;
}
