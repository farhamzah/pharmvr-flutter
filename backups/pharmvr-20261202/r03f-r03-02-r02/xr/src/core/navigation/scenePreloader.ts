/**
 * Scene Preloader — PharmVR VRXR
 *
 * Triggers background chunk download for the NEXT scene in the production path
 * so the user experiences near-instant navigation when they click "NEXT →".
 *
 * Rules:
 * - Only preloads ONE scene at a time (the immediate next scene).
 * - Never blocks the render thread — all imports are fire-and-forget.
 * - Failures are silently swallowed; the app works fine without preloading.
 * - Does NOT preload support scenes (QC/QA/Warehouse) — they are optional.
 */

/** Map of scene slug → dynamic import factory for its chunk. */
const SCENE_IMPORT_MAP: Record<string, () => Promise<unknown>> = {
    lobby: () => import('../../scenes/LobbyScene'),
    training_room: () => import('../../scenes/TrainingRoomScene'),
    hygiene: () => import('../../scenes/HygieneScene'),
    gowning: () => import('../../scenes/GowningScene'),
    airlock: () => import('../../scenes/AirlockScene'),
    production_corridor: () => import('../../scenes/ProductionCorridorScene'),
    raw_material_warehouse: () => import('../../scenes/RawMaterialWarehouseScene'),
    gmp_standard_room: () => import('../../scenes/GmpStandardRoomScene'),
    weighing: () => import('../../scenes/WeighingRoomScene'),
    granulation: () => import('../../scenes/GranulationRoomScene'),
    final_mixing: () => import('../../scenes/FinalMixingRoomScene'),
    tabletting: () => import('../../scenes/TablettingRoomScene'),
    coating: () => import('../../scenes/CoatingRoomScene'),
    blistering: () => import('../../scenes/BlisteringRoomScene'),
    secondary_packing: () => import('../../scenes/SecondaryPackingRoomScene'),
    qc_lab: () => import('../../scenes/QCLabScene'),
    qa_office: () => import('../../scenes/QAOfficeScene'),
    warehouse: () => import('../../scenes/WarehouseRoomScene'),
};

/** Production path order — used to determine the next scene. */
const PRODUCTION_PATH_ORDER: string[] = [
    'lobby',
    'training_room',
    'hygiene',
    'gowning',
    'airlock',
    'production_corridor',
    'raw_material_warehouse',
    'weighing',
    'granulation',
    'final_mixing',
    'tabletting',
    'coating',
    'blistering',
    'secondary_packing',
    'warehouse',
];

/** Track which scenes have already been preloaded to avoid redundant fetches. */
const preloadedScenes = new Set<string>();

/**
 * Preload the chunk for a specific scene slug.
 * Safe to call multiple times — deduplicates automatically.
 */
export function preloadScene(sceneSlug: string): void {
    if (!sceneSlug || preloadedScenes.has(sceneSlug)) return;

    const importFn = SCENE_IMPORT_MAP[sceneSlug];
    if (!importFn) return;

    preloadedScenes.add(sceneSlug);

    // Fire-and-forget — never await, never block
    importFn().catch(() => {
        // Remove from set so it can be retried later if needed
        preloadedScenes.delete(sceneSlug);
    });
}

/**
 * Preload the next scene in the production path after `currentSceneSlug`.
 * Only preloads one scene. Does nothing if current is the last scene.
 */
export function preloadNextProductionScene(currentSceneSlug: string): void {
    const idx = PRODUCTION_PATH_ORDER.indexOf(currentSceneSlug);
    if (idx === -1 || idx >= PRODUCTION_PATH_ORDER.length - 1) return;

    const nextSlug = PRODUCTION_PATH_ORDER[idx + 1];
    preloadScene(nextSlug);
}

/**
 * Preload a scene by its explicit next scene ID (from SCENE_ROUTES config).
 * Use this when you already know the next scene ID from the navigation panel.
 */
export function preloadSceneById(nextSceneId: string | null | undefined): void {
    if (!nextSceneId) return;
    preloadScene(nextSceneId);
}
