import React, { Suspense, useEffect, useMemo, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { Text, RoundedBox } from '@react-three/drei';
import { useSceneStore } from '../../stores/useSceneStore';
import { sessionManager } from '../../services/SessionManager';
import { resolveSceneSlug } from '../../data/sceneSlug';
import { getCleanroomSceneContract } from '../../data/sceneContracts';
import { validateCleanroomSceneContract } from '../../utils/validateCleanroomSceneContract';

const PRODUCTION_KIT_DEMO_PATH = '/dev/production-kit-demo';
const PRODUCTION_KIT_DEMO_SLUG = 'production_kit_demo';

// ─── Lazy-loaded scene components ────────────────────────────────────────────
// Each scene is a separate dynamic chunk — only loaded when the user navigates
// to that route. This is the primary driver of bundle size reduction.

const LobbyScene = lazy(() => import('../../scenes/LobbyScene'));
const TrainingRoomScene = lazy(() => import('../../scenes/TrainingRoomScene'));
const HygieneScene = lazy(() => import('../../scenes/HygieneScene'));
const GowningScene = lazy(() => import('../../scenes/GowningScene'));
const AirlockScene = lazy(() => import('../../scenes/AirlockScene'));
const ProductionCorridorScene = lazy(() => import('../../scenes/ProductionCorridorScene'));
const RawMaterialWarehouseScene = lazy(() => import('../../scenes/RawMaterialWarehouseScene'));
const GmpStandardRoomScene = lazy(() => import('../../scenes/GmpStandardRoomScene'));
const WeighingRoomScene = lazy(() => import('../../scenes/WeighingRoomScene'));
const GranulationRoomScene = lazy(() => import('../../scenes/GranulationRoomScene'));
const FinalMixingRoomScene = lazy(() => import('../../scenes/FinalMixingRoomScene'));
const TablettingRoomScene = lazy(() => import('../../scenes/TablettingRoomScene'));
const CoatingRoomScene = lazy(() => import('../../scenes/CoatingRoomScene'));
const BlisteringRoomScene = lazy(() => import('../../scenes/BlisteringRoomScene'));
const SecondaryPackingRoomScene = lazy(() => import('../../scenes/SecondaryPackingRoomScene'));
const QCLabScene = lazy(() => import('../../scenes/QCLabScene'));
const QAOfficeScene = lazy(() => import('../../scenes/QAOfficeScene'));
const WarehouseRoomScene = lazy(() => import('../../scenes/WarehouseRoomScene'));
const ProductionKitDemoScene = import.meta.env.DEV
  ? lazy(() => import('../../scenes/production-kit-demo/ProductionKitDemoScene'))
  : null;

// ─── Support placeholder scenes (inline — very small) ────────────────────────
function SupportPlaceholderScene({ title, description }: { title: string; description: string }) {
  const navigate = useNavigate();
  const [isCompleting, setIsCompleting] = React.useState(false);

  const handleComplete = async () => {
    if (isCompleting) return;
    setIsCompleting(true);
    await sessionManager.completeCurrentScene({
      scene_title: title,
      completion_type: 'support_placeholder',
    });
    navigate('/lobby');
  };

  return (
    <group position={[0, 1.4, -2.4]}>
      <RoundedBox args={[2.6, 1.55, 0.08]} radius={0.04}>
        <meshStandardMaterial color="#102033" roughness={0.45} />
      </RoundedBox>
      <Text position={[0, 0.48, 0.06]} fontSize={0.14} color="#e2e8f0" anchorX="center" fontWeight="bold">
        {title}
      </Text>
      <Text position={[0, 0.17, 0.06]} fontSize={0.065} color="#cbd5e1" anchorX="center" maxWidth={2.2} textAlign="center">
        {description}
      </Text>
      <group position={[0, -0.22, 0.08]} onClick={handleComplete}>
        <RoundedBox args={[1.25, 0.22, 0.04]} radius={0.03}>
          <meshStandardMaterial color={isCompleting ? '#64748b' : '#22c55e'} roughness={0.35} />
        </RoundedBox>
        <Text position={[0, 0, 0.04]} fontSize={0.052} color="#ffffff" anchorX="center" anchorY="middle">
          {isCompleting ? 'MENYIMPAN...' : 'SELESAIKAN SCENE'}
        </Text>
      </group>
      <group position={[0, -0.52, 0.08]} onClick={() => navigate('/lobby')}>
        <RoundedBox args={[1.1, 0.22, 0.04]} radius={0.03}>
          <meshStandardMaterial color="#0ea5e9" roughness={0.35} />
        </RoundedBox>
        <Text position={[0, 0, 0.04]} fontSize={0.055} color="#ffffff" anchorX="center" anchorY="middle">
          KEMBALI KE LOBBY
        </Text>
      </group>
    </group>
  );
}

const PPICScene = () => (
  <SupportPlaceholderScene
    title="PPIC"
    description="Area edukasi perencanaan produksi dan pengendalian persediaan. Scene khusus akan disambungkan setelah kontrak backend siap."
  />
);

const PurchasingScene = () => (
  <SupportPlaceholderScene
    title="Purchasing"
    description="Area edukasi pengadaan bahan baku, vendor qualification, dan alur dokumen pembelian sesuai CPOB."
  />
);

const EngineeringScene = () => (
  <SupportPlaceholderScene
    title="Engineering"
    description="Area edukasi utilitas, HVAC, kalibrasi, dan preventive maintenance fasilitas produksi farmasi."
  />
);

// ─── Scene registry ───────────────────────────────────────────────────────────
// Values are React.LazyExoticComponent or plain FC (for tiny inline scenes).
const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  'lobby': LobbyScene,
  'training_room': TrainingRoomScene,
  'hygiene': HygieneScene,
  'gowning': GowningScene,
  'airlock': AirlockScene,
  'production_corridor': ProductionCorridorScene,
  'raw_material_warehouse': RawMaterialWarehouseScene,
  'gmp_standard_room': GmpStandardRoomScene,
  'weighing': WeighingRoomScene,
  'granulation': GranulationRoomScene,
  'final_mixing': FinalMixingRoomScene,
  'tabletting': TablettingRoomScene,
  'coating': CoatingRoomScene,
  'blistering': BlisteringRoomScene,
  'secondary_packing': SecondaryPackingRoomScene,
  'qc_lab': QCLabScene,
  'qa_office': QAOfficeScene,
  'warehouse': WarehouseRoomScene,
  'ppic': PPICScene,
  'purchasing': PurchasingScene,
  'engineering': EngineeringScene,
};

// Dev-only sandbox scenes stay outside SCENE_ROUTES and the official
// production path. They must not start sessions or affect unlock state.
const DEV_ONLY_SCENE_COMPONENTS: Record<string, React.ComponentType> = ProductionKitDemoScene
  ? { [PRODUCTION_KIT_DEMO_SLUG]: ProductionKitDemoScene }
  : {};

const getBrowserPathname = () => (
  typeof window === 'undefined' ? '/' : window.location.pathname
);

function useBrowserPathname() {
  const [pathname, setPathname] = React.useState(getBrowserPathname);

  useEffect(() => {
    const updatePathname = () => setPathname(getBrowserPathname());
    const interval = window.setInterval(updatePathname, 150);

    window.addEventListener('popstate', updatePathname);
    window.addEventListener('hashchange', updatePathname);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('popstate', updatePathname);
      window.removeEventListener('hashchange', updatePathname);
    };
  }, []);

  return pathname;
}

// ─── In-scene loading fallback (Three.js — rendered inside Canvas) ────────────
function VRLoadingFallback() {
  return (
    <group position={[0, 1.5, -2]}>
      <mesh>
        <boxGeometry args={[0.15, 0.15, 0.15]} />
        <meshBasicMaterial color="#0ea5e9" />
      </mesh>
      <Text position={[0, -0.25, 0]} fontSize={0.08} color="white" anchorX="center">
        LOADING SCENE...
      </Text>
    </group>
  );
}

/**
 * SceneRouter — reads the current URL and renders the matching scene inside
 * the persistent Canvas/XR context. Scene components are lazy-loaded so only
 * the active scene's JS is downloaded.
 */
export default function SceneRouter({ factoryLobby = false, onUiBusy }: { factoryLobby?: boolean; onUiBusy?:(busy:boolean)=>void }) {
  const pathname = useBrowserPathname();
  const currentScene = useSceneStore(state => state.currentScene);
  const isLoading = useSceneStore(state => state.isLoading);

  const slug = useMemo(() => {
    const path = pathname;
    if (import.meta.env.DEV && path === PRODUCTION_KIT_DEMO_PATH) {
      return PRODUCTION_KIT_DEMO_SLUG;
    }
    if (factoryLobby || path === '/lobby/factory') return 'lobby';
    if (path === '/warehouse' || path === '/gudang') return 'warehouse';
    const match = path.match(/^\/scene\/(.+)$/);
    if (match) return resolveSceneSlug(match[1]);
    return null;
  }, [pathname, factoryLobby]);
  const isDevOnlyScene = slug === PRODUCTION_KIT_DEMO_SLUG;

  useEffect(() => {
    if (!import.meta.env.DEV || !slug) return;
    const contract = getCleanroomSceneContract(slug);
    if (!contract) return;

    const result = validateCleanroomSceneContract(contract);
    if (result.errors.length > 0) {
      console.error(`[Cleanroom Contract] ${slug}: ERROR`, result);
      return;
    }
    if (result.warnings.length > 0) {
      console.warn(`[Cleanroom Contract] ${slug}: WARN`, result);
      return;
    }
    console.info(`[Cleanroom Contract] ${slug}: PASS`, result.checklist);
  }, [slug]);

  // Official routes are admitted by WebXRAuthGate before the Canvas mounts.
  const SceneComponent = slug
    ? SCENE_COMPONENTS[slug] ?? (import.meta.env.DEV ? DEV_ONLY_SCENE_COMPONENTS[slug] : undefined)
    : null;
  const isLocked = slug !== 'lobby' && !isDevOnlyScene && Boolean(currentScene?.is_locked);

  if (isLocked && !isLoading) {
    return (
      <group position={[0, 1.5, -2]}>
        <RoundedBox args={[3.2, 1.45, 0.08]} radius={0.04}>
          <meshStandardMaterial color="#102033" roughness={0.45} />
        </RoundedBox>
        <Text position={[0, 0.35, 0.06]} fontSize={0.16} color="#facc15" anchorX="center" fontWeight="bold">
          Scene Terkunci
        </Text>
        <Text position={[0, 0.05, 0.06]} fontSize={0.075} color="#cbd5e1" anchorX="center" maxWidth={2.7} textAlign="center">
          Selesaikan scene sebelumnya terlebih dahulu.
        </Text>
        {currentScene?.required_previous_scene_slug && (
          <Text position={[0, -0.18, 0.06]} fontSize={0.065} color="#93c5fd" anchorX="center" maxWidth={2.7} textAlign="center">
            {`Syarat: selesaikan ${currentScene.required_previous_scene_slug}.`}
          </Text>
        )}
        <group position={[0, -0.48, 0.08]} onClick={() => window.location.assign('/lobby')}>
          <RoundedBox args={[1.25, 0.24, 0.04]} radius={0.03}>
            <meshStandardMaterial color="#0ea5e9" roughness={0.35} />
          </RoundedBox>
          <Text position={[0, 0, 0.04]} fontSize={0.055} color="#ffffff" anchorX="center" anchorY="middle">
            KEMBALI KE LOBBY
          </Text>
        </group>
      </group>
    );
  }

  if (!SceneComponent) {
    return (
      <group position={[0, 1.5, -2]}>
        <Text fontSize={0.15} color="#ef4444" anchorX="center">
          Scene "{slug || 'unknown'}" tidak ditemukan
        </Text>
        <Text position={[0, -0.3, 0]} fontSize={0.08} color="#94a3b8" anchorX="center">
          Kembali ke Lobby melalui menu navigasi
        </Text>
      </group>
    );
  }

  return (
    <Suspense fallback={<VRLoadingFallback />}>
      {slug==='qa_office'?React.createElement(SceneComponent as React.ComponentType<{onUiBusy?:(busy:boolean)=>void}>,{onUiBusy}):<SceneComponent />}
    </Suspense>
  );
}
