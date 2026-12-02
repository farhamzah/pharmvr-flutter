import type {Plan} from './schedule.js';
/** Educational PR contract. Authoritative calculation and authorization belong to Agent F. */
export type Mode = 'TRAINING' | 'PRACTICE' | 'ASSESSMENT';
export type MaterialType = 'RM' | 'PM';
export type Uom = 'kg' | 'pcs';
export type Quality = 'QUARANTINE' | 'RELEASED' | 'REJECTED';
export type Approval = 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REVISION_REQUIRED' | 'REJECTED' | 'CANCELLED';
export type Procurement = 'NOT_STARTED' | 'SENT_TO_PURCHASING' | 'PO_LINKED' | 'PARTIAL_DELIVERY' | 'RECEIVED';
export type Priority = 'NORMAL' | 'HIGH';
export type Action = 'CREATE_PR' | 'EDIT_PR' | 'SUBMIT_PR' | 'VIEW_PR' | 'RECORD_LEARNING';

export class PRProblem extends Error {
  constructor(public code: string, message: string, public field?: string, public status?: number) {
    super(message); this.name = 'PRProblem';
  }
}
export interface Lot {
  lot_id: string; material_code: string; quantity: number; allocated: number; uom: Uom;
  quality_status: Quality; expiry_date: string; warehouse_received: boolean;
}
export interface Material {
  material_code: string; material_name: string; material_type: MaterialType; uom: Uom;
  required_qty: number; safety_stock: number; min_order_qty: number; purchase_multiple: number;
  lead_time_days: number; need_by_date: string; operation: 'WEIGHING' | 'PRIMARY_PACKAGING' | 'SECONDARY_PACKAGING';
}
export interface PRLine {
  material_code: string; material_type: MaterialType; uom: Uom; requested_qty: number;
  required_qty: number; usable_released_unallocated_qty: number; shortage_qty: number;
}
export interface Trail {
  event: string; actor_role: string; actor_id: string; at: string; comment: string;
}
export interface Requisition {
  pr_id: string; pr_number: string; scenario_id: string; batch_id: string; requester_id: string;
  session_id: string; class_id: string; version: number; mode: Mode; approval_state: Approval;
  procurement_state: Procurement; need_by_date: string; priority: Priority; reason: string;
  created_at: string; updated_at: string; lines: PRLine[]; approval_trail: Trail[];
  po: null | { reference: string; eta: string; created_by_role: 'PURCHASING' };
  receipt: { status: 'NOT_RECEIVED' | 'PARTIAL' | 'RECEIVED'; received_qty: number; usable_received_qty: number; lot_id: string | null };
  qc_state: 'NOT_STARTED' | 'TESTING' | 'TESTED'; quality_status: Quality | 'NOT_RECEIVED';
}
export interface LearningEvent {
  client_event_id: string; event_type: string; event_time: string; user_id: string; role: string;
  class_id: string; scenario_id: string; batch_id: string; session_id: string; plan_version: number;
  mode: Mode; outcome: 'RECORDED' | 'BLOCKED'; outcome_ids: string[]; hint_used: boolean;
  authorization_result: 'ALLOWED' | 'DENIED'; resource_id: string | null; detail: string;
  evidence_source: 'LOCAL_SYNTHETIC_PREVIEW' | 'LARAVEL';
}
export interface Snapshot {
  source: 'LOCAL_SYNTHETIC_PREVIEW' | 'LARAVEL';
  contract: 'PHVR_PPIC_R02_PROPOSED_V1';
  context: { user_id: string; class_id: string; session_id: string; scenario_id: string; mode: Mode; role: string; authority_epoch: string };
  capabilities: Action[];
  order: { batch_id: 'SIM-TAB-001'; scenario_date: string; quantity_tablets: number; plan_version: number; batch_quality_status: Quality };
  materials: Material[]; lots: Lot[]; requisitions: Requisition[]; events: LearningEvent[];
  engineering: { resource: 'FBD-01'; status: 'MAINTENANCE'; start: string; end: string };
  reflection: string;
  plan: Plan;
}
export interface DraftInput {
  material_code: string; material_type: MaterialType; uom: Uom; requested_qty: number;
  need_by_date: string; priority: Priority; reason: string;
}
export interface Readiness {
  material: Material; physical_qty: number; usable_qty: number; excluded_qty: number;
  shortage_qty: number; open_pr_qty: number; new_request_qty: number; suggested_qty: number;
  rounding_qty: number; active_pr_ids: string[]; eta: string | null; ready: boolean;
}

const SCALE = 1000;
export const validDate = (s: unknown): s is string => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s)
  && Number.isFinite(Date.parse(s + 'T00:00:00Z')) && new Date(s + 'T00:00:00Z').toISOString().slice(0, 10) === s;
export function units(value: number, uom: Uom): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1e9
    || Math.abs(Math.round(value * SCALE) - value * SCALE) > 1e-5 || (uom === 'pcs' && !Number.isInteger(value))) {
    throw new PRProblem('INVALID_QUANTITY', 'Jumlah harus berupa angka sah; pcs harus bilangan bulat dan kg maksimal tiga desimal.', 'requested_qty');
  }
  return Math.round(value * SCALE);
}
export const quantity = (scaled: number) => scaled / SCALE;
export const clone = <T>(value: T): T => structuredClone(value);
export const active = (pr: Requisition) => !['REJECTED', 'CANCELLED'].includes(pr.approval_state);

export function readiness(snapshot: Snapshot, code: string): Readiness {
  const material = snapshot.materials.find(m => m.material_code === code);
  if (!material) throw new PRProblem('NOT_IN_BOM', 'Material tidak ada dalam BOM latihan.', 'material_code');
  const lots = snapshot.lots.filter(l => l.material_code === code);
  let physical = 0, usable = 0;
  for (const lot of lots) {
    if (lot.uom !== material.uom) throw new PRProblem('STOCK_UOM_MISMATCH', 'Satuan stok tidak cocok dengan BOM. Minta koreksi sumber data.');
    const qty = units(lot.quantity, lot.uom), allocated = units(lot.allocated, lot.uom);
    if (allocated > qty || !validDate(lot.expiry_date)) throw new PRProblem('INVALID_STOCK', 'Data stok atau tanggal kedaluwarsa tidak sah.');
    if (lot.warehouse_received) physical += qty;
    // Eligibility is checked at the operation's need date, not merely the date the PR is drafted.
    if (lot.warehouse_received && lot.quality_status === 'RELEASED' && lot.expiry_date >= material.need_by_date) usable += qty - allocated;
  }
  const gross = units(material.required_qty, material.uom) + units(material.safety_stock, material.uom);
  const shortage = Math.max(0, gross - usable);
  const prs = snapshot.requisitions.filter(pr => active(pr) && pr.batch_id === snapshot.order.batch_id && pr.lines.some(l => l.material_code === code));
  // PO is nested under its PR: never count the same demand twice as open PR + open PO.
  const pipeline = prs.reduce((sum, pr) => sum + Math.max(0,
    pr.lines.filter(l => l.material_code === code).reduce((n, l) => n + units(l.requested_qty, l.uom), 0)
      - units(pr.receipt.usable_received_qty, material.uom)), 0);
  const net = Math.max(0, shortage - pipeline);
  const multiple = units(material.purchase_multiple, material.uom), moq = units(material.min_order_qty, material.uom);
  if (multiple <= 0) throw new PRProblem('INVALID_PURCHASE_MULTIPLE', 'Kelipatan pembelian harus lebih dari nol.');
  const suggested = net ? Math.ceil(Math.max(net, moq) / multiple) * multiple : 0;
  const eta = prs.map(pr => pr.po?.eta).filter((v): v is string => Boolean(v)).sort().slice(-1)[0] ?? null;
  return { material, physical_qty: quantity(physical), usable_qty: quantity(usable), excluded_qty: quantity(physical - usable),
    shortage_qty: quantity(shortage), open_pr_qty: quantity(pipeline), new_request_qty: quantity(net),
    suggested_qty: quantity(suggested), rounding_qty: quantity(suggested - net), active_pr_ids: prs.map(pr => pr.pr_id), eta, ready: shortage === 0 };
}

export function validateDraft(snapshot: Snapshot, input: DraftInput, excludePR?: string): Readiness {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new PRProblem('INVALID_INPUT', 'Form PR tidak sah.');
  const allowed = new Set(['material_code', 'material_type', 'uom', 'requested_qty', 'need_by_date', 'priority', 'reason']);
  if (Object.keys(input).some(k => !allowed.has(k))) throw new PRProblem('FORBIDDEN_FIELD', 'Form memuat field di luar kewenangan PPIC.');
  const r = readiness(snapshot, input.material_code);
  if (input.material_type !== r.material.material_type || input.uom !== r.material.uom) throw new PRProblem('INVALID_UOM', 'Jenis atau satuan material harus mengikuti BOM.', 'uom');
  const requested = units(input.requested_qty, input.uom);
  if (!requested) throw new PRProblem('INVALID_QUANTITY', 'Jumlah yang diajukan harus lebih dari nol.', 'requested_qty');
  if (r.shortage_qty === 0) throw new PRProblem('NO_SHORTAGE', 'Stok boleh pakai sudah memenuhi kebutuhan; PR baru tidak diperlukan.');
  if (r.active_pr_ids.some(id => id !== excludePR)) throw new PRProblem('DUPLICATE_ACTIVE_PR', 'Kebutuhan ini sudah memiliki PR aktif. Buka PR terkait sebelum mengajukan lagi.');
  const uncovered = excludePR ? r.shortage_qty : r.new_request_qty;
  if (input.requested_qty < uncovered) throw new PRProblem('UNDER_REQUESTED', 'Jumlah usulan belum mencukupi kekurangan yang dihitung.', 'requested_qty');
  if (requested < units(r.material.min_order_qty, input.uom) || requested % units(r.material.purchase_multiple, input.uom) !== 0) {
    throw new PRProblem('PURCHASE_MULTIPLE', 'Jumlah belum memenuhi minimum atau kelipatan pembelian pada data latihan.', 'requested_qty');
  }
  if (!validDate(input.need_by_date) || input.need_by_date < snapshot.order.scenario_date) throw new PRProblem('INVALID_DATE', 'Tanggal kebutuhan harus sah dan tidak mendahului tanggal skenario.', 'need_by_date');
  if (input.need_by_date > r.material.need_by_date) throw new PRProblem('NEED_DATE_AFTER_OPERATION', 'Tanggal kebutuhan melewati jadwal operasi; revisi jadwal dahulu.', 'need_by_date');
  if (!['NORMAL', 'HIGH'].includes(input.priority)) throw new PRProblem('INVALID_PRIORITY', 'Pilih prioritas yang tersedia.', 'priority');
  if (typeof input.reason !== 'string' || input.reason.trim().length < 12 || input.reason.length > 800) throw new PRProblem('REASON_REQUIRED', 'Tuliskan alasan pengadaan (12–800 karakter).', 'reason');
  return r;
}

export interface PlanningImpact {
  operation: Material['operation']; status: 'MATERIAL_READY' | 'MATERIAL_BLOCKED' | 'MATERIAL_AT_RISK';
  earliest_eta: string | null; need_by_date: string; delayed: boolean; material_codes: string[];
  execution_authorized: false;
}
export function planningImpact(snapshot: Snapshot): PlanningImpact[] {
  return (['WEIGHING', 'PRIMARY_PACKAGING', 'SECONDARY_PACKAGING'] as const).map(operation => {
    const rows = snapshot.materials.filter(m => m.operation === operation).map(m => readiness(snapshot, m.material_code));
    const blocked = rows.filter(r => !r.ready);
    const eta = blocked.length && blocked.every(r => r.eta) ? blocked.map(r => r.eta!).sort().slice(-1)[0]! : null;
    const date = rows.map(r => r.material.need_by_date).sort()[0] ?? snapshot.order.scenario_date;
    return { operation, status: !blocked.length ? 'MATERIAL_READY' : eta ? 'MATERIAL_AT_RISK' : 'MATERIAL_BLOCKED',
      earliest_eta: eta, need_by_date: date, delayed: Boolean(eta && eta > date), material_codes: blocked.map(r => r.material.material_code), execution_authorized: false };
  });
}
export function outcomeFor(type: string): string[] {
  if (type.includes('PLAN_') || type.includes('SCHEDULE_')) return ['PPIC-LO2', 'PPIC-LO4'];
  if (type.includes('REFLECTION')) return ['PPIC-LO4', 'PPIC-LO5'];
  if (type.includes('UNAUTHORIZED') || type.includes('DUPLICATE')) return ['PPIC-LO3', 'PPIC-LO5'];
  if (type.includes('SHORTAGE')) return ['PPIC-LO1', 'PPIC-LO5'];
  return ['PPIC-LO5'];
}
export const labels = {
  DRAFT: 'Draf', SUBMITTED: 'Diajukan', UNDER_REVIEW: 'Dalam tinjauan', APPROVED: 'Disetujui',
  REVISION_REQUIRED: 'Perlu revisi', REJECTED: 'Ditolak', CANCELLED: 'Dibatalkan',
  NOT_STARTED: 'Belum diproses', SENT_TO_PURCHASING: 'Diterima Purchasing', PO_LINKED: 'PO tertaut',
  PARTIAL_DELIVERY: 'Pengiriman sebagian', RECEIVED: 'Diterima', NOT_RECEIVED: 'Belum diterima', PARTIAL: 'Sebagian',
  QUARANTINE: 'Karantina', RELEASED: 'Diluluskan', MATERIAL_READY: 'Material mencukupi',
  MATERIAL_AT_RISK: 'Menunggu material / ETA', MATERIAL_BLOCKED: 'Material tertahan',
} as const;
export const formatQty = (n: number) => new Intl.NumberFormat('id-ID', {maximumFractionDigits: 3}).format(n);
