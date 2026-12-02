import React, { Suspense, useEffect, lazy } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProgress } from '@react-three/drei';
import EnterVRPanel from '../xr/EnterVRPanel';
import XRDebugPanel from '../xr/XRDebugPanel';
import PharmVRXRCanvas from '../xr/PharmVRXRCanvas';
import { useSceneStore } from '../../stores/useSceneStore';
import { sessionManager } from '../../services/SessionManager';
import { resolveSceneSlug } from '../../data/sceneSlug';

// ─── Lazy-loaded scene components (same registry as SceneRouter) ──────────────
// SceneWrapper is a legacy/alternative entry point. It shares the same lazy
// imports so Vite can deduplicate the chunks.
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

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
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
};

// ─── DOM loading overlay (shown while Three.js assets load) ──────────────────
function LoadingUI() {
  const { progress, active, total } = useProgress();
  const isLoading = !(progress >= 100 || (!active && total === 0));

  if (!isLoading) return null;

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
      backgroundColor: '#0f172a', zIndex: 999999,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      color: '#e2e8f0', fontFamily: 'sans-serif',
    }}>
      <div style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>MEMUAT SCENE 3D...</div>
      <div style={{ width: '280px', height: '10px', backgroundColor: '#334155', borderRadius: '5px', overflow: 'hidden' }}>
        <div style={{ width: `${progress}%`, height: '100%', backgroundColor: '#0ea5e9', transition: 'width 0.3s' }} />
      </div>
      <div style={{ marginTop: '12px', fontSize: '15px', color: '#94a3b8', fontWeight: 'bold' }}>{Math.round(progress)}%</div>
    </div>
  );
}

interface SceneWrapperProps {
  slugOverride?: string;
}

export default function SceneWrapper({ slugOverride }: SceneWrapperProps) {
  const { slug: paramSlug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const selectScene = useSceneStore(state => state.selectScene);
  const canEnterScene = useSceneStore(state => state.canEnterScene);
  const currentScene = useSceneStore(state => state.currentScene);
  const isLoading = useSceneStore(state => state.isLoading);
  const error = useSceneStore(state => state.error);

  const slug = resolveSceneSlug(slugOverride || paramSlug);

  useEffect(() => {
    if (!slug) return;
    let isMounted = true;

    const init = async () => {
      try {
        await selectScene(slug);
        const access = await canEnterScene(slug);
        if (isMounted && access.allowed) {
          await sessionManager.startSession(slug);
        }
      } catch (e) {
        console.error('SceneWrapper init failed', e);
      }
    };

    init();
    return () => { isMounted = false; };
  }, [slug, selectScene]);

  const SceneComponent = slug ? SCENE_COMPONENTS[slug] : null;
  const accessReason = slug ? useSceneStore.getState().getSceneAccessReason(slug) : null;
  const isLocked = Boolean(currentScene?.is_locked);

  if (isLocked && !isLoading) {
    return (
      <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
        <h2 style={{ color: '#facc15', marginBottom: '8px' }}>Scene Terkunci</h2>
        <p style={{ maxWidth: '520px', color: '#cbd5e1' }}>Selesaikan scene sebelumnya terlebih dahulu.</p>
        {currentScene?.required_previous_scene_slug && (
          <p style={{ color: '#93c5fd', fontWeight: 700 }}>Syarat: selesaikan {currentScene.required_previous_scene_slug}.</p>
        )}
        {accessReason && !currentScene?.required_previous_scene_slug && (
          <p style={{ color: '#93c5fd', fontWeight: 700 }}>{accessReason}</p>
        )}
        <button onClick={() => navigate('/lobby')} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', marginTop: '20px', cursor: 'pointer' }}>
          Kembali ke Lobby
        </button>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px', textAlign: 'center' }}>
        <h2 style={{ color: '#ef4444' }}>ERROR LOADING DATA</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/lobby')} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', marginTop: '20px', cursor: 'pointer' }}>
          Kembali ke Lobby
        </button>
      </div>
    );
  }

  if (!SceneComponent && !isLoading) {
    return (
      <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0f172a', color: 'white', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <h2>Scene "{slug || 'unknown'}" Tidak Ditemukan</h2>
        <button onClick={() => navigate('/lobby')} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '5px', marginTop: '20px', cursor: 'pointer' }}>
          Kembali ke Lobby
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#0f172a', position: 'relative' }}>
      <EnterVRPanel />
      <XRDebugPanel />
      {isLoading && <LoadingUI />}
      <PharmVRXRCanvas>
        {SceneComponent && (
          <Suspense fallback={null}>
            <SceneComponent />
          </Suspense>
        )}
      </PharmVRXRCanvas>
    </div>
  );
}
