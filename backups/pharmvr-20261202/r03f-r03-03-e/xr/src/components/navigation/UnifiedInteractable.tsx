import React, { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import {readSceneInputScope,subscribeSceneInputScope,sceneSelectionAllowed} from '../scene-ui/sceneInputScope';
import { Interactive, type XRController } from '@react-three/xr';
import { ALL_LOBBY_INPUT_MODES, LobbyInputMode, useLobbyInputMode } from './useLobbyInputMode';
import type { InteractionEngine } from '../../interaction/InteractionEngine';
import { dispatchLegacySelection } from '../../interaction/legacyBridge';
import {isPresentationPaused} from '../../features/player-resume-r01/presentationPause';

export type UnifiedInteractableState = {
  hovered: boolean;
  gazeProgress: number;
  inputMode: LobbyInputMode;
  disabled: boolean;
};

export type UnifiedSelection = {
  route: 'controller' | 'screen' | 'gaze';
  mode: LobbyInputMode;
};

type UnifiedInteractableProps = {
  id: string;
  label: string;
  onSelect: (input?: UnifiedSelection) => void;
  onGrip?: (controller: XRController) => void;
  onRelease?: (controller: XRController) => void;
  children: React.ReactNode | ((state: UnifiedInteractableState) => React.ReactNode);
  disabled?: boolean;
  allowedModes?: LobbyInputMode[];
  dwellMs?: number;
  type?: 'button' | 'teleport' | 'hotspot';
  semantic?: { engine: InteractionEngine; affordanceId: string };
  ui?: boolean;
};

export default function UnifiedInteractable({
  id,
  label,
  onSelect,
  onGrip,
  onRelease,
  children,
  disabled = false,
  allowedModes = ALL_LOBBY_INPUT_MODES,
  dwellMs = 3000,
  type = 'button',
  semantic,
  ui = false,
}: UnifiedInteractableProps) {
  const inputMode = useLobbyInputMode();
  const [hovered, setHovered] = useState(false);
  const [gazeProgress, setGazeProgress] = useState(0);
  const modeAllowed = allowedModes.includes(inputMode);
  const scope=useSyncExternalStore(subscribeSceneInputScope,readSceneInputScope);
  const isDisabled = disabled || !modeAllowed || Boolean(scope?.modal&&!ui);
  const gripAllowed = () => inputMode==='headset-controller'&&!isDisabled&&sceneSelectionAllowed(ui)&&!isPresentationPaused();

  const handleSelect = useCallback((route:UnifiedSelection['route']) => {
    if (isDisabled || !sceneSelectionAllowed(ui) || (!ui && isPresentationPaused())) return;
      if(route==='controller'&&inputMode!=='headset-controller')return;
      if(route==='screen'&&inputMode!=='desktop'&&inputMode!=='mobile')return;
      if(route==='gaze'&&inputMode!=='headset-gaze'&&inputMode!=='cardboard-gaze')return;
    if (semantic) {
      const device = inputMode === 'headset-controller' || inputMode === 'headset-gaze' ? 'xr'
        : inputMode === 'cardboard-gaze' ? 'cardboard' : inputMode;
      void dispatchLegacySelection(semantic.engine, semantic.affordanceId, device);
      return;
    }
    onSelect({route, mode: inputMode});
  }, [isDisabled, onSelect, semantic, inputMode,scope,ui]);

  const state = useMemo<UnifiedInteractableState>(() => ({
    hovered,
    gazeProgress,
    inputMode,
    disabled: isDisabled,
  }), [gazeProgress, hovered, inputMode, isDisabled]);

  const userData = useMemo(() => ({
    interactive: true,
    interactableId: id,
    interactableLabel: label,
    interactableType: type,
    allowedModes,
    gazeDwellMs: scope?.dwellMs??dwellMs,
    sceneUI:ui,
    disabled: isDisabled,
    onClick: () => handleSelect('gaze'),
    onGazeEnter: () => setHovered(true),
    onGazeLeave: () => {
      setHovered(false);
      setGazeProgress(0);
    },
    onGazeProgress: (progress: number) => setGazeProgress(progress),
  }), [allowedModes, dwellMs, handleSelect, id, isDisabled, label, type,scope,ui]);

  return (
    <Interactive
      onSelect={() => handleSelect('controller')}
      onSqueezeStart={onGrip ? event=>{if(gripAllowed())onGrip(event.target);} : undefined}
      onSqueezeEnd={onRelease ? event=>{if(gripAllowed())onRelease(event.target);} : undefined}
      onHover={() => {
        if (!isDisabled) { setHovered(true); semantic?.engine.select(semantic.affordanceId); }
      }}
      onBlur={() => {
        setHovered(false);
        setGazeProgress(0);
        semantic?.engine.select(null);
      }}
    >
      <group
        userData={userData}
        onClick={(event) => {
          event.stopPropagation();
          handleSelect('screen');
        }}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (!isDisabled) {
            setHovered(true);
            semantic?.engine.select(semantic.affordanceId);
            document.body.style.cursor = 'pointer';
          }
        }}
        onPointerOut={(event) => {
          event.stopPropagation();
          setHovered(false);
          setGazeProgress(0);
          semantic?.engine.select(null);
          document.body.style.cursor = 'default';
        }}
      >
        {typeof children === 'function' ? children(state) : children}
      </group>
    </Interactive>
  );
}
