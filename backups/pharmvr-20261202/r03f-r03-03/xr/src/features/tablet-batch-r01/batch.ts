import { useRef, useState } from 'react';
import { apiFetch } from '../../core/config/runtime';
import { apiClient } from '../../services/api/apiClient';

export const tabletBatchBuildEnabled = import.meta.env.VITE_PHVR_TABLET_BATCH === 'true';

export type Role = 'packing' | 'warehouse' | 'qc' | 'qa';
type Status = 'PLANNING' | 'IN_TRANSFER' | 'FG_QUARANTINE' | 'HOLD' | 'QC_PASSED' | 'QC_FAILED' | 'FG_RELEASED' | 'DISPATCHED' | 'REJECTED';
export type BatchSummary = { batch: string; lot: string; bpr: string; revision: number; status: Status; accepted_cartons: number; next_stage: string|null };
export type BatchIndex = { enabled: boolean; role?: Role; batches: BatchSummary[] };
export type BatchDetail = BatchSummary & {
  scope: string;
  quality: {failure: {revision: number; method_reference?: string; sample_reference?: string}|null; investigation: number|null; permit: number|null};
  history: {revision: number; role: Role; kind: string; record: Record<string,unknown>; at: string}[];
};

type BatchAction =
  { kind: 'RECEIVE' | 'DISPATCH'; reference: string; documents_checked: true; count: number };

type ApiEnvelope<T> = { success?: boolean; data?: T; message?: string };

export async function batchRequest<T>(endpoint: string, document?: object) {
  const credential = apiClient.getToken();
  const identity = apiClient.getAccountContext();
  if (!credential) throw new Error('Masuk dengan akun yang diberi peran batch.');
  const response = await apiFetch('/tablet-batch' + endpoint, {
    method: document ? 'POST' : 'GET',
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + credential, Accept: 'application/json', 'Content-Type': 'application/json' },
    ...(document ? { body: JSON.stringify(document) } : {}),
  });
  const body = await response.json().catch(() => null) as ApiEnvelope<T> | null;
  if (apiClient.getAccountContext() !== identity || apiClient.getToken() !== credential) {
    throw new Error('Akun berubah. Buka ulang panel batch.');
  }
  if (!response.ok || !body?.success || !body.data) {
    throw new Error(body?.message || 'Server belum mengonfirmasi transaksi. Muat ulang batch atau ulangi tindakan yang sama.');
  }
  return body.data;
}

export function publishTabletBatch(id: string, document: object) {
  return batchRequest<BatchSummary>('/' + encodeURIComponent(id) + '/bpr', document);
}

const STATUS: Record<Status, string> = {
  PLANNING: 'Dokumen dan produksi',
  IN_TRANSFER: 'Dalam serah terima', FG_QUARANTINE: 'FG Karantina', HOLD: 'Ditahan QA', QC_PASSED: 'QC lulus',
  QC_FAILED: 'QC gagal', FG_RELEASED: 'Diluluskan QA', DISPATCHED: 'Terkirim', REJECTED: 'Ditolak QA',
};

export function tabletBatchLabel(status: Status) {
  return STATUS[status];
}

export function useTabletBatch() {
  const [index, setIndex] = useState<BatchIndex>();
  const [selectedId, setSelectedId] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const active = useRef(false);
  const retry = useRef<{ key: string; id: string }>();
  const selected = index?.batches.find(batch => batch.batch === selectedId) ?? index?.batches[0];

  const run = async (action: () => Promise<void>) => {
    if (active.current) return;
    active.current = true;
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Transaksi belum terkonfirmasi. Periksa koneksi dan muat ulang.');
    } finally {
      active.current = false;
      setBusy(false);
    }
  };

  const refresh = () => run(async () => {
    const snapshot = await batchRequest<BatchIndex>('');
    setIndex(snapshot);
    if (!snapshot.enabled) {
      setMessage('Akun ini belum mendapat peran batch terhubung pada latihan lokal.');
    }
  });

  const send = (action: BatchAction) => {
    if (!selected || !index?.enabled) return;
    const key = JSON.stringify([selected.batch, selected.revision, action]);
    if (retry.current?.key !== key) retry.current = { key, id: crypto.randomUUID() };
    const commandId = retry.current.id;
    return run(async () => {
      const snapshot = await batchRequest<BatchSummary>('/' + encodeURIComponent(selected.batch) + '/commands', {
        ...action, command_id: commandId, expected_revision: selected.revision, lot: selected.lot, bpr: selected.bpr,
      });
      setIndex(current => current ? { ...current, batches: current.batches.map(batch => batch.batch === snapshot.batch ? snapshot : batch) } : current);
      setMessage('Tersimpan di server · revisi ' + snapshot.revision + ' · ' + tabletBatchLabel(snapshot.status));
      retry.current = undefined;
    });
  };

  return { role: index?.role, batches: index?.batches ?? [], selected, setSelectedId, refresh, send, message, busy };
}
