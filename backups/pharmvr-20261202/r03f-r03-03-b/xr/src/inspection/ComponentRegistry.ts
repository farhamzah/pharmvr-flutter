import { captureComponent } from './componentContracts';
import type { ComponentDescriptor } from './componentContracts';

/** Ephemeral scene registry; the equipment/component pair is the identity key. */
export class ComponentRegistry {
  private entries = new Map<string, ComponentDescriptor>();
  private listeners = new Set<() => void>();
  private revision = 0;
  constructor(readonly sceneSlug: string) {
    if (!sceneSlug.trim()) throw new Error('Scene identity required');
  }
  static key(equipmentId: string, componentId: string): string { return JSON.stringify([equipmentId,componentId]); }
  getRevision = () => this.revision;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private changed() { this.revision++; this.listeners.forEach(listener => listener()); }
  register(raw: ComponentDescriptor): () => void {
    const descriptor = captureComponent(raw);
    if (descriptor.sceneSlug !== this.sceneSlug) throw new Error('Cross-scene component registration');
    const key = ComponentRegistry.key(descriptor.equipmentId,descriptor.componentId);
    if (this.entries.has(key)) throw new Error('Duplicate component ID within equipment');
    this.entries.set(key,descriptor); this.changed();
    return () => { if (this.entries.get(key) === descriptor) { this.entries.delete(key); this.changed(); } };
  }
  lookup(equipmentId: string, componentId: string): ComponentDescriptor | undefined {
    return this.entries.get(ComponentRegistry.key(equipmentId,componentId));
  }
  listByEquipment(equipmentId: string): readonly ComponentDescriptor[] {
    return Object.freeze([...this.entries.values()].filter(item => item.equipmentId === equipmentId)
      .sort((a,b) => a.componentId.localeCompare(b.componentId)));
  }
  listInspectable(): readonly ComponentDescriptor[] {
    return Object.freeze([...this.entries.values()].filter(item => item.capabilities.includes('INSPECTABLE'))
      .sort((a,b) => a.equipmentId.localeCompare(b.equipmentId) || a.componentId.localeCompare(b.componentId)));
  }
  clear(): void { if (this.entries.size) { this.entries.clear(); this.changed(); } }
}
