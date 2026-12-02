import {PRProblem, planningImpact, type DraftInput, type Snapshot} from './domain.js';
import type {PRPort} from './ports.js';
import {shiftedOperations} from './schedule.js';

export interface WorkspaceState { snapshot: Snapshot | null; busy: boolean; error: PRProblem | null; message: string; last_pr_id: string | null }
export class PPICWorkspace {
  private value: WorkspaceState = {snapshot:null,busy:false,error:null,message:'',last_pr_id:null};
  private listeners = new Set<() => void>();
  private epoch = 0;
  private revoked = false;
  private intentKeys = new Map<string, string>();
  constructor(public readonly port: PRPort, private onChange?: (snapshot: Snapshot | null, impacts: ReturnType<typeof planningImpact>) => void) {}
  subscribe = (listener: () => void) => {this.listeners.add(listener); return () => {this.listeners.delete(listener);};};
  getSnapshot = () => this.value;
  private publish(change: Partial<WorkspaceState>) {this.value = {...this.value,...change}; this.listeners.forEach(fn => fn());}
  private key(intent: string) {
    if (!this.intentKeys.has(intent)) this.intentKeys.set(intent, crypto.randomUUID());
    return this.intentKeys.get(intent)!;
  }
  private async run(operation: () => Promise<Snapshot>, message: string, selectCode?: string): Promise<void> {
    if (this.revoked || this.value.busy) return;
    const epoch = this.epoch;
    this.publish({busy:true,error:null,message:''});
    try {
      const snapshot = await operation();
      if (epoch !== this.epoch || this.revoked) return;
      const pr = selectCode ? [...snapshot.requisitions].reverse().find(p => p.lines.some(l => l.material_code === selectCode)) : undefined;
      this.publish({snapshot,busy:false,message,last_pr_id:pr?.pr_id ?? this.value.last_pr_id});
      this.onChange?.(snapshot, planningImpact(snapshot));
    } catch (error) {
      if (epoch !== this.epoch || this.revoked) return;
      const problem = error instanceof PRProblem ? error : new PRProblem('UNEXPECTED_ERROR', 'Tindakan belum dapat diselesaikan.');
      if (problem.code === 'SESSION_REVOKED') {this.revoke(); return;}
      // Read back current state after validation or conflicts; never invent a successful mutation.
      if (problem.code !== 'NETWORK_UNCONFIRMED' && problem.code !== 'PR_BACKEND_UNAVAILABLE') {
        try {
          const snapshot = await this.port.load();
          if (epoch !== this.epoch || this.revoked) return;
          this.publish({snapshot}); this.onChange?.(snapshot, planningImpact(snapshot));
        } catch (readError) {
          if (readError instanceof PRProblem && readError.code === 'SESSION_REVOKED') {this.revoke(); return;}
        }
      }
      if (epoch === this.epoch && !this.revoked) this.publish({busy:false,error:problem,message:''});
    }
  }
  load() {return this.run(() => this.port.load(), 'Status terbaru dimuat.');}
  calculate(code: string) {return this.run(() => this.port.calculate(code,crypto.randomUUID()), 'Kekurangan dihitung dari stok yang boleh digunakan.');}
  validate(input: DraftInput, prId?: string) {return this.run(() => this.port.validate(input,crypto.randomUUID(),prId), 'Form PR memenuhi aturan pada sumber data saat ini.');}
  saveDraft(input: DraftInput, prId?: string) {
    const existing = this.value.snapshot?.requisitions.find(p => p.pr_id === prId);
    const intent = JSON.stringify({action:existing ? 'edit' : 'create', input, prId, version:existing?.version});
    return this.run(() => existing ? this.port.updateDraft(existing.pr_id,existing.version,input,this.key(intent))
      : this.port.saveDraft(input,this.key(intent)), 'Draf PR tersimpan. Periksa kembali sebelum mengajukan.',input.material_code);
  }
  submit(prId: string) {
    const pr = this.value.snapshot?.requisitions.find(p => p.pr_id === prId);
    if (!pr) return Promise.resolve();
    return this.run(() => this.port.submit(prId,pr.version,this.key(`submit:${prId}:${pr.version}`)), 'PR diajukan dan menunggu persetujuan peran berwenang.');
  }
  viewStatus(prId: string) {return this.run(() => this.port.viewStatus(prId,crypto.randomUUID()), 'Riwayat PR dan status tiap bagian dimuat.');}
  reflect(text: string) {return this.run(() => this.port.saveReflection(text,crypto.randomUUID()), 'Refleksi tersimpan sebagai bukti pembelajaran draf.');}
  hint() {return this.run(() => this.port.hintUsed(crypto.randomUUID()), 'Bantuan Vira dibuka.');}
  shiftOperation(id:string,delta:number,reason:string){
    const plan=this.value.snapshot?.plan;if(!plan)return Promise.resolve();
    const input={operations:shiftedOperations(plan,id,delta),reason};
    return this.run(()=>this.port.revisePlan(input,plan.version,this.key(JSON.stringify({input,version:plan.version}))), 'Jadwal direvisi; status Engineering dan mutu tidak diubah.');
  }
  submitPlan(){const plan=this.value.snapshot?.plan;if(!plan)return Promise.resolve();return this.run(()=>this.port.submitPlan(plan.version,this.key('plan-submit:'+plan.version)),'Rencana diajukan untuk review. Produksi belum diotorisasi.');}
  observeExternalFixture(update: () => Promise<Snapshot>) {return this.run(update, 'Contoh status departemen diperbarui; kewenangan PPIC tetap terpisah.');}
  revoke() {
    if (this.revoked) return;
    this.revoked = true; this.epoch++; this.port.revoke(); this.intentKeys.clear();
    this.publish({snapshot:null,busy:false,last_pr_id:null,message:'',error:new PRProblem('SESSION_REVOKED','Sesi telah dicabut. Akses ulang melalui lobby resmi.',undefined,401)});
    this.onChange?.(null, []);
  }
}
