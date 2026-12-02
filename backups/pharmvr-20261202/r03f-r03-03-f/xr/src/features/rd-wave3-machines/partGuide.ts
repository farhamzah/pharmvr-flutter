import type { EquipmentId } from '../rnd-equipment-next/catalog';
import type explorerPacket from './s11-s13-machine-explorer.v1.json';

type Packet = typeof explorerPacket;

const legacyParts: Record<EquipmentId, Record<string, string>> = {
  'S11-FBC': {
    'air-distributor': 'air-distributor',
    wurster: 'coating-insert',
    'bottom-nozzle': 'spray-nozzle-and-feed',
    filter: 'filter-housing',
  },
  'S11-SD': { feed: 'liquid-feed-and-pump', atomizer: 'atomizer', cyclone: 'cyclone-separator', collector: 'powder-collector' },
  'S13-SUP': { vessel: 'prep-vessel', chiller: 'mini-chiller', 'mold-10': 'mold-10' },
  'S13-OVU': { vessel: 'prep-vessel', chiller: 'mini-chiller', 'mold-10': 'mold-10' },
};

export async function loadWavePartGuide(): Promise<Packet> {
  return (await import('./s11-s13-machine-explorer.v1.json')).default;
}

export function wavePartGuide(packet: Packet, station: EquipmentId, part: string | null | undefined) {
  const entry = packet.sections[station];
  const workingId = part ? legacyParts[station][part] : undefined;
  const explanation = 'parts' in entry
    ? entry.parts.find(option => option.id === workingId)
    : workingId === entry.variant_part.id
      ? entry.variant_part
      : packet.s13_shared.parts.find(option => option.id === workingId);
  const references = entry.reference_ids.map(id => packet.references[id as keyof Packet['references']]);
  return {
    mechanism: entry.mechanism,
    references,
    part: explanation ? { name: explanation.name_id, nameEn: explanation.name_en, principle: explanation.principle } : null,
  };
}
