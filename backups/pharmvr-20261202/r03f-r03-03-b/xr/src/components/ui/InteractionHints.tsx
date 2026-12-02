import React from 'react';
import { useAppStore } from '../../stores/useAppStore';

export default function InteractionHints() {
  const platform = useAppStore(state => state.platform);
  const isVRActive = useAppStore(state => state.isVRActive);
  const [isNarrow, setIsNarrow] = React.useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handler = () => setIsNarrow(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  if (isVRActive) return null;

  const effectivePlatform = platform;

  return (
    <div style={{
      position: 'fixed',
      bottom: isNarrow ? '10px' : '20px',
      left: isNarrow ? '10px' : '24px',
      display: 'flex',
      flexWrap: isNarrow ? 'wrap' : 'nowrap',
      gap: isNarrow ? '5px 8px' : '12px',
      padding: isNarrow ? '6px 10px' : '8px 16px',
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(10px)',
      borderRadius: isNarrow ? '18px' : '30px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      color: 'white',
      fontSize: isNarrow ? '10px' : '12px',
      fontWeight: 'bold',
      pointerEvents: 'none',
      zIndex: 1000,
      transition: 'opacity 0.5s ease',
      maxWidth: isNarrow ? '45vw' : 'calc(100vw - 280px)',
      lineHeight: isNarrow ? 1.15 : 1.2,
    }}>
      {effectivePlatform === 'desktop' && (
        <>
          <span>WASD: Move</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Mouse Drag: Look</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Click: Interact</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Arrow: Turn</span>
        </>
      )}
      {effectivePlatform === 'mobile' && (
        <>
          <span>Joystick: Move</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Swipe: Look</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Tap: Interact</span>
        </>
      )}
      {(effectivePlatform === 'cardboard' || effectivePlatform === 'headset') && (
        <>
          <span>Focus Target</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Trigger: Select</span>
          <span style={{ opacity: 0.3 }}>|</span>
          <span>Gaze 3s: Select</span>
        </>
      )}
    </div>
  );
}
