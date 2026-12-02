/**
 * pharmaMaterials.ts — Centralized Material Definitions for PharmVR
 *
 * Single source of truth for all cleanroom-related colors and material
 * properties used across production, support, and utility scenes.
 *
 * USAGE:
 *   import { PHARMA_COLORS, PHARMA_MATERIALS } from '../shared/materials/pharmaMaterials';
 *
 * NOTE: These values are intentionally kept as plain objects (not THREE.Material
 * instances) so React Three Fiber can reconcile them during hot-reload.
 */

// ─── Color Palette ───────────────────────────────────────────────────────────

export const PHARMA_COLORS = {
  // Room surfaces
  floorEpoxy: '#cbd5e1',       // Standard cleanroom epoxy
  floorEpoxyLight: '#e2e8f0',  // Lighter variant (coating, clean areas)
  wall: '#f1f5f9',             // Off-white sandwich panel
  wallClean: '#f8fafc',        // Extra-clean white
  ceiling: '#ffffff',
  covedCorner: '#e2e8f0',

  // Metals & stainless
  stainless: '#94a3b8',
  stainlessLight: '#cbd5e1',
  stainlessDark: '#64748b',

  // Door & frame
  doorFrame: '#cbd5e1',
  productionDoor: '#f1f5f9',
  supportDoor: '#f8fafc',

  // Signage & accent
  signageBlue: '#1e3a8a',
  signageCyan: '#0ea5e9',
  signageGreen: '#22c55e',
  warningRed: '#ef4444',
  warningYellow: '#f59e0b',
  accentStrip: '#1e3a8a',
  baseboard: '#475569',

  // Panel / UI
  panelDark: '#0f172a',
  panelHeader: '#38bdf8',
  panelText: '#ffffff',

  // Glass
  glass: '#bae6fd',
  glassOpacity: 0.2,

  // HVAC & ceiling grid
  hvacMetal: '#cbd5e1',
  ceilingGrid: '#e2e8f0',
  lightPanel: '#ffffff',

  // Floor markings
  floorMarking: '#0ea5e9',
  safetyYellow: '#facc15',
} as const;

// ─── Material Property Presets ───────────────────────────────────────────────

export const PHARMA_MATERIALS = {
  /** Pharmaceutical-grade epoxy floor */
  floor: {
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.3,
    clearcoatRoughness: 0.2,
  },

  /** Standard cleanroom sandwich panel wall */
  wall: {
    roughness: 0.8,
    metalness: 0.01,
  },

  /** Ceiling tile */
  ceiling: {
    roughness: 0.9,
    metalness: 0,
  },

  /** Stainless steel (equipment / frame) */
  stainless: {
    metalness: 0.8,
    roughness: 0.15,
  },

  /** HVAC grille metal */
  hvacMetal: {
    roughness: 0.3,
    metalness: 0.5,
  },

  /** Recessed light emissive panel */
  lightEmissive: {
    emissiveIntensity: 1.2,
  },

  /** Coved corner fillet */
  covedCorner: {
    roughness: 0.4,
    metalness: 0,
  },

  /** Glass / observation window */
  glass: {
    transparent: true,
    opacity: 0.16,
    metalness: 0,
    roughness: 0.62,
    depthWrite: false,
  },
} as const;
