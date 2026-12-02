import {lazy, useCallback, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {useFrame} from '@react-three/fiber';
import {Vector3, type Object3D} from 'three';
import {configureTextBuilder} from 'troika-three-text';
import localFont from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import {allDoorIds, factoryCorridorReturnZ} from '../components/lobby/prototype/arrivalLayout';
import {corridorPose, departments, factoryArrivalZ, factoryDestinations, factorySpawn, mapDesk, portalPoint, sceneReturnPose,
  viraDesk, viraPosition, type FactoryScene,
  type LobbyPose, type Portal} from '../components/lobby/factory/factoryLayout';
import {screenHeight, screenSize, screenWidth} from '../components/lobby/factory/FactoryTouchscreen';
import type {DoorDecision} from '../components/lobby/factory/FactoryHud';
import type {PreviewScene} from './FactoryR06Destination';
import '../components/lobby/prototype/arrival.css';
import FactoryPracticePretest from './FactoryPracticePretest';
import type {DepartmentId} from '../components/lobby/factory/factoryLayout';

const cameraReviews: Record<string, LobbyPose> = {
  front: factorySpawn,
  door: {x: 0, z: -5.56, yaw: 0, pitch: .055},
  back: {x: .05, z: -6.25, yaw: Math.PI, pitch: .055},
  left: {x: 4.65, z: 3.1, yaw: 1.27, pitch: .058},
  right: {x: -5.55, z: 3.30, yaw: -1.40, pitch: .062},
  center: {x: .42, z: 2.48, yaw: .91, pitch: -.165},
  touchscreen: {x: mapDesk.x, z: mapDesk.z + 2.02, yaw: 0, pitch: -.30},
  touchscreenMobile: {x: mapDesk.x + .82, z: mapDesk.z + 2.19, yaw: .06, pitch: -.245},
  vira: {x: viraPosition.x - .62, z: viraDesk.z + 1.23, yaw: -.27, pitch: -.13},
  viraWide: {x: viraPosition.x - 2.1, z: viraPosition.z + 2.06, yaw: -.93, pitch: -.07},
};
const premiumDoorReviews: Record<string, LobbyPose> = {
  vira: {x: 5.62, z: 4.52, yaw: -.29, pitch: -.11},
  'jelajah-pabrik': {x: 0, z: -3.55, yaw: 0, pitch: .035},
  'pintu-pabrik': {x: .06, z: -6.16, yaw: .025, pitch: .028},
  'pintu-training': {x: -4.56, z: -7.46, yaw: .12, pitch: .09},
};
const Destination = lazy(() => import('./FactoryR06Destination'));

function ReviewHitProbe() {
  const last = useRef(0);
  const world = useRef(new Vector3());
  useFrame(({camera, scene, size, clock}) => {
    if (clock.elapsedTime - last.current < .17) return;
    last.current = clock.elapsedTime;
    camera.updateMatrixWorld();
    const project = (object: Object3D, x: number, y: number, z: number) => {
      object.updateWorldMatrix(true, false);
      const point = object.localToWorld(world.current.set(x, y, z)).project(camera);
      return {x: (point.x + 1) * size.width / 2, y: (1 - point.y) * size.height / 2};
    };
    const arrivalDoors = Object.fromEntries(allDoorIds.flatMap(id => {
      const door = scene.getObjectByName('ArrivalDoor:' + id);
      const leaves = door?.getObjectByName('DoorLeaves');
      return door && leaves ? [[id, {leaf: leaves.children[1]?.position.x, hit: project(door, -.25, 1.65, .05)}]] : [];
    }));
    if (Object.keys(arrivalDoors).length) document.body.dataset.arrivalDoors = JSON.stringify(arrivalDoors);
    const premiumVira = scene.getObjectByName('PremiumVira');
    if (premiumVira) {
      const position = premiumVira.getWorldPosition(world.current).toArray();
      document.body.dataset.premiumVira = JSON.stringify({position, hit: project(premiumVira, 0, 1.25, .08)});
    }
    const screen = scene.getObjectByName('FacilityTouchscreen');
    if (!screen) return;
    const pixels = (x: number, y: number) =>
      project(screen, (x / screenWidth - .5) * screenSize[0], (.5 - y / screenHeight) * screenSize[1], 0);
    const vira = scene.getObjectByName('FactoryVira');
    const doors = Object.fromEntries(departments.map(portal => {
      const door = scene.getObjectByName('SceneDoor:' + portal.id);
      return [portal.id, door && project(door, -.09, 1.46, .10)];
    }));
    document.body.dataset.r06Hits = JSON.stringify({
      screen: {state: screen.userData, denah: pixels(702, 46), peralatan: pixels(897, 46),
        qc: pixels(210, 116), machine3: pixels(243, 324), machine2: pixels(243, 226), warehouse: pixels(454, 116)},
      vira: vira && project(vira, 0, 1.34, .105), doors,
    });
  });
  return null;
}

async function run() {
  configureTextBuilder({defaultFontURL: localFont});
  const [{default: Arrival}, {FactoryLobby}, {default: Canvas}, {useSceneStore}] =
    await Promise.all([
      import('../components/lobby/prototype/ArrivalPrototype'),
      import('../components/lobby/factory/FactoryLobby'),
      import('../components/xr/PharmVRXRCanvas'),
      import('../stores/useSceneStore'),
    ]);
  useSceneStore.setState({scenes: [], backendScenes: [], sceneRegistrySource: 'fallback', isLoadingScenes: false});
  const options = new URLSearchParams(location.search);
  const initialView = options.get('view') === 'premium' ? 'atrium' : 'factory';
  const approach = departments.find(portal => options.get('approach') === portal.id);
  const photo = approach ? {...portalPoint(approach, 0, options.get('door') === 'inner' ? -approach.depth + 1.16 : 1.32),
    yaw: approach.yaw, pitch: .035}
    : cameraReviews[options.get('photo') ?? 'front'] ?? factorySpawn;
  const premiumPhoto = initialView === 'atrium' ? premiumDoorReviews[options.get('photo') ?? ''] : undefined;
  const blocked = options.get('access') === 'locked';
  const completedAtEntry = options.get('pretest') === 'complete';
  const sound = (kind: 'step' | 'door') => {
    const key = kind === 'door' ? 'r06DoorSounds' : 'r06StepSounds';
    document.body.dataset[key] = String(Number(document.body.dataset[key] || 0) + 1);
  };

  function Review() {
    const [view, setView] = useState<'atrium' | 'factory' | PreviewScene>(initialView);
    const [entryPose, setEntryPose] = useState<LobbyPose>(photo);
    const [returnPose, setReturnPose] = useState<LobbyPose>();
    const [returningFromTraining, setReturningFromTraining] = useState(false);
    const completedPractice = useRef(new Set<DepartmentId>());
    const change = useCallback((target: 'atrium' | 'factory', pose?: LobbyPose) => {
      setReturningFromTraining(false);
      if (target === 'factory') setEntryPose(corridorPose(pose, factoryArrivalZ) ?? factorySpawn);
      else setReturnPose(corridorPose(pose, factoryCorridorReturnZ));
      setView(target);
    }, []);
    const back = useCallback((pose: LobbyPose) => change('atrium', pose), [change]);
    const check = useCallback(async (portal: Portal): Promise<DoorDecision> => {
      if (blocked || portal.id === 'premium') return {state: 'locked', reason: 'Akses belajar memerlukan akun dan keputusan backend.'};
      if (portal.id === 'rnd') return {state: 'unavailable', reason: 'Ruang R&D belum tersedia.'};
      if (portal.id === 'secondary_packing') return {state: 'unavailable', reason: 'Latihan lokal Secondary Packing belum tersedia. Gunakan akses resmi dan prasyarat modul pada aplikasi.'};
      if (completedAtEntry || completedPractice.current.has(portal.id)) {
        return portal.scene ? {state: 'ready', reason: 'Latihan lokal selesai · ruang siap dibuka.'}
          : {state: 'unavailable', reason: 'Ruang General Affair belum tersedia.'};
      }
      return {state: 'pretest', moduleSlug: portal.scene ?? portal.id, reason: 'Kerjakan 10 soal latihan untuk pratinjau.'};
    }, []);
    const enter = useCallback((scene: FactoryScene) => {
      if (!blocked) setView(scene);
    }, []);
    const checkTrainingAccess = useCallback(async (): Promise<DoorDecision> => blocked
      ? {state: 'locked', reason: 'Akses Training Center ditolak pada skenario uji.'}
      : {state: 'ready', reason: 'Akses orientasi lokal'}, []);
    const enterTraining = useCallback(() => {
      if (!blocked) setView('training_room');
    }, []);
    const destination = view !== 'atrium' && view !== 'factory' ? view : undefined;
    const portal = departments.find(item => destination && item.scene === destination);
    return <>
      <FactoryLobby active={view === 'factory'} initialPose={entryPose} preview authorityContext="r06-offline-review"
        checkAccess={check} onReturn={back} onEnter={enter} onSound={sound}
        renderPractice={(door, close) => door.id === 'premium' || door.id === 'secondary_packing' || door.id === 'rnd' ? null : <FactoryPracticePretest
          department={door.id} hasDestination={Boolean(door.scene)} onClose={close}
          onComplete={() => {if (door.id !== 'premium') completedPractice.current.add(door.id);}}/>}
        probe={sample => { document.body.dataset.r06 = JSON.stringify(sample); }}
        renderWorld={(world, factoryFade) => <Arrival active={view === 'atrium'} preview
          initialPose={premiumPhoto} returningFromFactory={!returningFromTraining && Boolean(returnPose)} returnPose={returnPose}
          returningFromTraining={returningFromTraining} onChangeArea={change} onSound={sound}
          checkTrainingAccess={checkTrainingAccess} onEnterTraining={enterTraining}
          probe={sample => { document.body.dataset.arrival = JSON.stringify(sample); }}
          renderWorld={(atrium, {covered}) => <Canvas arrival={destination ? <Destination destination={destination}/>
            : <>{world ?? atrium}<ReviewHitProbe/></>}
            arrivalFade={covered || factoryFade}/>}
        />}/>
      {destination && destination !== 'training_room' && portal && <>
        <button className="r06-scene-return" onClick={() => {
          delete document.body.dataset.r06Destination;
          setEntryPose(sceneReturnPose(portal)); setView('factory');
        }}>
          Kembali ke Factory Lobby
        </button>
        <div className="r06-scene-preview" data-r06-hygiene={destination === 'hygiene' ? '' : undefined}>
          {factoryDestinations[destination].title} · PRATINJAU LOKAL
        </div>
      </>}
      {destination === 'training_room' && <>
        <button className="r06-scene-return" onClick={() => {
          setReturningFromTraining(true); setView('atrium');
        }}>Kembali ke Learning Gallery</button>
        <div className="r06-scene-preview">TRAINING CENTER · PRATINJAU LOKAL</div>
      </>}
    </>;
  }
  createRoot(document.getElementById('root')!).render(<BrowserRouter><Review/></BrowserRouter>);
}

if (import.meta.env.DEV && window.location.pathname === '/qa/factory-r06.html') void run();

