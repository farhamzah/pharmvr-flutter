import { create } from 'zustand';
import { ApiUnauthorizedError, apiClient, SceneService } from '../services/api/apiClient';
import { resolveSceneSlug } from '../data/sceneSlug';
import { SCENE_ROUTES } from '../data/sceneRoutes';

export interface SceneStep {
  id: number;
  slug: string;
  title: string;
  description: string;
  order: number;
  is_required: boolean;
  scoring_weight: number;
  max_score: number;
  mistake_penalty: number;
  interaction_type: string;
}

export interface SceneData {
  id: number;
  slug: string;
  canonical_slug?: string;
  is_legacy?: boolean;
  title: string;
  description: string;
  order: number;
  priority: string;
  difficulty: string;
  estimated_minutes: number;
  environment_asset: string;
  is_locked: boolean;
  best_score: number | null;
  attempts: number;
  required_previous_scene_id?: number | null;
  required_previous_scene_slug?: string | null;
  required_previous_scene_title?: string | null;
  progress?: Record<string, any> | null;
  user_progress?: Record<string, any> | null;
  module?: {
    id: number;
    title: string;
    slug: string;
  } | null;
}

type SceneRegistrySource = 'backend' | 'local' | 'fallback';
const ALLOW_LOCAL_FALLBACK = import.meta.env.DEV && import.meta.env.VITE_ALLOW_LOCAL_FALLBACK === 'true';

export interface SceneAccessResult {
  allowed: boolean;
  slug: string;
  scene: SceneData | null;
  reason?: string;
  requiredPreviousSceneSlug?: string | null;
}

interface SceneState {
  scenes: SceneData[];
  backendScenes: SceneData[];
  currentScene: SceneData | null;
  currentSteps: SceneStep[];
  isLoading: boolean;
  isLoadingScenes: boolean;
  error: string | null;
  sceneRegistrySource: SceneRegistrySource;
  sceneRegistryError: string | null;
  
  fetchScenes: () => Promise<void>;
  loadBackendScenes: () => Promise<void>;
  ensureSceneRegistryLoaded: () => Promise<void>;
  canEnterScene: (slug: string) => Promise<SceneAccessResult>;
  getSceneAccessReason: (slug: string) => string | null;
  selectScene: (slug: string) => Promise<void>;
}

const localSceneFallback = (): SceneData[] =>
  Object.values(SCENE_ROUTES)
    .sort((a, b) => a.order - b.order)
    .map((route) => ({
      id: route.order,
      slug: route.sceneId,
      canonical_slug: resolveSceneSlug(route.sceneId) ?? route.sceneId,
      is_legacy: false,
      title: route.title,
      description: '',
      order: route.order,
      priority: route.type === 'production' ? 'P0' : 'P1',
      difficulty: 'medium',
      estimated_minutes: 15,
      environment_asset: route.sceneId,
      is_locked: !route.defaultUnlocked,
      best_score: null,
      attempts: 0,
      required_previous_scene_slug: route.previousSceneId ?? null,
      progress: null,
      user_progress: null,
    }));

const normalizeScene = (scene: SceneData): SceneData => {
  const canonicalSlug = resolveSceneSlug(scene.canonical_slug || scene.slug) ?? scene.slug;

  return {
    ...scene,
    slug: canonicalSlug,
    canonical_slug: canonicalSlug,
    is_legacy: scene.is_legacy ?? canonicalSlug !== scene.slug,
    title: scene.title || canonicalSlug,
    description: scene.description || '',
    priority: scene.priority || 'P1',
    difficulty: scene.difficulty || 'medium',
    estimated_minutes: scene.estimated_minutes ?? 15,
    environment_asset: scene.environment_asset || canonicalSlug,
    is_locked: Boolean(scene.is_locked),
    best_score: scene.best_score ?? null,
    attempts: scene.attempts ?? 0,
    progress: scene.progress ?? null,
    user_progress: scene.user_progress ?? scene.progress ?? null,
  };
};

const mergeScenes = (backendScenes: SceneData[], localScenes: SceneData[]): SceneData[] => {
  const merged = new Map<string, SceneData>();

  localScenes.forEach((scene) => {
    merged.set(scene.slug, scene);
  });

  backendScenes.forEach((scene) => {
    const localScene = merged.get(scene.slug);
    merged.set(scene.slug, {
      ...localScene,
      ...scene,
      description: scene.description || localScene?.description || '',
      environment_asset: scene.environment_asset || localScene?.environment_asset || scene.slug,
    });
  });

  return Array.from(merged.values()).sort((a, b) => a.order - b.order);
};

const waitForSceneRegistry = async (getState: () => SceneState) => {
  for (let i = 0; i < 50; i += 1) {
    if (!getState().isLoadingScenes) return;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
};

export const useSceneStore = create<SceneState>((set, get) => ({
  scenes: [],
  backendScenes: [],
  currentScene: null,
  currentSteps: [],
  isLoading: false,
  isLoadingScenes: false,
  error: null,
  sceneRegistrySource: 'local',
  sceneRegistryError: null,
  
  fetchScenes: async () => get().loadBackendScenes(),

  ensureSceneRegistryLoaded: async () => {
    if (get().isLoadingScenes) {
      await waitForSceneRegistry(get);
    }

    if (get().sceneRegistrySource === 'local' && !get().isLoadingScenes) {
      await get().loadBackendScenes();
    }
  },

  loadBackendScenes: async () => {
    set({ isLoading: true, isLoadingScenes: true, error: null, sceneRegistryError: null });
    try {
      const auth = apiClient.getAuthDiagnostics();
      if (!auth.hasToken) {
        const scenes = ALLOW_LOCAL_FALLBACK ? localSceneFallback() : [];
        console.warn('[SceneStore] No auth token found. Backend scene registry is unavailable.');
        set({
          scenes,
          isLoading: false,
          isLoadingScenes: false,
          sceneRegistrySource: 'fallback',
          sceneRegistryError: ALLOW_LOCAL_FALLBACK
            ? 'No auth token. Explicit local fallback is active.'
            : 'No auth token. Backend progress is not available.',
        });
        return;
      }

      if (import.meta.env.DEV) {
        console.info(
          `[SceneStore] Loading backend scene registry. tokenSource=${auth.tokenSource}, backend=${auth.backendBaseUrl}, VITE_USE_BACKEND=${auth.useBackendInDev ? 'true' : 'false'}`
        );
      }

      const response = await SceneService.getScenes();
      if (response?.success && Array.isArray(response.data)) {
        const backendScenes = response.data.map(normalizeScene);
        const scenes = mergeScenes(backendScenes, localSceneFallback());
        set({
          scenes,
          backendScenes,
          isLoading: false,
          isLoadingScenes: false,
          sceneRegistrySource: 'backend',
          sceneRegistryError: null,
        });
        if (import.meta.env.DEV) {
          console.info(`[SceneStore] Backend scene registry connected. scenes=${backendScenes.length}`);
        }
      } else {
        const scenes = ALLOW_LOCAL_FALLBACK ? localSceneFallback() : [];
        console.warn('[SceneStore] Backend scene registry returned invalid data.');
        set({
          scenes,
          isLoading: false,
          isLoadingScenes: false,
          sceneRegistrySource: 'fallback',
          sceneRegistryError: 'Backend scene registry returned an invalid response.',
        });
      }
    } catch (e: any) {
      const scenes = ALLOW_LOCAL_FALLBACK ? localSceneFallback() : [];
      const isUnauthorized = e instanceof ApiUnauthorizedError || e?.status === 401 || e?.name === 'ApiUnauthorizedError';
      const message = isUnauthorized
        ? 'Backend unauthorized. Token is invalid or expired; please login again.'
        : e.message || 'Error fetching backend scene registry.';
      if (import.meta.env.DEV) {
        console.warn(`[SceneStore] Backend scene registry unavailable: ${message}`);
      }
      set({
        scenes,
        isLoading: false,
        isLoadingScenes: false,
        sceneRegistrySource: 'fallback',
        sceneRegistryError: message,
      });
    }
  },

  canEnterScene: async (slug: string) => {
    const canonicalSlug = resolveSceneSlug(slug) ?? slug;
    await get().ensureSceneRegistryLoaded();

    if (get().sceneRegistrySource !== 'backend' && !ALLOW_LOCAL_FALLBACK) {
      return {
        allowed: false,
        slug: canonicalSlug,
        scene: null,
        reason: get().sceneRegistryError || 'Backend scene registry is required before entering a scene.',
      };
    }

    const scene = get().scenes.find((item) => item.slug === canonicalSlug) ?? null;
    if (!scene && !ALLOW_LOCAL_FALLBACK) {
      return {
        allowed: false,
        slug: canonicalSlug,
        scene: null,
        reason: 'Scene tidak ditemukan di backend.',
      };
    }
    if (scene?.is_locked) {
      const requirement = scene.required_previous_scene_slug;
      return {
        allowed: false,
        slug: canonicalSlug,
        scene,
        reason: requirement
          ? `Scene terkunci. Selesaikan scene sebelumnya terlebih dahulu. Syarat: selesaikan ${requirement}.`
          : 'Scene terkunci. Selesaikan scene sebelumnya terlebih dahulu.',
        requiredPreviousSceneSlug: requirement,
      };
    }

    return {
      allowed: true,
      slug: canonicalSlug,
      scene,
      requiredPreviousSceneSlug: scene?.required_previous_scene_slug ?? null,
    };
  },

  getSceneAccessReason: (slug: string) => {
    const canonicalSlug = resolveSceneSlug(slug) ?? slug;
    const scene = get().scenes.find((item) => item.slug === canonicalSlug);
    if (!scene?.is_locked) return null;
    return scene.required_previous_scene_slug
      ? `Syarat: selesaikan ${scene.required_previous_scene_slug}.`
      : 'Selesaikan scene sebelumnya terlebih dahulu.';
  },
  
  selectScene: async (slug: string) => {
    const canonicalSlug = resolveSceneSlug(slug) ?? slug;
    set({ isLoading: true, error: null });
    try {
      await get().ensureSceneRegistryLoaded();
      set({ isLoading: true, error: null });

      const remoteScene = get().backendScenes.find((scene) => scene.slug === canonicalSlug);

      if (['training_room', 'gmp_standard_room', 'qc_lab', 'raw_material_warehouse', 'granulation', 'final_mixing', 'tabletting', 'coating', 'blistering', 'secondary_packing', 'warehouse', 'qa_office', 'ppic', 'purchasing', 'engineering'].includes(canonicalSlug)) {
        const isTrain = canonicalSlug === 'training_room';
        const isGmp = canonicalSlug === 'gmp_standard_room';
        const isRawMaterialWarehouse = canonicalSlug === 'raw_material_warehouse';
        const isGran = canonicalSlug === 'granulation';
        const isMix = canonicalSlug === 'final_mixing';
        const isTab = canonicalSlug === 'tabletting';
        const isCoat = canonicalSlug === 'coating';
        const isBlis = canonicalSlug === 'blistering';
        const isPack = canonicalSlug === 'secondary_packing';
        const isWarehouse = canonicalSlug === 'warehouse';
        const isQA = canonicalSlug === 'qa_office';
        const isQC = canonicalSlug === 'qc_lab';
        const isPPIC = canonicalSlug === 'ppic';
        const isPurchasing = canonicalSlug === 'purchasing';
        const isEngineering = canonicalSlug === 'engineering';
        const mockMeta: Record<string, Pick<SceneData, 'id' | 'title' | 'description' | 'order'>> = {
          training_room: { id: 106, title: 'Training & Safety Induction', description: 'Pelatihan prosedur keselamatan kerja dan induksi CPOB/GMP.', order: 1 },
          gmp_standard_room: { id: 111, title: 'GMP Standard Room', description: 'Ruang Standar CPOB untuk inspeksi elemen desain cleanroom produksi farmasi.', order: 20 },
          raw_material_warehouse: { id: 113, title: 'Raw Material Warehouse / Gudang Bahan Baku', description: 'Gudang bahan baku sebelum weighing/dispensing dengan kontrol quarantine, QC sampling, released status, FEFO, stock card, Temp/RH, dan transfer ke dispensing.', order: 6.5 },
          granulation: { id: 99, title: 'Ruang Granulasi (Training)', description: 'Pelatihan Proses Granulasi Basah & Pengeringan FBD.', order: 8 },
          final_mixing: { id: 104, title: 'Final Mixing Room / Ruang Pencampuran Akhir', description: 'Pelatihan pencampuran akhir granul kering dengan lubricant/glidant sebelum tabletting.', order: 9 },
          tabletting: { id: 100, title: 'Tabletting Room / Ruang Kompresi Tablet', description: 'Pelatihan kompresi final blend pada rotary tablet press dengan kontrol tooling, parameter, IPC, reject bin, dan BMR.', order: 10 },
          coating: { id: 101, title: 'Coating Room / Ruang Penyalutan Tablet', description: 'Pelatihan penyalutan tablet inti dengan coating pan, solution tank, spray nozzle, airflow, IPC visual inspection, dan BMR.', order: 11 },
          blistering: { id: 102, title: 'Blistering Room / Ruang Pengemasan Primer Blister', description: 'Pelatihan pengemasan primer blister dengan forming film, aluminium foil, tablet feeding, sealing, coding, cutting, reject handling, IPC, dan BMR.', order: 12 },
          secondary_packing: { id: 103, title: 'Secondary Packing Room / Ruang Pengemasan Sekunder', description: 'Pelatihan pengemasan sekunder dengan verifikasi blister, carton, leaflet, coding, checkweigher, reject segregation, reconciliation, dan BMR/BPR.', order: 13 },
          warehouse: { id: 112, title: 'Finished Goods Staging / Transfer Produk Jadi', description: 'Pelatihan staging produk jadi setelah Secondary Packing sebelum masuk gudang besar atau dispatch, dengan QA hold/released segregation, FEFO/FIFO, stock card, temperature/RH, BMR release, dan dispatch readiness. Bukan gudang bahan baku atau bahan kemas.', order: 14 },
          qc_lab: { id: 107, title: 'Quality Control Laboratory', description: 'Analisis mutu produk jadi: uji fisik dan kimia.', order: 15 },
          qa_office: { id: 105, title: 'Kantor Quality Assurance', description: 'Pelatihan fungsi Quality Assurance: review batch record, deviasi, CAPA, dan keputusan rilis produk.', order: 16 },
          ppic: { id: 108, title: 'PPIC', description: 'Pelatihan PPIC untuk perencanaan produksi dan pengendalian persediaan.', order: 17 },
          purchasing: { id: 109, title: 'Purchasing', description: 'Pelatihan pengadaan bahan baku dan vendor qualification.', order: 18 },
          engineering: { id: 110, title: 'Engineering', description: 'Pelatihan engineering, HVAC, kalibrasi, dan preventive maintenance.', order: 19 },
        };
        const meta = mockMeta[canonicalSlug];
        
        const mockScene: SceneData = {
          id: remoteScene?.id ?? meta.id,
          slug: canonicalSlug,
          canonical_slug: remoteScene?.canonical_slug ?? canonicalSlug,
          is_legacy: remoteScene?.is_legacy ?? false,
          title: remoteScene?.title || meta.title,
          description: remoteScene?.description || meta.description,
          order: remoteScene?.order ?? meta.order,
          priority: remoteScene?.priority ?? 'HIGH',
          difficulty: remoteScene?.difficulty ?? 'MEDIUM',
          estimated_minutes: remoteScene?.estimated_minutes ?? (isQA || isGmp || isRawMaterialWarehouse || isWarehouse ? 20 : (isTrain ? 10 : 15)),
          environment_asset: remoteScene?.environment_asset || canonicalSlug,
          is_locked: remoteScene?.is_locked ?? false,
          best_score: remoteScene?.best_score ?? null,
          attempts: remoteScene?.attempts ?? 0,
          required_previous_scene_id: remoteScene?.required_previous_scene_id ?? null,
          required_previous_scene_slug: remoteScene?.required_previous_scene_slug ?? null,
          required_previous_scene_title: remoteScene?.required_previous_scene_title ?? null,
          progress: remoteScene?.progress ?? null,
          user_progress: remoteScene?.user_progress ?? null,
          module: remoteScene?.module ?? null,
        };

        let mockSteps: SceneStep[] = [];
        if (isTrain) {
          mockSteps = [
            { id: 1, slug: 'briefing', title: 'Safety Briefing', description: 'Ikuti instruksi K3.', order: 1, is_required: true, scoring_weight: 50, max_score: 50, mistake_penalty: 0, interaction_type: 'dialogue' },
            { id: 2, slug: 'pretest', title: 'Pre-Test Safety', description: 'Selesaikan pre-test K3.', order: 2, is_required: true, scoring_weight: 50, max_score: 50, mistake_penalty: 10, interaction_type: 'quiz' }
          ];
        } else if (isGmp) {
          mockSteps = [
            { id: 1, slug: 'inspect-room', title: 'Inspect GMP Room Elements', description: 'Periksa lantai, dinding, coved corner, plafon, HVAC, return, tekanan, pintu, signage, dan equipment readiness.', order: 1, is_required: true, scoring_weight: 50, max_score: 50, mistake_penalty: 0, interaction_type: 'hotspot' },
            { id: 2, slug: 'readiness-checklist', title: 'Room Readiness Checklist', description: 'Lengkapi checklist kesiapan ruangan sebelum operasi.', order: 2, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 3, slug: 'mini-review', title: 'Mini Review', description: 'Jelaskan hubungan elemen ruangan standar CPOB.', order: 3, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'quiz' },
          ];
        } else if (isRawMaterialWarehouse) {
          mockSteps = [
            { id: 1, slug: 'receiving', title: 'Raw Material Receiving', description: 'Terima RM-001 dan verifikasi dokumen supplier, label penerimaan, serta kondisi kemasan.', order: 1, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'quarantine-qc', title: 'Quarantine and QC Sampling', description: 'Pastikan bahan tetap quarantine sampai sampling, testing, dan release selesai.', order: 2, is_required: true, scoring_weight: 25, max_score: 25, mistake_penalty: 5, interaction_type: 'hotspot' },
            { id: 3, slug: 'release-segregation', title: 'Released / Reject Segregation', description: 'Pisahkan released, quarantine, rejected, dan hold raw material secara fisik.', order: 3, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 4, slug: 'fefo-stock-card', title: 'FEFO and Stock Card', description: 'Periksa expiry priority, stock card, lokasi, status, dan traceability RM-001.', order: 4, is_required: true, scoring_weight: 25, max_score: 25, mistake_penalty: 5, interaction_type: 'form' },
            { id: 5, slug: 'transfer-dispensing', title: 'Transfer to Weighing / Dispensing', description: 'Siapkan released material untuk transfer terkendali ke weighing/dispensing.', order: 5, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isGran) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Pastikan area siap.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'hsg', title: 'Mixing & Granulation', description: 'Gunakan High Shear Granulator.', order: 2, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 3, slug: 'fbd', title: 'Fluid Bed Drying', description: 'Keringkan granul basah.', order: 3, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 4, slug: 'doc', title: 'Batch Record', description: 'Dokumentasikan proses.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isMix) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Pastikan area bebas dari batch sebelumnya.', order: 1, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'mat', title: 'Check Material', description: 'Verifikasi status material dan label.', order: 2, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 3, slug: 'load', title: 'Load Granules', description: 'Masukkan granul kering ke dalam IBC.', order: 3, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 4, slug: 'excip', title: 'Add Excipients', description: 'Tambahkan Magnesium Stearate & Aerosil.', order: 4, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 5, slug: 'mix', title: 'Mixing Process', description: 'Jalankan proses pencampuran sesuai BMR.', order: 5, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 6, slug: 'doc', title: 'Record Data', description: 'Isi catatan data proses blending.', order: 6, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'form' },
            { id: 7, slug: 'out', title: 'Transfer Out', description: 'Kirim produk ke ruang kompresi.', order: 7, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'machine' }
          ];
        } else if (isTab) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Pastikan area bersih dari batch sebelumnya.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'set', title: 'Machine Setup', description: 'Atur bobot, kekerasan, dan kecepatan.', order: 2, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 3, slug: 'comp', title: 'Tablet Compression', description: 'Jalankan mesin tablet press.', order: 3, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 4, slug: 'ipc', title: 'IPC Check', description: 'Lakukan pemeriksaan hardness & friability.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 5, slug: 'doc', title: 'Batch Documentation', description: 'Isi catatan produksi tablet.', order: 5, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isCoat) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Cek kebersihan pan coating dan area kerja.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'verify', title: 'Core Tablet & Solution Verification', description: 'Verifikasi tablet inti dari Tabletting dan identitas larutan coating.', order: 2, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 3, slug: 'coat', title: 'Pan Rotation & Spraying', description: 'Atur pan speed, spray rate, atomizing air, dan mulai spraying setelah pan berputar.', order: 3, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 4, slug: 'dry', title: 'Airflow & Drying Control', description: 'Monitor inlet air, exhaust air, bed temperature, drying, coating time, dan weight gain.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 5, slug: 'ipc_bmr', title: 'IPC Visual Inspection & BMR', description: 'Periksa visual uniformity, defect, weight gain, dan lengkapi BMR/SOP.', order: 5, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isBlis) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Pastikan area pengemasan primer bersih.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'setup', title: 'Film & Foil Setup', description: 'Pasang PVC film dan Aluminum foil roll.', order: 2, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 3, slug: 'pack', title: 'Blister Packing', description: 'Jalankan proses pengemasan tablet.', order: 3, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 4, slug: 'ipc', title: 'Leak Test & IPC', description: 'Uji kebocoran blister dan kualitas sealing.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 5, slug: 'doc', title: 'Production Record', description: 'Isi catatan batch pengemasan.', order: 5, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isPack) {
          mockSteps = [
            { id: 1, slug: 'lc', title: 'Line Clearance', description: 'Pastikan area packing sekunder bersih.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'carton', title: 'Cartoning Process', description: 'Jalankan mesin cartoning otomatis.', order: 2, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 10, interaction_type: 'machine' },
            { id: 3, slug: 'coding', title: 'Coding & Vision', description: 'Verifikasi inkjet coding dan vision system.', order: 3, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 4, slug: 'qc', title: 'Checkweigher & Reject', description: 'Pemeriksaan berat dan handling produk reject.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 5, slug: 'final', title: 'Palletizing', description: 'Packing ke shipper box dan palletizing.', order: 5, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isWarehouse) {
          mockSteps = [
            { id: 1, slug: 'receiving', title: 'Finished Goods Staging Receiving', description: 'Terima PACK-001 produk jadi dari Secondary Packing ke area staging dan verifikasi dokumen transfer.', order: 1, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 2, slug: 'status', title: 'QA Hold / Release Segregation', description: 'Pastikan produk berada di zona hold for QA, QA released, hold, atau rejected sesuai status QA.', order: 2, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'hotspot' },
            { id: 3, slug: 'conditions', title: 'Staging Conditions', description: 'Periksa suhu, RH, cleaning status, dan kesiapan area staging.', order: 3, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 4, slug: 'stock', title: 'Stock Card and FEFO/FIFO', description: 'Update stock card PACK-001, lokasi staging, status QA, dan urutan FEFO/FIFO untuk dispatch.', order: 4, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'form' },
            { id: 5, slug: 'dispatch', title: 'Dispatch Readiness', description: 'Siapkan produk QA released untuk transfer ke finished goods warehouse dari dispatch staging.', order: 5, is_required: true, scoring_weight: 20, max_score: 20, mistake_penalty: 5, interaction_type: 'form' }
          ];
        } else if (isQA) {
          mockSteps = [
            { id: 1, slug: 'explore', title: 'Explore QA Office', description: 'Kenali area kerja QA.', order: 1, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 0, interaction_type: 'explore' },
            { id: 2, slug: 'docs', title: 'Review Documents', description: 'Buka dan baca dokumen QA.', order: 2, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 5, interaction_type: 'checklist' },
            { id: 3, slug: 'edu', title: 'Education Panels', description: 'Pelajari panel edukasi GMP.', order: 3, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 0, interaction_type: 'checklist' },
            { id: 4, slug: 'sort', title: 'QA vs QC Sorting', description: 'Klasifikasikan pernyataan QA atau QC.', order: 4, is_required: true, scoring_weight: 25, max_score: 25, mistake_penalty: 5, interaction_type: 'quiz' },
            { id: 5, slug: 'batch', title: 'Batch Review Decision', description: 'Review batch record dan buat keputusan rilis.', order: 5, is_required: true, scoring_weight: 35, max_score: 35, mistake_penalty: 10, interaction_type: 'form' },
          ];
        } else if (isQC) {
          mockSteps = [
            { id: 1, slug: 'receive', title: 'Sample Receipt', description: 'Terima dan verifikasi sampel dari produksi.', order: 1, is_required: true, scoring_weight: 10, max_score: 10, mistake_penalty: 0, interaction_type: 'checklist' },
            { id: 2, slug: 'physical', title: 'Physical Testing', description: 'Uji kekerasan, keregasan, dan waktu hancur.', order: 2, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 3, slug: 'chemical', title: 'Chemical Testing', description: 'Analisis HPLC dan uji disolusi.', order: 3, is_required: true, scoring_weight: 30, max_score: 30, mistake_penalty: 5, interaction_type: 'machine' },
            { id: 4, slug: 'doc', title: 'Data Entry', description: 'Input hasil pengujian ke sistem LIMS.', order: 4, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 0, interaction_type: 'form' },
            { id: 5, slug: 'decision', title: 'Final Decision', description: 'Tentukan status batch produk.', order: 5, is_required: true, scoring_weight: 15, max_score: 15, mistake_penalty: 10, interaction_type: 'checklist' },
          ];
        }
        
        set({ currentScene: mockScene, currentSteps: mockSteps, isLoading: false });
        return;
      }

      const sceneRes = await SceneService.getScene(canonicalSlug);
      const stepsRes = await SceneService.getSceneSteps(canonicalSlug);
      
      if (sceneRes?.success && stepsRes?.success) {
        set({ 
          currentScene: sceneRes.data, 
          currentSteps: stepsRes.data,
          isLoading: false 
        });
      } else {
        set({ error: 'Failed to load scene details. (Make sure slug "' + canonicalSlug + '" exists in DB)', isLoading: false });
      }
    } catch (e: any) {
      set({ error: e.message || 'Error loading scene', isLoading: false });
    }
  }
}));
