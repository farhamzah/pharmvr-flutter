import type { ActivityId } from '../rd-wave6-activities/catalog';

export type ToolKind =
  | 'file' | 'jar' | 'tray' | 'balance' | 'scanner' | 'chamber' | 'analyzer' | 'spatula' | 'mixer'
  | 'sieve' | 'mill' | 'hopper' | 'roller' | 'press' | 'capsule' | 'pan' | 'column' | 'tester'
  | 'basket' | 'pipette' | 'vessels' | 'paddle' | 'bowl' | 'mold' | 'chiller' | 'study';
export type Motion = 'dock' | 'spin' | 'flow' | 'press' | 'scan' | 'warm' | 'cool' | 'sample' | 'draw';
export type Tool = readonly [id: string, label: string, kind: ToolKind];
export type Procedure = readonly [source: string | null, destination: string, motion: Motion, stations?: number];
export type Workbench = {
  tools: readonly Tool[];
  operations: Readonly<Record<string, Procedure>>;
  correction: Procedure;
};

export const scenePlans: Record<ActivityId, Workbench> = {
  'S01-FORM': {
    tools: [
      ['formula', 'Kartu formula', 'file'], ['api', 'API latihan', 'jar'], ['filler', 'Wadah eksipien', 'jar'],
      ['coa', 'Dokumen COA', 'file'], ['balance', 'Neraca', 'balance'], ['tare', 'Wadah tara', 'tray'],
    ],
    operations: {
      form: ['api', 'formula', 'dock'], scan: ['filler', 'coa', 'scan'], function: ['coa', 'formula', 'dock'],
      tare: ['tare', 'balance', 'dock'], weigh: ['filler', 'balance', 'flow'], route: ['formula', 'coa', 'scan'],
    },
    correction: ['filler', 'coa', 'scan'],
  },
  'S02-COMPAT': {
    tools: [
      ['record', 'Kartu studi', 'file'], ['vials', 'Pasangan vial', 'jar'], ['chamber', 'Chamber', 'chamber'],
      ['detector', 'HPLC / UV', 'analyzer'],
    ],
    operations: {
      register: ['vials', 'record', 'scan'], storage: ['vials', 'chamber', 'dock'], hold: [null, 'chamber', 'warm'],
      read: ['vials', 'detector', 'draw'], interpret: ['detector', 'record', 'scan'],
    },
    correction: ['vials', 'record', 'scan'],
  },
  'S03-POWDER': {
    tools: [
      ['powder', 'Wadah serbuk', 'jar'], ['balance', 'Neraca', 'balance'], ['mixer', 'Mixer', 'mixer'],
      ['spatula', 'Spatula', 'spatula'], ['packets', 'Pelipatan pulveres', 'tray'], ['labels', 'Etiket dan catatan', 'file'],
    ],
    operations: {
      method: ['labels', 'mixer', 'scan'], measure: ['powder', 'balance', 'dock'], load: ['powder', 'mixer', 'flow'],
      mix: [null, 'mixer', 'spin'], pair: ['spatula', 'mixer', 'sample', 2], report: ['packets', 'labels', 'dock'],
    },
    correction: [null, 'mixer', 'dock'],
  },
  'S04-PSD': {
    tools: [
      ['sample', 'Serbuk awal', 'jar'], ['balance', 'Neraca', 'balance'], ['screen', 'Ayakan', 'sieve'],
      ['mill', 'Mill', 'mill'], ['receiver', 'Penampung', 'tray'], ['record', 'Kartu fraksi', 'file'],
    ],
    operations: {
      sample: ['sample', 'balance', 'dock'], screen: ['screen', 'mill', 'dock'], guard: ['receiver', 'mill', 'dock'],
      grind: [null, 'mill', 'spin'], classify: ['receiver', 'screen', 'flow'], reconcile: ['screen', 'record', 'scan'],
    },
    correction: ['receiver', 'mill', 'dock'],
  },
  'S05-S06-WET-COMPARISON': {
    tools: [
      ['record', 'Dokumen batch', 'file'], ['feed', 'Bahan dan pengikat', 'jar'], ['hsg', 'HSG', 'hopper'],
      ['scale', 'Neraca', 'balance'], ['aliquot', 'Wadah alikuot', 'jar'], ['sieve', 'Ayakan pembanding', 'sieve'],
    ],
    operations: {
      route: ['record', 'hsg', 'scan'], check: ['feed', 'hsg', 'flow'], observe: ['hsg', 'scale', 'dock'],
      take: ['aliquot', 'hsg', 'sample'], receive: ['aliquot', 'record', 'scan'], compare: ['aliquot', 'sieve', 'flow'],
    },
    correction: ['aliquot', 'record', 'scan'],
  },
  'S05-DRY-DIRECT': {
    tools: [
      ['feed', 'Serbuk awal', 'jar'], ['split', 'Baki dua rute', 'tray'], ['rolls', 'Pemadat rol', 'roller'],
      ['mill', 'Mill', 'mill'], ['guard', 'Pengunci guard', 'file'], ['record', 'Dokumen lot', 'file'],
    ],
    operations: {
      split: ['feed', 'split', 'flow'], lock: ['guard', 'rolls', 'dock'], compact: ['split', 'rolls', 'spin'],
      mill: ['rolls', 'mill', 'flow'], transfer: ['split', 'record', 'scan'],
    },
    correction: [null, 'rolls', 'dock'],
  },
  'S06-FOUR-METHODS': {
    tools: [
      ['jar', 'Pasangan contoh', 'jar'], ['record', 'Kartu sampel', 'file'], ['sieve', 'Ayakan', 'sieve'],
      ['flow', 'Corong aliran', 'hopper'], ['tap', 'Silinder ketuk', 'column'], ['dry', 'Moisture analyzer', 'chamber'],
    ],
    operations: {
      receive: ['jar', 'record', 'scan'], sieve: ['jar', 'sieve', 'flow'], flow: ['jar', 'flow', 'flow'],
      tap: ['jar', 'tap', 'press'], dry: ['jar', 'dry', 'warm'], compare: ['tap', 'record', 'scan'],
    },
    correction: [null, 'tap', 'dock'],
  },
  'S07-PRESS': {
    tools: [
      ['blend', 'Wadah final mix', 'mixer'], ['paper', 'Catatan batch', 'file'], ['guard', 'Guard', 'tray'],
      ['press', 'Tablet press', 'press'], ['sample', 'Baki tablet', 'tray'], ['ipc', 'Neraca IPC', 'balance'],
    ],
    operations: {
      mix: ['blend', 'paper', 'scan'], clear: ['paper', 'press', 'scan'], guard: ['guard', 'press', 'dock'],
      compress: ['blend', 'press', 'press'], ipc: ['sample', 'ipc', 'dock'], record: ['sample', 'paper', 'scan'],
    },
    correction: ['blend', 'press', 'dock'],
  },
  'S08-CAPSULE': {
    tools: [
      ['work', 'Kartu batch', 'file'], ['shell', 'Kapsul kosong', 'tray'], ['filler', 'Pengisi kapsul semiotomatis', 'capsule'],
      ['powder', 'Isi kapsul', 'jar'], ['scale', 'Neraca', 'balance'], ['filler-auto', 'Pengisi kapsul otomatis', 'capsule'],
    ],
    operations: {
      shell: ['shell', 'work', 'scan'], split: ['shell', 'filler', 'dock'], fill: ['powder', 'filler', 'flow'],
      lock: [null, 'filler', 'press'], inspect: ['shell', 'scale', 'dock'],
    },
    correction: ['shell', 'filler', 'dock'],
  },
  'S09-QC-PAIR': {
    tools: [
      ['lot', 'Baki dua lot', 'tray'], ['record', 'Lembar kerja', 'file'], ['scale', 'Neraca', 'balance'],
      ['hardness', 'Uji kekerasan', 'tester'], ['drum', 'Friabilator', 'roller'], ['basket', 'Basket hancur', 'basket'],
    ],
    operations: {
      labels: ['lot', 'record', 'scan'], panel: ['record', 'hardness', 'scan'], weigh: ['lot', 'scale', 'dock'],
      hardness: ['lot', 'hardness', 'press'], friability: ['lot', 'drum', 'spin'],
      disintegration: ['lot', 'basket', 'press'], report: ['basket', 'record', 'scan'],
    },
    correction: ['lot', 'scale', 'dock'],
  },
  'S10-FILM': {
    tools: [
      ['cores', 'Inti tablet', 'tray'], ['pan', 'Pan salut film', 'pan'], ['liquid', 'Cairan salut', 'jar'],
      ['cabinet', 'Jalur udara', 'chamber'], ['sample', 'Baki sampel', 'tray'],
    ],
    operations: {
      load: ['cores', 'pan', 'flow'], air: ['cabinet', 'pan', 'spin'], spray: ['liquid', 'pan', 'flow'],
      dry: [null, 'cabinet', 'warm'], inspect: ['sample', 'pan', 'sample'],
    },
    correction: ['cabinet', 'pan', 'dock'],
  },
  'S10-SUGAR': {
    tools: [
      ['cores', 'Inti tablet', 'tray'], ['pan', 'Pan salut gula', 'pan'], ['sealer', 'Lapis awal', 'jar'],
      ['coater', 'Bahan pelapis', 'jar'], ['dry', 'Udara pengering', 'chamber'], ['sample', 'Baki sampel', 'tray'],
    ],
    operations: {
      prepare: ['cores', 'pan', 'dock'], seal: ['sealer', 'pan', 'flow'], build: ['coater', 'pan', 'spin'],
      smooth: ['pan', 'dry', 'warm'], colour: ['coater', 'pan', 'flow'], polish: ['sample', 'pan', 'sample'],
    },
    correction: [null, 'dry', 'warm'],
  },
  'S11-FBC': {
    tools: [
      ['particles', 'Inti partikel', 'jar'], ['bed', 'Fluid-bed coater', 'column'], ['spray', 'Reservoir semprot', 'jar'],
      ['air', 'Modul udara', 'chamber'], ['collector', 'Wadah sampel', 'tray'],
    ],
    operations: {
      load: ['particles', 'bed', 'flow'], fluidize: ['air', 'bed', 'flow'], spray: ['spray', 'bed', 'flow'],
      dry: [null, 'air', 'warm'], collect: ['collector', 'bed', 'sample'],
    },
    correction: ['air', 'bed', 'dock'],
  },
  'S11-SD': {
    tools: [
      ['feed', 'Wadah umpan', 'jar'], ['dryer', 'Spray dryer', 'column'], ['air', 'Modul udara', 'chamber'],
      ['collector', 'Kolektor serbuk', 'jar'], ['scale', 'Neraca', 'balance'],
    ],
    operations: {
      setup: ['collector', 'dryer', 'dock'], air: ['air', 'dryer', 'flow'],
      atomize: ['feed', 'dryer', 'flow'], stop: [null, 'dryer', 'dock'], weigh: ['collector', 'scale', 'dock'],
    },
    correction: ['collector', 'dryer', 'dock'],
  },
  'S12-PROFILE': {
    tools: [
      ['paddle', 'Dayung', 'paddle'], ['vessels', 'Tiga bejana', 'vessels'], ['solid', 'Unit uji', 'tray'],
      ['pipette', 'Pipet alikuot', 'pipette'], ['result', 'Lembar profil', 'file'],
    ],
    operations: {
      method: ['paddle', 'vessels', 'dock'], load: ['solid', 'vessels', 'flow', 3], first: ['pipette', 'vessels', 'sample', 3],
      second: ['pipette', 'vessels', 'sample', 3], compare: ['vessels', 'result', 'draw'],
    },
    correction: ['pipette', 'result', 'scan'],
  },
  'S13-SUP': castingPlan('Cetakan torpedo'),
  'S13-OVU': castingPlan('Cetakan ovula'),
  'S14-QBD': {
    tools: [
      ['product', 'Peta QTPP', 'file'], ['risk', 'Matriks CQA dan risiko', 'file'], ['matrix', 'Rak eksperimen DoE', 'study'],
      ['runs', 'Baki respons model', 'tray'], ['control', 'Strategi kontrol', 'file'],
    ],
    operations: {
      target: ['product', 'risk', 'dock'], factors: ['risk', 'matrix', 'dock'], factorial_low: ['runs', 'matrix', 'sample', 2],
      factorial_high: ['runs', 'matrix', 'sample', 2], centre: ['runs', 'matrix', 'sample', 3],
      effects: ['matrix', 'risk', 'draw'], confirm: ['runs', 'matrix', 'sample'], transfer: ['risk', 'control', 'dock'],
    },
    correction: ['runs', 'matrix', 'scan'],
  },
};

function castingPlan(label: string): Workbench {
  return {
    tools: [
      ['form', 'Petunjuk cetakan', 'file'], ['mold', label, 'mold'], ['basis', 'Bahan basis', 'jar'],
      ['balance', 'Neraca', 'balance'], ['bowl', 'Mangkuk pemanas', 'bowl'], ['chiller', 'Mini chiller', 'chiller'],
    ],
    operations: {
      mold: ['form', 'mold', 'scan'], weigh: ['basis', 'balance', 'dock'], condition: ['basis', 'bowl', 'warm'],
      mix: [null, 'bowl', 'spin'], fill: ['bowl', 'mold', 'flow', 10], cool: ['mold', 'chiller', 'cool'],
      inspect: [null, 'mold', 'sample'], archive: ['mold', 'form', 'scan'],
    },
    correction: ['form', 'mold', 'scan'],
  };
}
