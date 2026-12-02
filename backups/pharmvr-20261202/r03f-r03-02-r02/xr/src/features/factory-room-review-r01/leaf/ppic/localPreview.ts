import {clone, outcomeFor, PRProblem, readiness, validateDraft, type Action, type DraftInput, type LearningEvent, type Requisition, type Snapshot} from './domain.js';
import type {PreviewPersistence, PRPort} from './ports.js';
import {validatePlan, type PlanInput} from './schedule.js';

interface ReplayRecord { body: string; resource_id: string | null }
interface StoredPreview { schema: 1; snapshot: Snapshot; replay: [string, ReplayRecord][]; nextNumber: number }

/** Browser-only synthetic harness. It is not server authorization or Laravel evidence. */
export class LocalPreviewPort implements PRPort {
  private snapshot: Snapshot;
  private revoked = false;
  private replay = new Map<string, ReplayRecord>();
  private nextNumber = 2;
  private persistenceKey: string;
  constructor(initial: Snapshot, private storage?: PreviewPersistence, private now: () => string = () => new Date().toISOString()) {
    if (initial.source !== 'LOCAL_SYNTHETIC_PREVIEW') throw new PRProblem('PREVIEW_ONLY', 'Adaptor lokal hanya untuk data sintetis.');
    this.snapshot = clone(initial);
    this.persistenceKey = ['phvr:ppic-r02:preview:1', initial.context.class_id, initial.context.user_id, initial.context.session_id, initial.context.mode].map(encodeURIComponent).join(':');
    const raw = storage?.read(this.persistenceKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as StoredPreview;
        if (parsed.schema !== 1 || parsed.snapshot.source !== 'LOCAL_SYNTHETIC_PREVIEW'
          || JSON.stringify(parsed.snapshot.context) !== JSON.stringify(initial.context)
          || parsed.snapshot.order.batch_id !== 'SIM-TAB-001'
          || !Array.isArray(parsed.replay) || !Number.isInteger(parsed.nextNumber) || parsed.nextNumber < 2) throw Error('schema');
        parsed.snapshot.materials.forEach(m => readiness(parsed.snapshot, m.material_code));
        if (parsed.snapshot.requisitions.some(pr => pr.requester_id !== initial.context.user_id || pr.class_id !== initial.context.class_id || pr.session_id !== initial.context.session_id)) throw Error('scope');
        this.snapshot = parsed.snapshot; this.replay = new Map(parsed.replay); this.nextNumber = parsed.nextNumber;
      } catch { throw new PRProblem('PREVIEW_STATE_INVALID', 'Progres lokal tidak dapat dibaca. Mulai sesi simulasi baru.'); }
    }
  }
  private check(action?: Action) {
    if (this.revoked) throw new PRProblem('SESSION_REVOKED', 'Sesi telah dicabut. Kembali melalui akses resmi.', undefined, 401);
    if (action && !this.snapshot.capabilities.includes(action)) throw new PRProblem('FORBIDDEN', 'Akun tidak memiliki hak untuk tindakan ini.', undefined, 403);
  }
  private persist() {
    this.storage?.write(this.persistenceKey, JSON.stringify({schema:1, snapshot:this.snapshot, replay:[...this.replay], nextNumber:this.nextNumber} satisfies StoredPreview));
  }
  private event(type: string, id: string, detail: string, resource: string | null = null, denied = false, actor?: {role: string; id: string}) {
    if (this.snapshot.events.some(e => e.client_event_id === id)) return;
    const context = this.snapshot.context;
    const event: LearningEvent = {client_event_id:id, event_type:type, event_time:this.now(), user_id:actor?.id ?? context.user_id,
      role:actor?.role ?? context.role, class_id:context.class_id, scenario_id:context.scenario_id, batch_id:this.snapshot.order.batch_id,
      session_id:context.session_id, plan_version:this.snapshot.order.plan_version, mode:context.mode,
      outcome:denied ? 'BLOCKED' : 'RECORDED', outcome_ids:outcomeFor(type), hint_used:type === 'PPIC_HINT_USED',
      authorization_result:denied ? 'DENIED' : 'ALLOWED', resource_id:resource, detail, evidence_source:'LOCAL_SYNTHETIC_PREVIEW'};
    this.snapshot.events.push(event);
  }
  private rejectEvent(error: unknown, id: string) {
    const code = error instanceof PRProblem ? error.code : 'INVALID_INPUT';
    this.event(code === 'DUPLICATE_ACTIVE_PR' ? 'PPIC_PR_DUPLICATE_BLOCKED' : 'PPIC_PR_VALIDATION_BLOCKED', id, code, null, true);
    this.persist();
  }
  private assertKey(key: string) {
    if (typeof key !== 'string' || !/^[\w-]{8,128}$/.test(key)) throw new PRProblem('IDEMPOTENCY_KEY_REQUIRED', 'Identitas pengajuan tidak sah.');
  }
  private prior(action: string, key: string, body: unknown): boolean {
    this.assertKey(key);
    const old = this.replay.get(action + ':' + key);
    if (!old) return false;
    if (old.body !== JSON.stringify(body)) throw new PRProblem('IDEMPOTENCY_CONFLICT', 'Identitas pengajuan sudah dipakai untuk isi yang berbeda.', undefined, 409);
    return true;
  }
  private remember(action: string, key: string, body: unknown, resource: string | null) {
    this.replay.set(action + ':' + key, {body:JSON.stringify(body), resource_id:resource}); this.persist();
  }
  private pr(id: string): Requisition {
    const pr = this.snapshot.requisitions.find(p => p.pr_id === id && p.requester_id === this.snapshot.context.user_id
      && p.class_id === this.snapshot.context.class_id && p.session_id === this.snapshot.context.session_id);
    if (!pr) throw new PRProblem('NOT_FOUND', 'PR tidak ditemukan dalam sesi ini.', undefined, 404);
    return pr;
  }
  async load() { this.check(); return clone(this.snapshot); }
  async calculate(code: string, id: string) {
    this.check('VIEW_PR'); const r = readiness(this.snapshot, code);
    this.event('PPIC_SHORTAGE_CALCULATED', id, `${code}: stok boleh pakai ${r.usable_qty}; kekurangan ${r.shortage_qty}`, code);
    this.persist(); return this.load();
  }
  async validate(input: DraftInput, id: string, excludePR?: string) {
    this.check('CREATE_PR');
    try { validateDraft(this.snapshot, input, excludePR); }
    catch (e) { this.rejectEvent(e, id); throw e; }
    this.event('PPIC_PR_VALIDATED', id, 'Jumlah, satuan, kebutuhan, tanggal dan alasan diperiksa.', input.material_code);
    this.persist(); return this.load();
  }
  async saveDraft(input: DraftInput, key: string) {
    this.check('CREATE_PR'); if (this.prior('draft', key, input)) return this.load();
    let r;
    try { r = validateDraft(this.snapshot, input); } catch (e) { this.rejectEvent(e, key); throw e; }
    const context = this.snapshot.context, at = this.now(), number = this.nextNumber++;
    const id = `SIM-PR-${number.toString().padStart(4, '0')}`;
    const pr: Requisition = {
      pr_id:id, pr_number:`SIM-PR-${input.material_type}-${number.toString().padStart(4, '0')}`,
      scenario_id:context.scenario_id, batch_id:this.snapshot.order.batch_id, requester_id:context.user_id,
      session_id:context.session_id, class_id:context.class_id, version:1, mode:context.mode, approval_state:'DRAFT', procurement_state:'NOT_STARTED',
      need_by_date:input.need_by_date, priority:input.priority, reason:input.reason.trim(), created_at:at, updated_at:at,
      lines:[{material_code:input.material_code, material_type:input.material_type, uom:input.uom, requested_qty:input.requested_qty,
        required_qty:r.material.required_qty, usable_released_unallocated_qty:r.usable_qty, shortage_qty:r.shortage_qty}],
      approval_trail:[{event:'DRAFT',actor_role:context.role,actor_id:context.user_id,at,comment:'Draf dibuat dalam latihan'}],
      po:null, receipt:{status:'NOT_RECEIVED',received_qty:0,usable_received_qty:0,lot_id:null}, qc_state:'NOT_STARTED', quality_status:'NOT_RECEIVED',
    };
    this.snapshot.requisitions.push(pr); this.event('PPIC_PR_DRAFTED', key, 'Draf tersimpan; belum diajukan dan belum menjadi PO.', id);
    this.remember('draft', key, input, id); return this.load();
  }
  async updateDraft(id: string, version: number, input: DraftInput, key: string) {
    this.check('EDIT_PR'); const body = {id, version, input}; if (this.prior('edit', key, body)) return this.load();
    const pr = this.pr(id);
    if (pr.version !== version) throw new PRProblem('VERSION_CONFLICT', 'PR sudah berubah. Muat ulang sebelum menyimpan.', undefined, 409);
    if (pr.approval_state !== 'DRAFT') throw new PRProblem('DRAFT_LOCKED', 'PR yang telah diajukan tidak dapat diedit oleh requester.', undefined, 409);
    if (pr.lines[0].material_code !== input.material_code) throw new PRProblem('MATERIAL_LOCKED', 'Material draf tidak dapat diganti.');
    let r;
    try { r = validateDraft(this.snapshot, input, id); } catch(e) {this.rejectEvent(e, key); throw e;}
    Object.assign(pr, {reason:input.reason.trim(), need_by_date:input.need_by_date, priority:input.priority, version:pr.version + 1, updated_at:this.now()});
    Object.assign(pr.lines[0], {requested_qty:input.requested_qty, usable_released_unallocated_qty:r.usable_qty, shortage_qty:r.shortage_qty});
    this.event('PPIC_PR_DRAFT_REVISED', key, 'Perubahan draf disimpan sebagai versi berikutnya.', id);
    this.remember('edit', key, body, id); return this.load();
  }
  async submit(id: string, version: number, key: string) {
    this.check('SUBMIT_PR'); const body = {id, version}; if (this.prior('submit', key, body)) return this.load();
    const pr = this.pr(id);
    if (pr.approval_state !== 'DRAFT') throw new PRProblem('ALREADY_SUBMITTED', 'Pengajuan ulang ditolak; gunakan status PR yang sudah ada.', undefined, 409);
    if (pr.version !== version) throw new PRProblem('VERSION_CONFLICT', 'Versi PR sudah berubah. Muat ulang sebelum mengajukan.', undefined, 409);
    const line = pr.lines[0];
    validateDraft(this.snapshot, {material_code:line.material_code, material_type:line.material_type, uom:line.uom, requested_qty:line.requested_qty,
      need_by_date:pr.need_by_date, priority:pr.priority, reason:pr.reason}, id);
    pr.approval_state = 'SUBMITTED'; pr.version++; pr.updated_at = this.now();
    pr.approval_trail.push({event:'SUBMITTED',actor_role:this.snapshot.context.role,actor_id:this.snapshot.context.user_id,at:this.now(),comment:'Menunggu approver berbeda sesuai matriks latihan'});
    this.event('PPIC_PR_SUBMITTED', key, 'PR diajukan; tidak memberikan persetujuan produksi.', id);
    this.remember('submit', key, body, id); return this.load();
  }
  async viewStatus(id: string, eventId: string) {
    this.check('VIEW_PR'); this.pr(id); this.event('PPIC_PR_STATUS_VIEWED', eventId, 'Status PR, pengadaan, Gudang, QC dan QA dibaca terpisah.', id);
    this.persist(); return this.load();
  }
  async saveReflection(text: string, eventId: string) {
    this.check('RECORD_LEARNING');
    if(this.prior('reflection',eventId,{text}))return this.load();
    if (typeof text !== 'string' || text.trim().length < 20 || text.length > 2000) throw new PRProblem('REFLECTION_REQUIRED', 'Jelaskan alasan dan dampak keputusan Anda (20–2.000 karakter).', 'reflection');
    this.snapshot.reflection = text.trim();
    this.event('PPIC_REFLECTION_SAVED', eventId, this.snapshot.reflection); this.remember('reflection',eventId,{text},null); return this.load();
  }
  async hintUsed(eventId: string) {
    this.check('RECORD_LEARNING');
    if (this.snapshot.context.mode === 'ASSESSMENT') throw new PRProblem('HINT_UNAVAILABLE', 'Petunjuk jawaban tidak tersedia pada Assessment.');
    this.event('PPIC_HINT_USED', eventId, 'Bantuan Vira digunakan.'); this.persist(); return this.load();
  }
  async revisePlan(input:PlanInput,version:number,key:string){
    this.check('CREATE_PR');const body={input,version};if(this.prior('plan-revise',key,body))return this.load();
    if(version!==this.snapshot.plan.version)throw new PRProblem('VERSION_CONFLICT','Versi rencana sudah berubah.',undefined,409);
    try{validatePlan(this.snapshot,input);}catch(e){this.event('PPIC_SCHEDULE_CONFLICT',key,e instanceof Error?e.message:'Konflik jadwal',null,true);this.persist();throw e;}
    this.snapshot.plan={...this.snapshot.plan,operations:clone(input.operations),reason:input.reason.trim(),version:version+1,status:'DRAFT',
      history:[...this.snapshot.plan.history,{version,reason:this.snapshot.plan.reason,at:this.now()}]};
    this.snapshot.order.plan_version=this.snapshot.plan.version;
    this.event('PPIC_PLAN_REVISED',key,input.reason.trim());this.remember('plan-revise',key,body,null);return this.load();
  }
  async submitPlan(version:number,key:string){
    this.check('SUBMIT_PR');const body={version};if(this.prior('plan-submit',key,body))return this.load();
    if(version!==this.snapshot.plan.version)throw new PRProblem('VERSION_CONFLICT','Versi rencana sudah berubah.',undefined,409);
    if(this.snapshot.plan.status!=='DRAFT')throw new PRProblem('PLAN_ALREADY_SUBMITTED','Rencana sudah diajukan.',undefined,409);
    validatePlan(this.snapshot,{operations:this.snapshot.plan.operations,reason:this.snapshot.plan.reason});
    this.snapshot.plan.status='PLAN_SUBMITTED_FOR_REVIEW';this.snapshot.plan.version++;this.snapshot.order.plan_version=this.snapshot.plan.version;
    this.event('PPIC_PLAN_SUBMITTED',key,'Rencana bersyarat diajukan untuk review; material dan pelulusan bets tidak diubah.');
    this.remember('plan-submit',key,body,null);return this.load();
  }
  revoke() { this.revoked = true; }

  /** Test harness only; not part of PRPort. These are external synthetic snapshots, never PPIC commands. */
  async nextDepartmentFixture(id: string) {
    this.check(); const pr = this.pr(id), at = this.now();
    if (this.snapshot.context.mode === 'ASSESSMENT') throw new PRProblem('FIXTURE_CONTROL_HIDDEN', 'Kontrol demonstrasi tidak tersedia pada Assessment.');
    let event: string, role: string;
    if (pr.approval_state === 'SUBMITTED') { pr.approval_state = 'UNDER_REVIEW'; event = 'UNDER_REVIEW'; role = 'PR_APPROVER'; }
    else if (pr.approval_state === 'UNDER_REVIEW') { pr.approval_state = 'APPROVED'; event = 'APPROVED'; role = 'PR_APPROVER'; }
    else if (pr.approval_state !== 'APPROVED') throw new PRProblem('SUBMIT_FIRST', 'Ajukan PR terlebih dahulu untuk menjalankan contoh koordinasi.');
    else if (pr.procurement_state === 'NOT_STARTED') { pr.procurement_state = 'SENT_TO_PURCHASING'; event = 'SENT_TO_PURCHASING'; role = 'PURCHASING'; }
    else if (pr.procurement_state === 'SENT_TO_PURCHASING') {
      const eta = new Date(pr.need_by_date + 'T00:00:00Z'); eta.setUTCDate(eta.getUTCDate() + 2);
      pr.po = {reference:`SIM-PO-${pr.pr_id}`,eta:eta.toISOString().slice(0,10),created_by_role:'PURCHASING'};
      pr.procurement_state = 'PO_LINKED'; event = 'PO_LINKED'; role = 'PURCHASING';
    } else if (pr.procurement_state === 'PO_LINKED') {
      pr.procurement_state = 'RECEIVED'; pr.receipt = {status:'RECEIVED',received_qty:pr.lines[0].requested_qty,usable_received_qty:0,lot_id:`SIM-LOT-${pr.pr_id}`};
      pr.quality_status = 'QUARANTINE'; event = 'WAREHOUSE_RECEIVED'; role = 'WAREHOUSE';
      this.snapshot.lots.push({lot_id:pr.receipt.lot_id!,material_code:pr.lines[0].material_code,quantity:pr.lines[0].requested_qty,
        allocated:0,uom:pr.lines[0].uom,quality_status:'QUARANTINE',expiry_date:'2027-12-31',warehouse_received:true});
    } else if (pr.qc_state !== 'TESTED') { pr.qc_state = 'TESTED'; event = 'QC_TEST_RECORDED'; role = 'QC'; }
    else if (pr.quality_status === 'QUARANTINE') {
      pr.quality_status = 'RELEASED'; pr.receipt.usable_received_qty = pr.receipt.received_qty;
      const lot = this.snapshot.lots.find(l => l.lot_id === pr.receipt.lot_id); if (lot) lot.quality_status = 'RELEASED';
      event = 'QA_MATERIAL_RELEASE_RECORDED'; role = 'QA';
    } else throw new PRProblem('FIXTURE_COMPLETE', 'Seluruh tahap contoh telah tersedia.');
    const actor = {role, id:`SIM-${role}-01`};
    if (actor.id === pr.requester_id) throw new PRProblem('SELF_APPROVAL_BLOCKED', 'Persetujuan harus oleh aktor berbeda.');
    pr.version++; pr.updated_at = at;
    pr.approval_trail.push({event,actor_role:role,actor_id:actor.id,at,comment:'Pembaruan fixture departemen; bukan tindakan PPIC atau bukti backend'});
    this.event('SIM_EXTERNAL_' + event, `fixture-${pr.pr_id}-${pr.version}`, 'Pembaruan sintetis terpisah dari kewenangan PPIC.', pr.pr_id, false, actor);
    this.persist(); return this.load();
  }
  async forbiddenAttempt(action: 'APPROVE_PR' | 'CREATE_PO' | 'RECEIVE_MATERIAL' | 'RELEASE_LOT' | 'OVERRIDE_MACHINE', eventId: string) {
    this.check(); this.event('PPIC_PR_UNAUTHORIZED_ATTEMPT', eventId, action + ' ditolak untuk PPIC.', null, true); this.persist();
    throw new PRProblem('FORBIDDEN', 'Tindakan memerlukan peran departemen berwenang.', undefined, 403);
  }
}
