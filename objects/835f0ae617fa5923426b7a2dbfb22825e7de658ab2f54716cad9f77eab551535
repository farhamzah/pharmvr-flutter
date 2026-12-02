import { SCENE_ROUTES } from '../../data/sceneRoutes';
// Route order agrees with the accepted 13-scene / 67-evidence source fixture.
// This is a display catalog; order never authorizes access.
export const LOBBY_CANONICAL_SCENES=Object.values(SCENE_ROUTES).filter(r=>r.type==='production').sort((a,b)=>a.order-b.order);
export const LOBBY_ORIENTATION_SCENES=Object.values(SCENE_ROUTES).filter(r=>r.type==='training').sort((a,b)=>a.order-b.order);
export const LOBBY_SUPPORT_SCENES=Object.values(SCENE_ROUTES).filter(r=>r.type==='support').sort((a,b)=>a.order-b.order);
export const MAP_LABELS:Record<string,string>={hygiene:'Hygiene',gowning:'Gowning',airlock:'Airlock',production_corridor:'Koridor',raw_material_warehouse:'Bahan baku',weighing:'Penimbangan',granulation:'Granulasi',final_mixing:'Pencampuran',tabletting:'Kompresi',coating:'Penyalutan',blistering:'Blister',secondary_packing:'Pengemasan',warehouse:'Produk jadi'};
export const factoryNode=(i:number):[number,number,number]=>i<7?[-2.22+i*.74,1.12,-1.12]:[2.22-(i-7)*.89,1.12,.05];
