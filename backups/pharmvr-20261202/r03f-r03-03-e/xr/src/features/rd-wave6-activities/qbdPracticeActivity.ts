import { adjust, choose, round, task, type ActivityDefinition, type Readings } from './activityTypes';
import { centreKeys, doeAnalysis, doeFactorial, doePrediction, factorialKeys } from './industrialReadings';
import { specialActivities } from './specialActivities';
import modelRegistry from '../../../../backend/app/resources/obe/PHVR-SYNTHETIC-SCIENTIFIC-MODELS.json';

const definition = modelRegistry.families.qbd_two_factor;
const profile = definition.practice;
const version = profile.revision;
const baseline = specialActivities['S14-QBD'];

const products = profile.products;
const expandedB = profile.expanded_b.numerator / profile.expanded_b.denominator;

type Product = keyof typeof products;
type Experiment = { readonly product: Product; readonly expanded: boolean; readonly seed: string };
type Level = readonly [a: number, b: number];
const levels: readonly Level[] = definition.design.factorial.map(([a, b]) => [a, b]);
const confirmationLevels: readonly Level[] = profile.confirmation_levels.map(([a, b]) => [a, b]);

function hash(value: string): number {
  let bits = 2166136261;
  for (let i = 0; i < value.length; i++) bits = Math.imul(bits ^ value.charCodeAt(i), 16777619);
  bits = Math.imul(bits ^ (bits >>> 16), 0x7feb352d);
  bits = Math.imul(bits ^ (bits >>> 15), 0x846ca68b);
  return (bits ^ (bits >>> 16)) >>> 0;
}

function experiment(previous: Readings, attemptId: string): Experiment {
  const code = previous['Kode produk eksperimen'];
  const product: Product = code === 'granul' || code === 'capsule' ? code : 'tablet';
  const expanded = previous['Rancangan level faktor'] === 'Diperluas';
  const seed = previous['Sidik eksperimen'] ?? hash(`${version}|${attemptId}|${product}|${expanded}`).toString(16).padStart(8, '0');
  return { product, expanded, seed: String(seed) };
}

function setpoints({ product, expanded }: Experiment, [a, b]: Level): Level {
  const { centers, spans } = products[product];
  const scaleA = expanded ? profile.expanded_a : 1;
  const scaleB = expanded ? expandedB : 1;
  return [round(centers[0] + a * spans[0] * scaleA), round(centers[1] + b * spans[1] * scaleB)];
}

function sample(study: Experiment, run: string, level: Level) {
  const { product, expanded, seed } = study;
  const [a, b] = level;
  const x = expanded ? a * profile.expanded_a : a;
  const z = expanded ? b * profile.expanded_b.numerator / profile.expanded_b.denominator : b;
  const [base, mix, process, interaction, curveA, curveB] = products[product].coefficients;
  const random = hash(`${version}|${seed}|${product}|${expanded}|${run}|${a}|${b}`) / 4294967296;
  const noise = (random - .5) * profile.noise_span;
  const response = round(base + mix * x + process * z + interaction * x * z + curveA * x ** 2 + curveB * z ** 2 + noise);
  return { response, id: `SIM-DOE-${seed}-${run}`, settings: setpoints(study, level) };
}

function recordSample(study: Experiment, id: string, key: string, level: Level): Readings {
  const measured = sample(study, id, level);
  const { units } = products[study.product];
  return {
    [key]: measured.response, [`Sampel ${id}`]: measured.id,
    [`Setelan ${id}`]: `A ${measured.settings[0]} ${units[0]} · B ${measured.settings[1]} ${units[1]}`,
  };
}

function factorial(previous: Readings, attemptId: string, low: boolean): Readings {
  // An in-progress Wave 10 document keeps its original observations for the earlier method.
  if (previous['Versi model DoE'] !== version) return doeFactorial(previous, low ? -1 : 1);
  const study = experiment(previous, attemptId);
  const first = low ? 0 : 2;
  return {
    ...recordSample(study, `R${first + 1}`, factorialKeys[first], levels[first]),
    ...recordSample(study, `R${first + 2}`, factorialKeys[first + 1], levels[first + 1]),
  };
}

function center(previous: Readings, attemptId: string): Readings {
  if (previous['Versi model DoE'] !== version) return Object.fromEntries(centreKeys.map((key, i) => [key, [50, 51, 49][i]]));
  const study = experiment(previous, attemptId);
  return Object.assign({}, ...centreKeys.map((key, index) => recordSample(study, `R${index + 5}`, key, [0, 0])));
}

function confirmation(previous: Readings, attemptId: string, input: number): Readings {
  const study = experiment(previous, attemptId);
  const [a, b] = confirmationLevels[input - 1];
  const predicted = doePrediction(previous, a, b);
  const measured = sample(study, 'C1', [a, b]);
  const actual = measured.response;
  const residual = round(actual - predicted);
  const sd = Number(previous['SD sampel tiga titik pusat (indeks)']);
  const priorMethod = previous['Versi model DoE'] !== version;
  const ratio = sd > 0 ? round(Math.abs(residual) / sd) : undefined;
  const reflection = priorMethod ? 'Data fit historis dan model konfirmasi memakai revisi berbeda.' : ratio === undefined
    ? 'Variasi pusat terukur nol. Rasio selisih tidak dapat dihitung.'
    : ratio > 2 ? 'Selisih melebihi dua SD pusat di model. Periksa kecocokan model sebelum mengusulkan kendali.'
    : 'Bandingkan selisih dengan variasi pusat dan dokumentasikan keterbatasan satu run.';
  const { units } = products[study.product];
  return {
    'Percobaan': measured.id, 'A (kode)': a, 'B (kode)': b,
    [`A konfirmasi (${units[0]})`]: measured.settings[0], [`B konfirmasi (${units[1]})`]: measured.settings[1],
    'Prediksi model (indeks)': predicted, 'Aktual model (indeks)': actual, 'Selisih (indeks)': residual,
    ...(ratio !== undefined && !priorMethod ? { 'Selisih absolut ÷ SD pusat': ratio } : {}),
    'Telaah konfirmasi': reflection,
  };
}

const choices = [
  ['response', 'Tablet · rentang awal'], ['cosmetic', 'Warna panel operator'], ['response_wide', 'Tablet · rentang diperluas'],
  ['granul', 'Granul pembanding · rentang awal'], ['granul_wide', 'Granul pembanding · rentang diperluas'],
  ['capsule', 'Kapsul pembanding · rentang awal'], ['capsule_wide', 'Kapsul pembanding · rentang diperluas'],
] as const;

export const qbdPracticeActivity: ActivityDefinition = {
  ...baseline,
  title: 'Rancang percobaan dan uji prediksi QbD',
  brief: 'Mulai dengan tablet model. Gunakan granul dan kapsul sebagai pembanding ketika menelaah transfer faktor dan mutu.',
  operations: [
    {
      ...choose('target', 'Tetapkan sasaran, sediaan dan rentang faktor', 'qtpp_cqa_map', 'Tujuan percobaan latihan', choices,
        ({ input, attemptId }) => {
          const choice = String(input);
          const code: Product = choice.startsWith('granul') ? 'granul' : choice.startsWith('capsule') ? 'capsule' : 'tablet';
          const expanded = choice.endsWith('_wide');
          const model = products[code];
          const study = experiment({ 'Kode produk eksperimen': code, 'Rancangan level faktor': expanded ? 'Diperluas' : 'Awal' }, attemptId);
          return {
            'Versi model DoE': version, 'Sidik eksperimen': study.seed, 'Kode produk eksperimen': code, 'QTPP': model.title,
            'Sasaran studi': model.attribute, 'CQA yang diamati': model.attribute, 'Skala': 'Indeks latihan sintetis',
            'Rancangan level faktor': expanded ? 'Diperluas' : 'Awal',
          };
        }),
      check: ({ input }) => input === 'cosmetic' ? 'Pilih respons yang berkaitan dengan mutu sediaan.' : undefined,
    },
    task('factors', 'Tetapkan dua faktor dan pertahankan identitas umpan', 'risk_factor_register', ({ previous, attemptId }) => {
      const study = experiment(previous, attemptId);
      const model = products[study.product];
      const sites = [setpoints(study, [-1, -1]), setpoints(study, [0, 0]), setpoints(study, [1, 1])];
      return {
        'Faktor A': model.factors[0], 'Faktor B': model.factors[1], 'CMA yang perlu diperiksa': model.material,
        [`CPP A · rendah / pusat / tinggi (${model.units[0]})`]: sites.map(p => p[0]).join(' / '),
        [`CPP B · rendah / pusat / tinggi (${model.units[1]})`]: sites.map(p => p[1]).join(' / '),
        'Risiko model': 'Perubahan umpan antarpercobaan dapat mengaburkan efek faktor yang sengaja divariasikan.',
      };
    }),
    task('factorial_low', 'Jalankan A− B− dan A+ B−', 'doe_design', ({ previous, attemptId }) => factorial(previous, attemptId, true)),
    task('factorial_high', 'Jalankan A− B+ dan A+ B+', 'doe_design', ({ previous, attemptId }) => factorial(previous, attemptId, false)),
    task('centre', 'Ambil tiga ulangan independen pada titik pusat', 'doe_design', ({ previous, attemptId }) => center(previous, attemptId)),
    task('effects', 'Hitung efek, interaksi dan variasi tiga titik pusat', 'model_analysis', ({ previous }) => ({
      ...doeAnalysis(previous), 'Fit prediksi': 'Faktorial 2² dengan suku A, B dan A×B. Titik pusat dipakai untuk variasi dan indikasi kelengkungan.',
    })),
    adjust('confirm', 'Jalankan satu konfirmasi terpisah', 'confirmation_control', 'Pilih titik konfirmasi A–B (1–7)', [1, 7, 1],
      ({ input, previous, attemptId }) => confirmation(previous, attemptId, Number(input))),
    task('transfer', 'Tinjau hasil lalu catat usul kendali', 'reflection_transfer', ({ previous, attemptId }) => {
      const { factors, material } = products[experiment(previous, attemptId).product];
      return {
        'Dokumen': 'SIM-DOE-14', 'Ruang lingkup': 'Model latihan sintetis untuk telaah validator',
        'Usul kontrol': `Catat ${factors[0].toLowerCase()} dan ${factors[1].toLowerCase()} per run. Periksa ${material.toLowerCase()} sebelum membandingkan lot.`,
        'Ketidakpastian': 'Tiga titik pusat menggambarkan variasi lokal. Satu konfirmasi menilai satu kombinasi faktor.',
      };
    }),
  ],
};
