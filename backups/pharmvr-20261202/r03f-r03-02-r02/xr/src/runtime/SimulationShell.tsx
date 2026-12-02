import React, { useEffect, useState } from 'react';
import { Html } from '@react-three/drei';
import { useXR } from '@react-three/xr';
import { useDeviceModeStore } from '../stores/useDeviceModeStore';
import type { RuntimeContext, ShellPresentation, SemanticStatus } from './contracts';
import { selectShellPresentation } from './contracts';
import { shellTokenStyle } from './designTokens';
import { initialShellState, normalizeShellState, transitionShellState } from './shellState';
import './SimulationShell.css';
import { InteractionPrompt } from '../interaction/InteractionPrompt';
import { InspectionInputSurface } from '../inspection/InspectionInputSurface';
import { inspectionExitIntent, inspectionResetIntent } from '../inspection/inspectionInput';

const statusPresentation: Record<SemanticStatus, { icon: string; label: string }> = {
  information: { icon: 'i', label: 'Informasi' },
  success: { icon: '✓', label: 'Berhasil' },
  warning: { icon: '!', label: 'Perhatian' },
  error: { icon: '×', label: 'Penting' },
};

export function SceneViewport({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function SimulationHeader({ runtime }: { runtime: RuntimeContext }) {
  return <header data-shell-region="SimulationHeader" className="phvr-shell-header">
    <span className="phvr-shell-brand" aria-label="PharmVR">PharmVR</span>
    <span className="phvr-shell-heading">{runtime.inspectionPresentation
      ? `Inspeksi Komponen · ${runtime.inspectionPresentation.component.displayName}` : runtime.scene.title}</span>
    {!runtime.inspectionPresentation && runtime.focusPresentation && <span className="phvr-shell-focus-state" data-focus-state="active">
      Mode Fokus · {runtime.focusPresentation.objectLabel}
    </span>}
    <span className="phvr-shell-session" aria-label="Status sesi">
      {runtime.sessionPresentation?.stateLabel ?? 'Status sesi —'}
    </span>
    <span className="phvr-shell-elapsed" aria-label="Waktu berjalan">
      {runtime.sessionPresentation?.elapsedLabel ?? 'Waktu —'}
    </span>
  </header>;
}

export function ObjectivePanel({ runtime, expanded, onToggle }: {
  runtime: RuntimeContext; expanded: boolean; onToggle: () => void;
}) {
  const progress = runtime.objective.stepProgress;
  const showProgress = progress && progress.total > 0 && progress.current >= 0 && progress.current <= progress.total;
  // Drei Html bubbles to the canvas event target. Consume this panel's DOM
  // gestures after its controls handle them, without cancelling native defaults.
  const isolate = runtime.scene.slug === 'tabletting'
    ? (event: React.SyntheticEvent) => event.stopPropagation() : undefined;
  return <section id="phvr-shell-objective" data-shell-region="ObjectivePanel"
    onPointerDown={isolate} onPointerMove={isolate} onPointerUp={isolate} onPointerCancel={isolate}
    onClick={isolate} onDoubleClick={isolate}
    onMouseDown={isolate} onMouseMove={isolate} onMouseUp={isolate}
    onTouchStart={isolate} onTouchMove={isolate} onTouchEnd={isolate} onTouchCancel={isolate}
    onWheel={isolate}
    aria-label="Tugas saat ini" data-open={expanded} className="phvr-shell-objective">
    <div className="phvr-shell-objective-heading">
      <span className="phvr-shell-panel-label">TUGAS SAAT INI</span>
      <button type="button" data-shell-action="task" aria-controls="phvr-shell-objective-content"
        aria-expanded={expanded} aria-label={expanded ? 'Tutup panel tugas' : 'Buka panel tugas'}
        title={expanded ? 'Tutup panel tugas' : 'Buka panel tugas'} onClick={onToggle}>
        <span aria-hidden="true">{expanded ? '⌃' : '⌄'}</span>
      </button>
    </div>
    <div id="phvr-shell-objective-content" hidden={!expanded}>
    <h2>{runtime.objective.label}</h2>
    <p className="phvr-shell-activity-label">Tahap aktif</p>
    <p className="phvr-shell-current-activity">{runtime.objective.currentActivity}</p>
    {showProgress && <div className="phvr-shell-progress">
      <label htmlFor="phvr-shell-step-progress">Tahap {progress.current} dari {progress.total}</label>
      <progress id="phvr-shell-step-progress" value={progress.current} max={progress.total} />
    </div>}
    <span className="phvr-shell-state" data-state={runtime.objective.state}>
      <span aria-hidden="true">{runtime.objective.state === 'ready' ? '✓' : '•'}</span>
      {runtime.objective.state === 'ready' ? 'Siap' : 'Berlangsung'}
    </span>
    </div>
  </section>;
}

export function ContextInspector({ runtime, open }: { runtime: RuntimeContext; open: boolean }) {
  const hasContext = Boolean(runtime.overlays?.inspector);
  return <aside id="phvr-shell-inspector" data-shell-region="ContextInspector" aria-label="Informasi konteks"
    className="phvr-shell-inspector" hidden={!hasContext || !open} data-open={hasContext && open}>
    <div className="phvr-shell-panel-label">KONTEKS TERPILIH</div>
    <h2>{runtime.overlays?.inspectorTitle ?? 'Informasi konteks'}</h2>
    <div className="phvr-shell-inspector-content">{runtime.overlays?.inspector}</div>
  </aside>;
}

export function QuickActions({ runtime, mode, inspectorOpen, onInspectorToggle }: {
  mode: ShellPresentation;
  runtime: RuntimeContext; inspectorOpen: boolean;
  onInspectorToggle: () => void;
}) {
  const hasContext = Boolean(runtime.overlays?.inspector);
  return <nav data-shell-region="QuickActions" aria-label="Aksi tampilan simulasi" className="phvr-shell-actions">
    {!runtime.focusPresentation && <InteractionPrompt engine={runtime.interaction} device={mode === 'xr' ? 'xr' : mode} />}
    <div className="phvr-shell-action-buttons">
    {runtime.focusPresentation && <button type="button" className="phvr-shell-focus-exit"
      data-shell-action="focus-exit" data-semantic-action={runtime.focusPresentation.exitAction}
      onClick={runtime.focusPresentation.onExit}>← Kembali ke Ruangan</button>}
    {hasContext && <button type="button" data-shell-action="inspector" aria-controls="phvr-shell-inspector"
      aria-expanded={inspectorOpen} onClick={onInspectorToggle}>
      {inspectorOpen ? 'Tutup konteks' : 'Lihat konteks'}
    </button>}
    {runtime.quickActions?.map(slot => <button key={slot.id} type="button" data-shell-action={slot.id}
      disabled={slot.disabled || !slot.onActivate} onClick={slot.onActivate}
      title={slot.disabled || !slot.onActivate ? 'Belum tersedia' : undefined}>{slot.label}</button>)}
    </div>
  </nav>;
}

export function NotificationLayer({ runtime }: { runtime: RuntimeContext }) {
  const notice = runtime.overlays?.notification;
  return <div data-shell-region="NotificationLayer" className="phvr-shell-notification">
    {notice && <div data-status={notice.status} role={notice.status === 'error' ? 'alert' : 'status'}
      aria-live={notice.status === 'error' ? 'assertive' : 'polite'}>
      <span aria-hidden="true" className="phvr-shell-status-icon">{statusPresentation[notice.status].icon}</span>
      <span className="phvr-shell-status-copy"><strong>{statusPresentation[notice.status].label}</strong>{notice.message}</span>
    </div>}
  </div>;
}

export function OverlayLayer({ runtime }: { runtime: RuntimeContext }) {
  return <div data-shell-region="OverlayLayer" className="phvr-shell-overlay">
    {runtime.overlays?.overlay}
    {runtime.overlays?.caption
      ? <span data-caption-slot="true" role="status" aria-live="polite" className="phvr-shell-caption">
          {runtime.overlays.caption}
        </span>
      : <span data-caption-slot="true" className="phvr-shell-caption-placeholder" />}
  </div>;
}

export function DeviceAwareLayout({ mode, children, scene }: { mode: ShellPresentation; children: React.ReactNode; scene?: string }) {
  return <div data-shell-region="DeviceAwareLayout" data-mode={mode} data-scene={scene} className="phvr-shell"
    style={shellTokenStyle() as React.CSSProperties}>{children}</div>;
}

/** Presentation state never writes official score, evidence, progress or completion. */
export function ShellChrome({ runtime, mode }: { runtime: RuntimeContext; mode: ShellPresentation }) {
  const [ui, setUi] = useState(() => initialShellState(mode));
  const hasInspector = Boolean(runtime.overlays?.inspector);
  const inspectorOpen = hasInspector && ui.inspectorOpen && !(mode === 'mobile' && ui.taskOpen);
  useEffect(() => {
    setUi(current => normalizeShellState(current, mode, hasInspector));
  }, [hasInspector, mode]);
  useEffect(() => {
    if (mode === 'mobile' && runtime.scene.slug === 'hygiene' && runtime.focusPresentation)
      setUi(current => current.taskOpen ? { ...current, taskOpen: false } : current);
  }, [mode, runtime.scene.slug, Boolean(runtime.focusPresentation)]);
  useEffect(() => {
    if (runtime.scene.slug !== 'hygiene') return;
    const onLearning = () => setUi(current => ({...current,taskOpen:false}));
    window.addEventListener('phvr-hygiene-learning-open',onLearning);
    return () => window.removeEventListener('phvr-hygiene-learning-open',onLearning);
  }, [runtime.scene.slug]);
  const dispatch = (action: 'toggle-task' | 'toggle-inspector') =>
    setUi(current => transitionShellState(current, action, mode, hasInspector));

  const inspection = runtime.inspectionPresentation;
  // Tabletting action buttons must not also raycast into the machine behind Html.
  const isolateInspectionAction = runtime.scene.slug === 'tabletting'
    ? (event: React.SyntheticEvent) => event.stopPropagation() : undefined;
  if (inspection) return <DeviceAwareLayout mode={mode} scene={runtime.scene.slug}>
    <SimulationHeader runtime={runtime} />
    <InspectionInputSurface componentName={inspection.component.displayName} onInput={inspection.onInput} />
    <aside data-shell-region="InspectionPanel" className="phvr-inspection-panel"
      aria-label={`Informasi komponen ${inspection.component.displayName}`}
      data-inspection-yaw={inspection.view.yaw} data-inspection-pitch={inspection.view.pitch}
      data-inspection-zoom={inspection.view.zoom}>
      <div className="phvr-shell-panel-label">INSPEKSI KOMPONEN</div>
      <h2>{inspection.component.displayName}</h2>
      {inspection.component.shortDescription !== 'CONTENT_VALIDATION_REQUIRED' &&
        <p>{inspection.component.shortDescription}</p>}
      {inspection.component.functionSummary && <p>{inspection.component.functionSummary}</p>}
      {inspection.component.contentValidationStatus==='VALIDATED'&&<>{inspection.component.shortFunction&&<p>{inspection.component.shortFunction}</p>}{inspection.component.learningFocus&&<p>{inspection.component.learningFocus}</p>}</>}
      <p className="phvr-inspection-gesture-help">Seret untuk memutar · roda mouse atau cubit untuk zoom</p>
      <span className="phvr-inspection-deferred">Dokumen dan VIRA: belum tersedia</span>
    </aside>
    <nav data-shell-region="InspectionActions" className="phvr-inspection-actions" aria-label="Aksi inspeksi komponen"
      onPointerDown={isolateInspectionAction} onPointerMove={isolateInspectionAction}
      onPointerUp={isolateInspectionAction} onPointerCancel={isolateInspectionAction}
      onClick={isolateInspectionAction} onDoubleClick={isolateInspectionAction}
      onMouseDown={isolateInspectionAction} onMouseMove={isolateInspectionAction} onMouseUp={isolateInspectionAction}
      onTouchStart={isolateInspectionAction} onTouchMove={isolateInspectionAction}
      onTouchEnd={isolateInspectionAction} onTouchCancel={isolateInspectionAction}
      onWheel={isolateInspectionAction}>
      <button type="button" data-shell-action="inspection-reset" data-semantic-action="RESET_VIEW"
        onClick={() => inspection.onInput(inspectionResetIntent(mode === 'mobile' ? 'mobile' : 'desktop'))}>Reset View</button>
      <button type="button" data-shell-action="inspection-exit" data-semantic-action="EXIT_INSPECTION"
        className="phvr-shell-focus-exit"
        onClick={() => inspection.onInput(inspectionExitIntent(mode === 'mobile' ? 'mobile' : 'desktop'))}>
        ← Kembali ke {inspection.returnTargetLabel}</button>
    </nav>
    <NotificationLayer runtime={runtime} />
    {runtime.audioControls}
  </DeviceAwareLayout>;

  return <DeviceAwareLayout mode={mode} scene={runtime.scene.slug}>
    <SimulationHeader runtime={runtime} />
    <ObjectivePanel runtime={runtime} expanded={ui.taskOpen} onToggle={() => dispatch('toggle-task')} />
    <ContextInspector runtime={runtime} open={inspectorOpen} />
    <QuickActions runtime={runtime} mode={mode} inspectorOpen={inspectorOpen}
      onInspectorToggle={() => dispatch('toggle-inspector')} />
    <NotificationLayer runtime={runtime} />
    {runtime.audioControls}
    <OverlayLayer runtime={runtime} />
  </DeviceAwareLayout>;
}

export function SimulationShell({ runtime, children }: { runtime: RuntimeContext; children: React.ReactNode }) {
  const { isPresenting } = useXR();
  const detectedMode = useDeviceModeStore(state => state.deviceMode);
  const mode = selectShellPresentation({ detectedMode, isXRPresenting: isPresenting });
  return <>
    <SceneViewport>{children}</SceneViewport>
    {(mode === 'desktop' || mode === 'mobile') &&
      <Html fullscreen calculatePosition={() => [0, 0]} style={{top: 0, left: 0}}
        zIndexRange={[10, 0]} className="phvr-shell-host">
        <ShellChrome runtime={runtime} mode={mode} />
      </Html>}
  </>;
}
