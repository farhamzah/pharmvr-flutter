import type { PlayerNavigationXZ as Point } from '../../components/navigation/PlayerController';
import { rdEntryZ } from './rdConnection';

export const centreName = 'Pharmaceutical Formulation Development Center';
export const reception = { minX: -4.8, maxX: 4.8, minZ: 6, maxZ: rdEntryZ };
export const receiving = { minX: reception.maxX, maxX: 10.8, minZ: 6, maxZ: rdEntryZ };
export const receivingDoor = { id: 'receiving', x: receiving.minX, z: 8.65, width: 1.7, vertical: true };
export const receivingStation = { x: 7.7, z: 7.65 };

export const facilityFixtures = {
  receptionCounter: { x: -3, z: 7.43, w: 2.78, d: .92 },
  receptionBench: { x: -3.42, z: 10.25, w: 2.15, d: .55 },
  ppeCabinet: { x: 3.58, z: 10.62, w: 1.65, d: .58 },
  prototypeCase: { x: 3.39, z: 6.49, w: 2, d: .6 },
  receivingBench: { x: 7.7, z: 6.62, w: 4.9, d: .84 },
  holdRack: { x: 6.28, z: 10.57, w: 1.45, d: .60 },
  readyRack: { x: 8.09, z: 10.57, w: 1.45, d: .60 },
  dock: { x: 10.34, z: 8.69, w: .72, d: 1.26 },
  cart: { x: 9.84, z: 10.22, w: .72, d: .96 },
};

export function supportLocation(point: Point) {
  return point.x > receiving.minX && point.z > receiving.minZ && point.z < receiving.maxZ
    ? 'receiving' : point.z > reception.minZ ? 'reception' : 'corridor';
}

export const atReceivingBench = (point: Point) =>
  supportLocation(point) === 'receiving' &&
  Math.hypot(point.x - receivingStation.x, point.z - receivingStation.z) < 2.05;

export const samples = [
  { id: 'SIM-R03-001', material: 'Bahan trial granulasi', lot: 'RM-DEV-31', coaLot: 'RM-DEV-31', ref: 'COA-SIM-31' },
  { id: 'SIM-R03-002', material: 'Alikuot untuk karakterisasi', lot: 'RM-DEV-42', coaLot: 'RM-DEV-24', ref: 'COA-SIM-24' },
] as const;

export type SampleStatus = 'awaiting' | 'hold' | 'matched' | 'distributed';
export const sampleStatus: Record<SampleStatus, string> = {
  awaiting: 'Menunggu verifikasi',
  hold: 'HOLD · selisih identitas lot',
  matched: 'Identitas cocok',
  distributed: 'Siap distribusi R&D',
};
