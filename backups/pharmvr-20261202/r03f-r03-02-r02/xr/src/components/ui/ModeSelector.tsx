import React from 'react';
import { useAppStore, PlatformMode } from '../../stores/useAppStore';

const modes: { id: PlatformMode; label: string; icon: string }[] = [
  { id: 'desktop', label: 'Desktop', icon: '💻' },
  { id: 'mobile', label: 'Mobile', icon: '📱' },
  { id: 'cardboard', label: 'Cardboard', icon: '👓' },
  { id: 'headset', label: 'VR Headset', icon: '🥽' },
];

/**
 * UI Component to manually select the interaction mode.
 * Useful for debugging or forcing a specific mode if detection fails.
 */
export default function ModeSelector() {
  const currentPlatform = useAppStore((state) => state.platform);
  const setPlatform = useAppStore((state) => state.setPlatform);
  const isVRActive = useAppStore((state) => state.isVRActive);
  const [isNarrow, setIsNarrow] = React.useState(window.innerWidth < 768);

  React.useEffect(() => {
    const handler = () => setIsNarrow(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Hide the selector if VR is active (to avoid UI clutter inside the headset)
  if (isVRActive) return null;

  return (
    <div style={{
      position: 'absolute',
      top: '25px',
      right: '25px',
      background: 'rgba(15, 23, 42, 0.4)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      padding: '6px',
      borderRadius: '50px',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      display: 'flex',
      gap: '4px',
      zIndex: 1000,
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
    }}>
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => setPlatform(mode.id)}
          style={{
            background: currentPlatform === mode.id ? 'rgba(255, 255, 255, 0.9)' : 'transparent',
            color: currentPlatform === mode.id ? '#0f172a' : '#ffffff',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '40px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '11px',
            fontWeight: '700',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            opacity: currentPlatform === mode.id ? 1 : 0.6,
          }}
          onMouseEnter={(e) => {
            if (currentPlatform !== mode.id) {
              e.currentTarget.style.opacity = '1';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }
          }}
          onMouseLeave={(e) => {
            if (currentPlatform !== mode.id) {
              e.currentTarget.style.opacity = '0.6';
              e.currentTarget.style.background = 'transparent';
            }
          }}
        >
          <span style={{ fontSize: '14px' }}>{mode.icon}</span>
          <span style={{ display: isNarrow ? 'none' : 'inline' }}>
            {mode.label}
          </span>
        </button>
      ))}
    </div>
  );
}
