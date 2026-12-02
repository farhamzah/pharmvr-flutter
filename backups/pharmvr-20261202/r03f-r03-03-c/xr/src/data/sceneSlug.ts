export const SCENE_SLUG_ALIASES: Record<string, string> = {
  'training-safety': 'training_room',
  'production-corridor': 'production_corridor',
  'final-mixing': 'final_mixing',
  mixing: 'final_mixing',
  qc: 'qc_lab',
  'qc-lab': 'qc_lab',
  qa: 'qa_office',
  'qa-office': 'qa_office',
  gudang: 'warehouse',
  'raw-material-warehouse': 'raw_material_warehouse',
  gudang_bahan_baku: 'raw_material_warehouse',
  'secondary-packing': 'secondary_packing',
};

export function resolveSceneSlug(inputSlug?: string | null): string | null {
  if (!inputSlug) return null;
  return SCENE_SLUG_ALIASES[inputSlug] ?? inputSlug;
}
