import * as THREE from 'three';

/**
 * Global quality settings for the warehouse
 */
export const WAREHOUSE_QUALITY = {
  high: {
    shadows: true,
    glossyFloor: 0.02, // Ultra clean epoxy
    envMap: true,
    samples: 32,
  },
  medium: {
    shadows: true,
    glossyFloor: 0.1, // High quality epoxy sheen
    envMap: false,
    samples: 16,
  },
  low: {
    shadows: false,
    glossyFloor: 0.3,
    envMap: false,
    samples: 8,
  }
};

export type QualityLevel = keyof typeof WAREHOUSE_QUALITY;

/**
 * Reusable material library to optimize performance and consistency
 */
export const getWarehouseMaterials = (quality: QualityLevel = 'medium') => {
  const config = WAREHOUSE_QUALITY[quality];
  
  return {
    floor: new THREE.MeshStandardMaterial({
      color: '#e2e8f0', // Clinical gray epoxy
      roughness: config.glossyFloor,
      metalness: 0.1,
    }),
    wall: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.8,
    }),
    safetyYellow: new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#422006', emissiveIntensity: 0.1 }),
    safetyBlue: new THREE.MeshStandardMaterial({ color: '#3b82f6', emissive: '#172554', emissiveIntensity: 0.1 }),
    safetyRed: new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#450a0a', emissiveIntensity: 0.1 }),
    safetyGreen: new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#052e16', emissiveIntensity: 0.1 }),
    safetyOrange: new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.4 }),
    
    stainless: new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.9,
      roughness: 0.1,
    }),
    glass: new THREE.MeshStandardMaterial({
      color: '#f0f9ff',
      transparent: true,
      opacity: 0.25,
      roughness: 0.02,
      metalness: 0.95,
    }),
    digitalScreen: new THREE.MeshStandardMaterial({ 
      color: '#020617', 
      emissive: '#0ea5e9', 
      emissiveIntensity: 0.2,
      roughness: 0.1 
    }),
    fireExtinguisher: new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.2, metalness: 0.3 }),
    duct: new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.5, roughness: 0.3 }),
    rackPost: new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.6, metalness: 0.4 }),
    palletWood: new THREE.MeshStandardMaterial({ color: '#a3a3a3', roughness: 0.9 }), // Painted pallets are common in cleanrooms
  };
};
