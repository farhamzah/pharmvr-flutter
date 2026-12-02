import type { CleanroomSceneContract } from '../../types/cleanroomSceneContract';
import { blisteringRoomContract } from './blisteringRoomContract';
import { coatingRoomContract } from './coatingRoomContract';
import { finalMixingRoomContract } from './finalMixingRoomContract';
import { gmpStandardRoomContract } from './gmpStandardRoomContract';
import { granulationRoomContract } from './granulationRoomContract';
import { rawMaterialWarehouseContract } from './rawMaterialWarehouseContract';
import { secondaryPackingRoomContract } from './secondaryPackingRoomContract';
import { tablettingRoomContract } from './tablettingRoomContract';
import { warehouseRoomContract } from './warehouseRoomContract';

export const cleanroomSceneContracts = [
  gmpStandardRoomContract,
  rawMaterialWarehouseContract,
  granulationRoomContract,
  finalMixingRoomContract,
  tablettingRoomContract,
  coatingRoomContract,
  blisteringRoomContract,
  secondaryPackingRoomContract,
  warehouseRoomContract,
] as const satisfies readonly CleanroomSceneContract[];

export const cleanroomSceneContractBySlug: Record<string, CleanroomSceneContract> =
  Object.fromEntries(cleanroomSceneContracts.map((contract) => [contract.identity.sceneSlug, contract]));

export function getCleanroomSceneContract(sceneSlug: string | null | undefined) {
  if (!sceneSlug) return undefined;
  return cleanroomSceneContractBySlug[sceneSlug];
}

export { gmpStandardRoomContract, rawMaterialWarehouseContract, granulationRoomContract, finalMixingRoomContract, tablettingRoomContract, coatingRoomContract, blisteringRoomContract, secondaryPackingRoomContract, warehouseRoomContract };
export { gmpStandardRoomPlayableBounds } from './gmpStandardRoomContract';
export { rawMaterialWarehousePlayableBounds } from './rawMaterialWarehouseContract';
export { granulationPlayableBounds } from './granulationRoomContract';
export { finalMixingPlayableBounds } from './finalMixingRoomContract';
export { tablettingPlayableBounds } from './tablettingRoomContract';
export { coatingPlayableBounds } from './coatingRoomContract';
export { blisteringPlayableBounds } from './blisteringRoomContract';
export { secondaryPackingPlayableBounds } from './secondaryPackingRoomContract';
export { warehousePlayableBounds } from './warehouseRoomContract';
