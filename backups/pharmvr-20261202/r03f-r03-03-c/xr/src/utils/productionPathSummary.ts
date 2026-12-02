export const PRODUCTION_PATH_SLUG = 'solid_dosage_non_sterile';
export const PRODUCTION_PATH_TITLE = 'Non-Sterile Solid Dosage Production Path';
export const LATEST_COMPLETION_SUMMARY_STORAGE_KEY = 'pharmvr_latest_completion_summary';

export const PRODUCTION_PATH_SCENES = [
  'hygiene',
  'gowning',
  'airlock',
  'production_corridor',
  'weighing',
  'granulation',
  'final_mixing',
  'tabletting',
  'coating',
  'blistering',
  'secondary_packing',
  'warehouse',
] as const;

export type ProductionPathSceneSlug = typeof PRODUCTION_PATH_SCENES[number];

const isProductionPathScene = (sceneSlug: string): sceneSlug is ProductionPathSceneSlug =>
  PRODUCTION_PATH_SCENES.includes(sceneSlug as ProductionPathSceneSlug);

const uniqueStrings = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return Array.from(new Set(value.filter((item): item is string => typeof item === 'string')));
};

const numberOrUndefined = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;

export const buildProductionPathSummary = (
  currentSceneSlug: string,
  currentSceneSummary: Record<string, any> = {}
) => {
  const existingCompleted = uniqueStrings(currentSceneSummary.completed_scene_slugs);
  const completedSet = new Set(existingCompleted);

  if (isProductionPathScene(currentSceneSlug)) {
    completedSet.add(currentSceneSlug);
  }

  const completedSceneSlugs = PRODUCTION_PATH_SCENES.filter(sceneSlug => completedSet.has(sceneSlug));
  const pathCompleted = completedSceneSlugs.length === PRODUCTION_PATH_SCENES.length;

  const score = numberOrUndefined(currentSceneSummary.total_score)
    ?? numberOrUndefined(currentSceneSummary.score)
    ?? numberOrUndefined(currentSceneSummary.final_score);
  const visitedHotspots = uniqueStrings(currentSceneSummary.visited_hotspots);

  return {
    production_path_slug: PRODUCTION_PATH_SLUG,
    production_path_title: PRODUCTION_PATH_TITLE,
    total_scenes: PRODUCTION_PATH_SCENES.length,
    completed_scenes: completedSceneSlugs.length,
    completed_scene_slugs: completedSceneSlugs,
    last_completed_scene: currentSceneSlug,
    production_path_completed: pathCompleted,
    ...(score !== undefined ? { total_score: score, average_score: score } : {}),
    ...(visitedHotspots.length > 0 ? { total_hotspots_visited: visitedHotspots.length } : {}),
    ...(currentSceneSummary.reflection_completed === true ? { total_reflections_completed: 1 } : {}),
    generated_at: new Date().toISOString(),
  };
};

export const enrichCompletionSummaryWithProductionPath = (
  currentSceneSlug: string,
  completionSummary: Record<string, any>
) => {
  if (!isProductionPathScene(currentSceneSlug)) {
    return completionSummary;
  }

  const productionPathSummary = buildProductionPathSummary(currentSceneSlug, completionSummary);
  return {
    ...completionSummary,
    production_path_completed: productionPathSummary.production_path_completed,
    production_path_slug: PRODUCTION_PATH_SLUG,
    production_path_title: PRODUCTION_PATH_TITLE,
    production_path_summary: productionPathSummary,
  };
};
