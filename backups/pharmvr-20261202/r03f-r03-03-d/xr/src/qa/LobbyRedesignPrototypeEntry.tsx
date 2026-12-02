
import { useCallback, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { configureTextBuilder } from 'troika-three-text';
import localFont from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
import { activateLiveWebglQa } from './liveWebglQaMode';
import { installLiveWebglQaNetworkFence } from './liveWebglQaNetwork';
import '../components/lobby/prototype/arrival.css';

async function start() {
  activateLiveWebglQa();
  installLiveWebglQaNetworkFence();
  configureTextBuilder({ defaultFontURL: localFont });
  const [{default: Arrival}, {default: World}, {useSceneStore}, {usePlatformDetection}, {default: ModeSelector}] = await Promise.all([
    import('../components/lobby/prototype/ArrivalPrototype'),
    import('../components/xr/PharmVRXRCanvas'),
    import('../stores/useSceneStore'),
    import('../services/platformDetector'),
    import('../components/ui/ModeSelector'),
  ]);
  useSceneStore.setState({
    scenes: [], backendScenes: [], sceneRegistrySource: 'fallback',
    sceneRegistryError: 'Preview lokal tanpa akun dan tanpa data belajar', isLoadingScenes: false,
  });
  function Preview() {
    const [factory, setFactory] = useState(false);
    const [returned, setReturned] = useState(false);
    usePlatformDetection();
    const onChangeArea = useCallback((target: 'factory' | 'atrium') => {
      setFactory(target === 'factory');
      setReturned(target === 'atrium');
    }, []);
    return <>
      <Arrival active={!factory} returningFromFactory={returned} preview onChangeArea={onChangeArea}
        renderWorld={(arrival, {covered, returnToPremium}) => <World arrival={arrival}
          factoryLobby={factory} onReturnPremium={returnToPremium} arrivalFade={covered}/>}
        probe={sample => { document.body.dataset.arrival = JSON.stringify(sample); }}
        onSound={kind => {
          const key = kind === 'step' ? 'stepSounds' : 'doorSounds';
          document.body.dataset[key] = String(Number(document.body.dataset[key] ?? 0) + 1);
        }}/>
      {factory && <ModeSelector/>}
    </>;
  }
  createRoot(document.getElementById('root')!).render(<BrowserRouter><Preview/></BrowserRouter>);
}

if (import.meta.env.DEV && window.location.pathname === '/qa/lobby-redesign.html') void start();

