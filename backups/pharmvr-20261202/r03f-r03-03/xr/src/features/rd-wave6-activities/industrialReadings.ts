import { round, type Readings } from './activityTypes';

export const qcMethods = [
  ['appearance', 'Pemeriksaan fisik', 'panel'],
  ['mass', 'Variasi massa', 'weigh'],
  ['dimensions', 'Ketebalan', 'hardness'],
  ['breaking_force', 'Gaya pecah', 'hardness'],
  ['friability', 'Friabilitas', 'friability'],
  ['disintegration', 'Waktu hancur', 'disintegration'],
] as const;

const tabletMass = [253, 249, 251];
const capsuleGross = [342, 338, 343];
const capsuleTare = [82, 81, 82];
const capsuleNet = capsuleGross.map((mass, index) => mass - capsuleTare[index]);
const mean = (samples: readonly number[]) => samples.reduce((sum, value) => sum + value, 0) / samples.length;
const maxDeviation = (samples: readonly number[]) => {
  const average = mean(samples);
  return round(100 * Math.max(...samples.map(value => Math.abs(value - average))) / average);
};

export const qcMassReadings: Readings = {
  'Unit tablet (mg)': tabletMass[0], 'Unit kapsul (mg)': capsuleGross[0],
  'Tablet T09-A/B/C (mg)': tabletMass.join(' / '),
  'Kapsul C09-A/B/C · kotor (mg)': capsuleGross.join(' / '),
  'Kapsul C09-A/B/C · tara (mg)': capsuleTare.join(' / '),
  'Kapsul C09-A/B/C · isi bersih (mg)': capsuleNet.join(' / '),
  'Simpangan terbesar tablet (%)': maxDeviation(tabletMass),
  'Simpangan terbesar isi kapsul (%)': maxDeviation(capsuleNet),
  'Perhitungan massa': 'Isi bersih = kotor − tara. Simpangan = |massa unit − rata-rata| ÷ rata-rata × 100.',
};

export function filmDrying(dose: number, air: number): Readings {
  const retainedSolids = round(.29 * dose);
  const surfaceMoisture = Math.max(0, dose * 2 - air);
  return {
    'Massa salut model (g)': round(80 + retainedSolids),
    'Padatan salut tertahan (g)': retainedSolids,
    'Kenaikan massa inti (%)': round(retainedSolids / 80 * 100),
    'Kelembapan permukaan (indeks)': surfaceMoisture,
    'Suhu udara keluar model (°C)': round(32 + air * 1.7 - dose * .48),
    'Nozzle': 'Berhenti',
  };
}

export function filmPattern(dose: number, air: number): string {
  if (dose * 2 - air > 7) return 'Area melekat pada simulasi';
  if (air >= dose * 3) return 'Permukaan kasar pada kondisi semprot kering model';
  return 'Tidak terlihat area melekat atau kasar pada simulasi';
}

export const dissolutionMethod = {
  revision: 'SIM-DIS-12.v2', volumeMl: 900, aliquotMl: 10, temperatureC: 37, rpm: 50,
  nominalMg: 100, minutesPerStep: 5,
} as const;

export const dissolutionSamples = [
  { name: 'Tablet', id: 'SIM-DIS-T12', plateau: .92, rate: .043, lag: 0 },
  { name: 'Kapsul', id: 'SIM-DIS-C12', plateau: .96, rate: .069, lag: 6 },
  { name: 'Granul', id: 'SIM-DIS-G12', plateau: .87, rate: .095, lag: 0 },
] as const;

export function dissolutionConcentration(minutes: number, sample: typeof dissolutionSamples[number], previouslyRemovedMg = 0, rpm: number = dissolutionMethod.rpm): number {
  const relativeMixing = Math.sqrt(rpm / dissolutionMethod.rpm);
  const releasedMg = dissolutionMethod.nominalMg * sample.plateau * (1 - Math.exp(-sample.rate * relativeMixing * Math.max(0, minutes - sample.lag)));
  return Math.round(Math.max(0, releasedMg - previouslyRemovedMg) / dissolutionMethod.volumeMl * 1e5) / 100;
}

export function dissolutionPercent(concentration: number, earlierConcentration = 0): number {
  return round((concentration * dissolutionMethod.volumeMl + earlierConcentration * dissolutionMethod.aliquotMl) /
    (1000 * dissolutionMethod.nominalMg) * 100);
}

export const concentrationKey = (point: 1 | 2, sample: typeof dissolutionSamples[number]) => `T${point} ${sample.name.toLowerCase()} (µg/mL)`;
export const dissolutionPercentKey = (point: 1 | 2, sample: typeof dissolutionSamples[number]) => `T${point} ${sample.name.toLowerCase()} (%)`;

export function sampleDissolution(point: 1 | 2, minutes: number, previous: Readings): Readings {
  return Object.fromEntries(dissolutionSamples.flatMap(sample => {
    const earlier = point === 1 ? 0 : Number(previous[concentrationKey(1, sample)]);
    const rpm = Number(previous['Putaran dayung model (rpm)'] ?? dissolutionMethod.rpm);
    const concentration = dissolutionConcentration(minutes, sample, earlier * dissolutionMethod.aliquotMl / 1000, rpm);
    return [
      [`Alikuot T${point} ${sample.name.toLowerCase()}`, `${sample.id}-${String(minutes).padStart(2, '0')}MIN`],
      [concentrationKey(point, sample), concentration],
      [dissolutionPercentKey(point, sample), dissolutionPercent(concentration, earlier)],
    ];
  }));
}

export const CAST_CAVITIES = 10;
const inertTracerG = .12;
const displacementFactor = 1.4;

export function castingCalibration(suppository: boolean, alternate: boolean): Readings {
  const calibratedCapacity = suppository ? (alternate ? 1.94 : 1.82) : (alternate ? 2.17 : 2.03);
  const tracerMass = inertTracerG * CAST_CAVITIES;
  const baseMass = calibratedCapacity * CAST_CAVITIES - tracerMass / displacementFactor;
  return {
    'Basis terpilih': suppository !== alternate ? 'Lemak keras model' : 'PEG model',
    'Kalibrasi cetakan (g basis kosong/rongga)': calibratedCapacity,
    'Massa penanda inert total (g)': tracerMass,
    'Faktor penggantian (g penanda/g basis)': displacementFactor,
    'Kebutuhan basis bersih model (g)': round(baseMass),
    'Kebutuhan timbang dengan cadangan 5% (g)': round(baseMass * 1.05),
  };
}

export function castingDelivery(available: number, opening: number, netRequired: number): Readings {
  const transferred = round(Math.min(available, netRequired * (.87 + .021 * opening)));
  const delivered = Math.min(transferred, netRequired);
  const unitTarget = netRequired / CAST_CAVITIES + inertTracerG;
  const transferFraction = Math.min(1, delivered / netRequired);
  const spread = .025 + Math.abs(5 - opening) * .009;
  const masses = Array.from({ length: CAST_CAVITIES }, (_, index) =>
    round(unitTarget * transferFraction + (.5 - index / (CAST_CAVITIES - 1)) * spread));
  return {
    'Basis di cetakan (g)': delivered, 'Sisa basis (g)': round(available - transferred),
    'Limpasan ke baki (g)': round(transferred - delivered),
    'Rongga terisi': CAST_CAVITIES,
    'Target massa unit sintetis (g)': round(unitTarget),
    'Rentang massa unit simulasi (g)': `${Math.min(...masses)}–${Math.max(...masses)}`,
    'Penampakan isi model': transferFraction < .96 ? 'Cek rongga berisi rendah' : 'Pola isi merata secara visual',
    ...Object.fromEntries(masses.map((mass, index) => [`Rongga ${index + 1} (g)`, mass])),
  };
}

export const factorialKeys = ['R1 −− (indeks)', 'R2 +− (indeks)', 'R3 −+ (indeks)', 'R4 ++ (indeks)'] as const;
export const centreKeys = ['R5 pusat (indeks)', 'R6 pusat (indeks)', 'R7 pusat (indeks)'] as const;

export function doeDesign(expanded: boolean) {
  return expanded ? { mixing: [70, 120, 170], pressure: [5, 9, 13], aScale: 1.25, bScale: 4 / 3 }
    : { mixing: [80, 120, 160], pressure: [6, 9, 12], aScale: 1, bScale: 1 };
}

export function doeFactorial(previous: Readings, codedB: -1 | 1): Readings {
  const design = doeDesign(previous['Rancangan level faktor'] === 'Diperluas');
  const b = codedB * design.bScale;
  return Object.fromEntries(([-1, 1] as const).map((codedA, index) => {
    const a = codedA * design.aScale;
    return [factorialKeys[(codedB === 1 ? 2 : 0) + index], round(50.25 + 10.25 * a + 9.75 * b + 1.75 * a * b)];
  }));
}

export function doeAnalysis(previous: Readings): Readings {
  const [r1, r2, r3, r4] = factorialKeys.map(key => Number(previous[key]));
  const centre = centreKeys.map(key => Number(previous[key]));
  const centreMean = mean(centre);
  const factorialMean = (r1 + r2 + r3 + r4) / 4;
  return {
    'Rata-rata faktorial (indeks)': factorialMean,
    'Selisih rata-rata A (indeks)': (r2 + r4 - r1 - r3) / 2,
    'Selisih rata-rata B (indeks)': (r3 + r4 - r1 - r2) / 2,
    'Kontras interaksi A×B (indeks)': (r4 + r1 - r2 - r3) / 2,
    'Rata-rata titik pusat (indeks)': centreMean,
    'SD sampel tiga titik pusat (indeks)': round(Math.sqrt(centre.reduce((sum, value) => sum + (value - centreMean) ** 2, 0) / 2)),
    'Pusat − rata-rata faktorial (indeks)': round(centreMean - factorialMean),
  };
}

export function doePrediction(previous: Readings, a: number, b: number): number {
  return round(Number(previous['Rata-rata faktorial (indeks)']) +
    (Number(previous['Selisih rata-rata A (indeks)']) * a + Number(previous['Selisih rata-rata B (indeks)']) * b +
      Number(previous['Kontras interaksi A×B (indeks)']) * a * b) / 2);
}
