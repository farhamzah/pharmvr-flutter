import type { InputIntent, InteractionContext } from '../interaction/contracts';
import type { InteractionEngine } from '../interaction/InteractionEngine';
import type { FocusInteractionEngine } from '../focus/FocusInteractionEngine';
import type { SmartObjectRegistry } from '../smartObjects/SmartObjectRegistry';
import type { ProximityTracker } from '../smartObjects/ProximityTracker';
import type { ComponentDescriptor } from './componentContracts';
import type { ComponentRegistry } from './ComponentRegistry';
import type { InspectionFraming } from './inspectionFraming';

export interface InspectionView { readonly yaw: number; readonly pitch: number; readonly zoom: number }
const INITIAL_VIEW: InspectionView = Object.freeze({yaw:0,pitch:0,zoom:1});
const clamp = (value: number, min: number, max: number) => Math.min(max,Math.max(min,value));
const safe = (value: number) => Number.isFinite(value) ? value : 0;

/** Local 3D presentation state on the existing InteractionEngine context stack. */
export class ComponentInspectionEngine {
  private active: {descriptor:ComponentDescriptor; token:number; prior:InteractionContext;
    selectedAffordanceId:string|null} | null = null;
  private view: InspectionView = INITIAL_VIEW;
  private frame: InspectionFraming | null = null;
  private revision = 0;
  private listeners = new Set<() => void>();
  private offRegistry: () => void;
  private offInteraction: () => void;
  constructor(readonly components: ComponentRegistry, readonly objects: SmartObjectRegistry,
    readonly proximity: ProximityTracker, readonly interaction: InteractionEngine,
    readonly focus?: FocusInteractionEngine) {
    if (components.sceneSlug !== objects.sceneSlug || objects.sceneSlug !== interaction.identity.sceneSlug
      || proximity.registry !== objects) throw new Error('Inspection scene mismatch');
    this.offRegistry = components.subscribe(() => this.syncContext());
    this.offInteraction = interaction.subscribe(() => this.syncContext());
  }
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  getRevision = () => this.revision;
  get component(): ComponentDescriptor | null { return this.active?.descriptor ?? null; }
  get priorContext(): InteractionContext | null { return this.active?.prior ?? null; }
  get viewState(): InspectionView { return this.view; }
  get framing(): InspectionFraming | null { return this.frame; }
  /** Called only after the mounted component mesh has been measured locally. */
  setFraming(descriptor: ComponentDescriptor, frame: InspectionFraming): boolean {
    if (this.active?.descriptor !== descriptor || this.interaction.contexts.current !== 'INSPECTION') return false;
    if (![frame.defaultScale,frame.minScale,frame.maxScale,frame.visibleStageDiameter,frame.bounds.radius]
      .every(value => Number.isFinite(value) && value > 0)
      || frame.minScale > frame.defaultScale || frame.defaultScale > frame.maxScale) return false;
    this.frame = frame;
    this.view = Object.freeze({yaw:0,pitch:0,zoom:frame.defaultScale});
    this.changed(); return true;
  }
  private changed() { this.revision++; this.listeners.forEach(listener => listener()); }
  canEnter(equipmentId: string, componentId: string): boolean {
    const descriptor = this.components.lookup(equipmentId,componentId);
    const equipment = this.objects.lookupById(equipmentId);
    const context = this.interaction.contexts.current;
    return !this.active && (context === 'WORLD' || context === 'FOCUS')
      && Boolean(descriptor?.capabilities.includes('INSPECTABLE'))
      && Boolean(equipment?.capabilities.includes('INSPECTABLE'))
      && Boolean(this.objects.stateOf(equipmentId)?.available)
      && (context === 'WORLD' ? this.proximity.isNearby(equipmentId)
        : this.focus?.focusedObjectId === equipmentId);
  }
  enter(equipmentId: string, componentId: string): boolean {
    if (!this.canEnter(equipmentId,componentId)) return false;
    const descriptor = this.components.lookup(equipmentId,componentId)!;
    const prior = this.interaction.contexts.current;
    const selectedAffordanceId = this.interaction.selectedAffordanceId;
    const token = this.interaction.contexts.enter('INSPECTION');
    this.active = {descriptor,token,prior,selectedAffordanceId};
    this.frame = null; this.view = INITIAL_VIEW; this.changed();
    return true;
  }
  exit(): boolean {
    const active = this.active;
    if (!active || this.interaction.contexts.current !== 'INSPECTION') return false;
    this.active = null;
    if (!this.interaction.contexts.exit(active.token)) { this.active = active; return false; }
    this.frame = null; this.view = INITIAL_VIEW;
    if (active.selectedAffordanceId) this.interaction.select(active.selectedAffordanceId);
    this.changed();
    return true;
  }
  syncContext(): void {
    if (!this.active) return;
    const {descriptor,token} = this.active;
    if (this.interaction.contexts.current === 'INSPECTION'
      && this.components.lookup(descriptor.equipmentId,descriptor.componentId) !== descriptor) {
      this.exit(); return;
    }
    if (!this.interaction.contexts.snapshot.some(frame => frame.token === token)) {
      this.active = null; this.frame = null; this.view = INITIAL_VIEW; this.changed();
    }
  }
  handle(intent: InputIntent): boolean {
    if (!this.active || this.interaction.contexts.current !== 'INSPECTION') return false;
    if ((intent.action === 'EXIT_INSPECTION' || intent.action === 'CANCEL') && intent.phase === 'start') return this.exit();
    if (intent.action === 'RESET_VIEW' && intent.phase === 'start') {
      if (!this.frame) return false;
      this.view = Object.freeze({yaw:0,pitch:0,zoom:this.frame.defaultScale}); this.changed(); return true;
    }
    if (intent.phase !== 'change' || !intent.vector) return false;
    if (intent.action === 'LOOK') {
      const dx = clamp(safe(intent.vector.x),-100,100);
      const dy = clamp(safe(intent.vector.y),-100,100);
      this.view = Object.freeze({yaw:clamp(this.view.yaw + dx*0.006,-Math.PI,Math.PI),
        pitch:clamp(this.view.pitch + dy*0.006,-1.1,1.1),zoom:this.view.zoom});
      this.changed(); return true;
    }
    if (intent.action === 'ZOOM' && this.frame) {
      const delta = clamp(safe(intent.vector.y),-250,250);
      this.view = Object.freeze({...this.view,
        zoom:clamp(this.view.zoom*Math.exp(-delta*0.002),this.frame.minScale,this.frame.maxScale)});
      this.changed(); return true;
    }
    return false;
  }
  dispose(): void {
    this.offRegistry(); this.offInteraction(); this.exit();
    this.active = null; this.frame = null; this.listeners.clear();
  }
}
