import React from 'react';
import { createRoot, type Root } from 'react-dom/client';

type MobileSceneCompletionOverlayProps = {
  visible: boolean;
  sceneSlug: string;
  title: string;
  description: string;
  currentStepLabel?: string;
  primaryLabel: string;
  secondaryLabel?: string;
  isSubmitting?: boolean;
  error?: string;
  onPrimary: () => void | Promise<void>;
  onSecondary?: () => void;
  debugInfo?: string;
  layout?: 'default' | 'compact' | 'granulation-guided-explore';
  launcherLabel?: string;
  viewRoomLabel?: string;
};

function useShouldRenderMobileOverlay(visible: boolean) {
  const [enabled, setEnabled] = React.useState(false);

  React.useEffect(() => {
    if (!visible || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const forceOverlay = params.get('mobile_overlay') === '1' || params.get('debug_mobile') === '1';
    const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const narrowViewport = window.matchMedia?.('(max-width: 900px)').matches ?? false;
    setEnabled(forceOverlay || coarsePointer || narrowViewport);
  }, [visible]);

  return enabled;
}

export function MobileSceneCompletionOverlay(props: MobileSceneCompletionOverlayProps) {
  const {
    visible,
    sceneSlug,
    title,
    description,
    currentStepLabel,
    primaryLabel,
    secondaryLabel,
    isSubmitting = false,
    error,
    onPrimary,
    onSecondary,
    debugInfo,
    layout = 'default',
  } = props;
  const shouldRender = useShouldRenderMobileOverlay(visible);
  const rootRef = React.useRef<Root | null>(null);
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const lastPrimaryActivationRef = React.useRef(0);

  React.useEffect(() => {
    if (typeof document === 'undefined') return;

    const host = document.createElement('div');
    host.setAttribute('data-pharmvr-mobile-overlay', sceneSlug);
    document.body.appendChild(host);
    hostRef.current = host;
    rootRef.current = createRoot(host);

    return () => {
      rootRef.current?.unmount();
      rootRef.current = null;
      host.remove();
      hostRef.current = null;
    };
  }, [sceneSlug]);

  const stopCanvasEvent = React.useCallback((event: React.SyntheticEvent) => {
    event.stopPropagation();
  }, []);

  const activatePrimary = React.useCallback((event: React.SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const now = Date.now();
    if (now - lastPrimaryActivationRef.current < 450) return;
    lastPrimaryActivationRef.current = now;
    void onPrimary();
  }, [onPrimary]);

  const overlay = shouldRender ? (
    <div
      data-scene-slug={sceneSlug}
      onPointerDown={stopCanvasEvent}
      onPointerUp={stopCanvasEvent}
      onTouchStart={stopCanvasEvent}
      onTouchEnd={stopCanvasEvent}
      onClick={stopCanvasEvent}
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2147483000,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 14px calc(14px + env(safe-area-inset-bottom, 0px))',
        pointerEvents: 'none',
        fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      <section
        aria-label={`${title} mobile completion`}
        style={{
          width: 'min(100%, 440px)',
          border: '1px solid rgba(125, 211, 252, 0.42)',
          borderRadius: 14,
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.96), rgba(15, 23, 42, 0.9))',
          color: '#e2e8f0',
          boxShadow: '0 18px 44px rgba(0, 0, 0, 0.4)',
          padding: 14,
          pointerEvents: 'auto',
          touchAction: 'manipulation',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: '#7dd3fc', letterSpacing: 0 }}>
            {title}
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'uppercase' }}>
            {sceneSlug}
          </div>
        </div>

        {currentStepLabel && (
          <div style={{ marginTop: 5, fontSize: 12, color: '#bfdbfe' }}>
            {currentStepLabel}
          </div>
        )}

        <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.35, color: '#dbeafe' }}>
          {description}
        </div>

        {debugInfo && (
          <div style={{ marginTop: 6, fontSize: 11, color: '#93c5fd' }}>
            {debugInfo}
          </div>
        )}

        {error && (
          <div style={{ marginTop: 8, fontSize: 12, color: '#fecaca' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              disabled={isSubmitting}
              style={{
                minHeight: 48,
                flex: '0 0 auto',
                border: '1px solid rgba(148, 163, 184, 0.55)',
                borderRadius: 10,
                background: 'rgba(30, 41, 59, 0.94)',
                color: '#e2e8f0',
                fontWeight: 700,
                padding: '0 14px',
              }}
            >
              {secondaryLabel}
            </button>
          )}
          <button
            type="button"
            onPointerUp={activatePrimary}
            onTouchEnd={activatePrimary}
            onClick={activatePrimary}
            disabled={isSubmitting}
            style={{
              minHeight: 48,
              flex: '1 1 auto',
              border: 0,
              borderRadius: 10,
              background: isSubmitting ? '#64748b' : '#16a34a',
              color: '#ffffff',
              fontSize: 15,
              fontWeight: 800,
              padding: '0 16px',
            }}
          >
            {primaryLabel}
          </button>
        </div>
      </section>
    </div>
  ) : null;

  // Presentation opt-in. The default element and all action callbacks stay unchanged.
  let presentedOverlay = overlay;
  if (overlay && layout === 'compact') {
    type LayoutElement = React.ReactElement<{ style: React.CSSProperties; children?: React.ReactNode }>;
    const section = overlay.props.children as LayoutElement;
    const parts = React.Children.toArray(section.props.children);
    const header = parts[0] as LayoutElement;
    const actions = parts[parts.length - 1] as LayoutElement;
    const headingParts = React.Children.toArray(header.props.children);
    const actionButtons = React.Children.map(actions.props.children, (child) => {
      if (!React.isValidElement(child)) return child;
      const button = child as LayoutElement;
      return React.cloneElement(button, {
        style: { ...button.props.style, minWidth: 48, maxWidth: '100%', whiteSpace: 'normal', overflowWrap: 'anywhere', padding: '8px 12px' },
      });
    });
    presentedOverlay = React.cloneElement(overlay, {
      'data-mobile-layout': 'compact',
      style: { ...overlay.props.style, left: 'auto', right: 8, top: 8, bottom: 'auto', padding: 0, width: 'min(280px, calc(100vw - 16px))' },
    }, React.cloneElement(section, {
      style: { ...section.props.style, boxSizing: 'border-box', width: '100%', maxHeight: 'calc(100dvh - 168px)', padding: 10, display: 'flex', flexDirection: 'column' },
    },
    <style key="compact-portrait-layout">{`
      @media (max-width: 480px) and (orientation: portrait) {
        [data-mobile-layout="compact"] { top: auto !important; bottom: 152px !important; }
        [data-mobile-layout="compact"] > section { max-height: min(236px, calc(100dvh - 320px)) !important; }
      }
    `}</style>,
    <details key="presentation" style={{ minHeight: 48, minWidth: 0, overflowY: 'auto', overscrollBehavior: 'contain' }}>
      <summary style={{ minHeight: 48, boxSizing: 'border-box', padding: '4px 2px', cursor: 'pointer', overflowWrap: 'anywhere' }}>
        {React.cloneElement(headingParts[0] as LayoutElement, { style: { ...(headingParts[0] as LayoutElement).props.style, display: 'inline' } })}
      </summary>
      <div style={{ padding: '0 2px 8px', overflowWrap: 'anywhere' }}>{headingParts.slice(1)}{parts.slice(1, -1)}</div>
    </details>,
    React.cloneElement(actions, {
      key: 'actions',
      style: { ...actions.props.style, flexWrap: 'wrap', flexShrink: 0, marginTop: 8 },
    }, actionButtons)));
  }

  const finalOverlay = layout === 'granulation-guided-explore' && shouldRender ? (
    <GranulationGuidedExplore {...props} activatePrimary={activatePrimary} stopCanvasEvent={stopCanvasEvent} />
  ) : presentedOverlay;

  React.useEffect(() => {
    rootRef.current?.render(finalOverlay);
  }, [finalOverlay]);

  return null;
}

// Explicit presentation opt-in; this component never owns a learning transition.
function GranulationGuidedExplore(props: MobileSceneCompletionOverlayProps & {
  activatePrimary: (event: React.SyntheticEvent) => void;
  stopCanvasEvent: (event: React.SyntheticEvent) => void;
}) {
  const [guided, setGuided] = React.useState(true);
  const launcher = React.useRef<HTMLButtonElement>(null);
  const closeButton = React.useRef<HTMLButtonElement>(null);
  const focusIntent = React.useRef(false);
  const panelId = React.useId();
  React.useLayoutEffect(() => {
    if (!focusIntent.current) return;
    (guided ? closeButton.current : launcher.current)?.focus();
    focusIntent.current = false;
  }, [guided]);
  const present = (open: boolean) => { focusIntent.current = true; setGuided(open); };
  const buttonStyle: React.CSSProperties = {
    minHeight: 48, minWidth: 48, maxWidth: '100%', boxSizing: 'border-box',
    whiteSpace: 'normal', overflowWrap: 'anywhere', padding: '10px 12px',
    border: '1px solid #7dd3fc', borderRadius: 10, background: '#15354a',
    color: '#ffffff', fontSize: 16, lineHeight: 1.25, fontWeight: 700,
  };
  return (
    <div data-scene-slug={props.sceneSlug} data-mobile-layout="granulation-guided-explore"
      data-presentation-mode={guided ? 'guided' : 'explore'}
      onPointerDown={props.stopCanvasEvent} onPointerUp={props.stopCanvasEvent}
      onTouchStart={props.stopCanvasEvent} onTouchEnd={props.stopCanvasEvent} onClick={props.stopCanvasEvent}
      style={{ position: 'fixed', top: 8, left: guided ? 8 : 'auto', right: guided ? 'auto' : 8, zIndex: 2147483000,
        width: guided ? 'min(440px, calc(100vw - 16px))' : 'max-content',
        maxWidth: 'calc(100vw - 16px)', fontFamily: 'Inter, system-ui, sans-serif', color: '#e2e8f0' }}>
      {guided ? (
        <section id={panelId} aria-label={`${props.title} mobile completion`}
          onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); present(false); } }}
          style={{ boxSizing: 'border-box', width: '100%', maxHeight: 'calc(100dvh - 160px)',
            display: 'flex', flexDirection: 'column', gap: 8, padding: 12,
            background: '#0f172a', border: '1px solid #7dd3fc', borderRadius: 14,
            boxShadow: '0 18px 44px rgba(0,0,0,.4)', touchAction: 'pan-y' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', flexShrink: 0 }}>
            <div style={{ flex: '1 1 120px', minWidth: 0, fontSize: 13, fontWeight: 800, overflowWrap: 'anywhere' }}>{props.title}</div>
            <button ref={closeButton} type="button" onClick={() => present(false)} style={buttonStyle}>{props.viewRoomLabel}</button>
          </div>
          <div data-guided-content tabIndex={0} style={{ minHeight: 48, minWidth: 0, overflowY: 'auto', overscrollBehavior: 'contain', overflowWrap: 'anywhere', fontSize: 12, lineHeight: 1.4 }}>
            <div style={{ fontSize: 11, textTransform: 'uppercase', color: '#94a3b8' }}>{props.sceneSlug}</div>
            {props.currentStepLabel && <div style={{ marginTop: 5, color: '#bfdbfe' }}>{props.currentStepLabel}</div>}
            <div style={{ marginTop: 6 }}>{props.description}</div>
            {props.debugInfo && <div style={{ marginTop: 6, fontSize: 11, color: '#93c5fd' }}>{props.debugInfo}</div>}
            {props.error && <div style={{ marginTop: 8, color: '#fecaca' }}>{props.error}</div>}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, flexShrink: 0 }}>
            {props.secondaryLabel && props.onSecondary && <button type="button" onClick={props.onSecondary} disabled={props.isSubmitting} style={buttonStyle}>{props.secondaryLabel}</button>}
            <button type="button" onPointerUp={props.activatePrimary} onTouchEnd={props.activatePrimary} onClick={props.activatePrimary}
              disabled={props.isSubmitting} style={{ ...buttonStyle, flex: '1 1 160px', background: props.isSubmitting ? '#64748b' : '#16a34a', fontSize: 15, fontWeight: 800 }}>{props.primaryLabel}</button>
          </div>
        </section>
      ) : (
        <button ref={launcher} type="button" aria-label={props.title} aria-expanded={false} aria-controls={panelId}
          onClick={() => present(true)} style={buttonStyle}>{props.launcherLabel}</button>
      )}
    </div>
  );
}
