export type SceneRouteType = 'lobby' | 'training' | 'production' | 'support';

const productionRooms = new Set(['weighing', 'granulation', 'final_mixing', 'tabletting', 'coating', 'blistering', 'secondary_packing']);

export function isProductionRoom(slug: string | null | undefined): boolean {
  return slug != null && productionRooms.has(slug);
}

export type SceneRouteStatus =
  | 'locked'
  | 'available'
  | 'completed'
  | 'remedial'
  | 'current'
  | 'next'
  | 'previous';

export type SceneRouteConfig = {
  sceneId: string;
  title: string;
  route: string;
  type: SceneRouteType;
  order: number;
  previousSceneId?: string;
  nextSceneId?: string;
  requiredRole?: Array<'student' | 'lecturer' | 'admin' | 'superadmin'>;
  defaultUnlocked: boolean;
  devUnlocked: boolean;
};

export const SCENE_ROUTES: Record<string, SceneRouteConfig> = {
  lobby: {
    sceneId: 'lobby',
    title: 'Lobby',
    route: '/lobby',
    type: 'lobby',
    order: 1,
    nextSceneId: 'training_room',
    defaultUnlocked: true,
    devUnlocked: true,
  },
  training_room: {
    sceneId: 'training_room',
    title: 'Training Room',
    route: '/scene/training_room',
    type: 'training',
    order: 2,
    previousSceneId: 'lobby',
    nextSceneId: 'hygiene',
    defaultUnlocked: true,
    devUnlocked: true,
  },
  hygiene: {
    sceneId: 'hygiene',
    title: 'Hygiene Area',
    route: '/scene/hygiene',
    type: 'production',
    order: 3,
    previousSceneId: 'training_room',
    nextSceneId: 'gowning',
    defaultUnlocked: true, // As requested: boleh unlocked setelah training (secara default kita anggap true untuk aksesibilitas)
    devUnlocked: true,
  },
  gowning: {
    sceneId: 'gowning',
    title: 'Gowning Room',
    route: '/scene/gowning',
    type: 'production',
    order: 4,
    previousSceneId: 'hygiene',
    nextSceneId: 'airlock',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  airlock: {
    sceneId: 'airlock',
    title: 'Airlock',
    route: '/scene/airlock',
    type: 'production',
    order: 5,
    previousSceneId: 'gowning',
    nextSceneId: 'production_corridor',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  production_corridor: {
    sceneId: 'production_corridor',
    title: 'Production Corridor',
    route: '/scene/production_corridor',
    type: 'production',
    order: 6,
    previousSceneId: 'airlock',
    nextSceneId: 'raw_material_warehouse',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  raw_material_warehouse: {
    sceneId: 'raw_material_warehouse',
    title: 'Raw Material Warehouse / Gudang Bahan Baku',
    route: '/scene/raw_material_warehouse',
    type: 'production',
    order: 6.5,
    previousSceneId: 'production_corridor',
    nextSceneId: 'weighing',
    defaultUnlocked: true,
    devUnlocked: true,
  },
  gmp_standard_room: {
    sceneId: 'gmp_standard_room',
    title: 'GMP Standard Room',
    route: '/scene/gmp_standard_room',
    type: 'training',
    order: 20,
    defaultUnlocked: true,
    devUnlocked: true,
  },
  weighing: {
    sceneId: 'weighing',
    title: 'Weighing Room',
    route: '/scene/weighing',
    type: 'production',
    order: 7,
    previousSceneId: 'raw_material_warehouse',
    nextSceneId: 'granulation',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  granulation: {
    sceneId: 'granulation',
    title: 'Granulation Room',
    route: '/scene/granulation',
    type: 'production',
    order: 8,
    previousSceneId: 'weighing',
    nextSceneId: 'final_mixing',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  final_mixing: {
    sceneId: 'final_mixing',
    title: 'Final Mixing Room / Ruang Pencampuran Akhir',
    route: '/scene/final_mixing',
    type: 'production',
    order: 9,
    previousSceneId: 'granulation',
    nextSceneId: 'tabletting',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  tabletting: {
    sceneId: 'tabletting',
    title: 'Tabletting Room / Ruang Kompresi Tablet',
    route: '/scene/tabletting',
    type: 'production',
    order: 10,
    previousSceneId: 'final_mixing',
    nextSceneId: 'coating',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  coating: {
    sceneId: 'coating',
    title: 'Coating Room / Ruang Penyalutan Tablet',
    route: '/scene/coating',
    type: 'production',
    order: 11,
    previousSceneId: 'tabletting',
    nextSceneId: 'blistering',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  blistering: {
    sceneId: 'blistering',
    title: 'Blistering Room / Ruang Pengemasan Primer Blister',
    route: '/scene/blistering',
    type: 'production',
    order: 12,
    previousSceneId: 'coating',
    nextSceneId: 'secondary_packing',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  secondary_packing: {
    sceneId: 'secondary_packing',
    title: 'Secondary Packing Room / Ruang Pengemasan Sekunder',
    route: '/scene/secondary_packing',
    type: 'production',
    order: 13,
    previousSceneId: 'blistering',
    nextSceneId: 'warehouse',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  warehouse: {
    sceneId: 'warehouse',
    title: 'Finished Goods Staging / Transfer Produk Jadi',
    route: '/scene/warehouse',
    type: 'production',
    order: 14,
    previousSceneId: 'secondary_packing',
    defaultUnlocked: false,
    devUnlocked: true,
  },
  
  // SUPPORT MODULES
  qc_lab: {
    sceneId: 'qc_lab',
    title: 'QC Lab',
    route: '/scene/qc_lab',
    type: 'support',
    order: 15,
    defaultUnlocked: true,
    devUnlocked: true,
  },
  qa_office: {
    sceneId: 'qa_office',
    title: 'QA Office',
    route: '/scene/qa_office',
    type: 'support',
    order: 16,
    defaultUnlocked: true,
    devUnlocked: true,
  },
  ppic: {
    sceneId: 'ppic',
    title: 'PPIC',
    route: '/scene/ppic',
    type: 'support',
    order: 17,
    defaultUnlocked: true,
    devUnlocked: true,
  },
  purchasing: {
    sceneId: 'purchasing',
    title: 'Purchasing',
    route: '/scene/purchasing',
    type: 'support',
    order: 18,
    defaultUnlocked: true,
    devUnlocked: true,
  },
  engineering: {
    sceneId: 'engineering',
    title: 'Engineering',
    route: '/scene/engineering',
    type: 'support',
    order: 19,
    defaultUnlocked: true,
    devUnlocked: true,
  }
};
