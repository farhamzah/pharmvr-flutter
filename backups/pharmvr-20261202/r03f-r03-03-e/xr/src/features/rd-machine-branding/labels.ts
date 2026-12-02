import {pressName} from '../rd-tablet-entry/press';

export const rdMachineBrand = 'PharmVR';
export const brandedMachine = (name: string) => rdMachineBrand + ' — ' + name;

export const wetDryMachines = {
  hsg:'Mesin Granulasi Basah', fbd:'Mesin Pengering Granul',
  cw:'Penggiling Kerucut', hw:'Penggiling Palu', bt:'Mesin Granulasi Kering',
  as:'Pengayak Analitik', press:'Wadah Premiks',
} as const;
export const capsuleMachines = {
  sa:'Mesin Pengisi Kapsul Semiotomatis', aft:'Mesin Pengisi Kapsul Otomatis',
} as const;
export const coatingMachines = {
  film:'Mesin Penyalut Film Tablet', sugar:'Panci Penyalut Gula',
} as const;
export const particleMachines = {
  wurster:'Penyalut Partikel Unggun Fluida', spray:'Mesin Pengering Semprot',
} as const;
export const pilotMachineNames = {
  ...wetDryMachines, ...capsuleMachines, ...coatingMachines, ...particleMachines,
  lm:'Mesin Pencampur', xl:pressName,
} as const;

export const particleRouteLabels = {
  basah:'Granulasi basah → Penggiling kerucut → Pengering granul → Pengayak analitik',
  kering:'Granulasi kering → Penggiling palu → Pengayak analitik',
  langsung:'Premiks → Pengayak analitik / Wadah premiks',
} as const;

export const analyticalMachineNames = {
  visual:'Meja Pemeriksaan Visual', flow:'Alat Uji Alir Serbuk', density:'Alat Uji Densitas Curah dan Ketuk',
  sieve:'Pengayak Analitik', lod:'Alat Uji Susut Pengeringan', balance:'Neraca Analitik',
  dimensions:'Alat Ukur Dimensi Tablet', breaking:'Alat Uji Gaya Pecah Tablet', friability:'Friabilator',
  capsule:'Meja Evaluasi Kapsul', disintegration:'Alat Uji Waktu Hancur', dissolution:'Alat Uji Disolusi',
  hplc:'Kromatograf Cair (HPLC)', uv:'Spektrofotometer UV-Vis',
} as const;
export const developmentMachineNames: Partial<Record<string,string>> = {
  dsc:'Kalorimeter DSC', ftir:'Spektrometer ATR-FTIR', balance:'Neraca Preparasi', mixer:'Mesin Pencampur',
  bath:'Penangas Basis', mould:'Cetakan Torpedo · 10 rongga', ovula:'Cetakan Ovula · 10 rongga',
  chiller:'Lemari Pendingin',
};
export const stabilityMachine = 'Lemari Uji Stabilitas';
