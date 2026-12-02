import {useEffect,useState} from 'react';
import {startSession,stopSession} from '@react-three/xr';
import {useAppStore} from '../../stores/useAppStore';

const QUEST_VR_SESSION_INIT: XRSessionInit = {
  requiredFeatures: ['local-floor'],
  optionalFeatures: ['bounded-floor', 'hand-tracking', 'layers'],
};

export function QuestEnterVRButton({ premium = false }: { premium?: boolean }) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'unsupported' | 'active'>('checking');
  const [message, setMessage] = useState('Checking WebXR...');
  const [isNarrow, setIsNarrow] = useState(window.innerWidth < 768);
  const presenting=useAppStore(state=>state.isVRActive);
  useEffect(()=>{setStatus(previous=>presenting?'active':previous==='active'?'ready':previous);if(presenting)setMessage('Immersive VR aktif');},[presenting]);

  useEffect(() => {
    let cancelled = false;

    const checkSupport = async () => {
      if (!window.isSecureContext) {
        if (!cancelled) {
          setStatus('unsupported');
          setMessage('HTTPS diperlukan untuk immersive VR.');
        }
        return;
      }

      if (!navigator.xr) {
        if (!cancelled) {
          setStatus('unsupported');
          setMessage('Browser ini belum mendukung WebXR immersive-vr.');
        }
        return;
      }

      try {
        const supported = await navigator.xr.isSessionSupported('immersive-vr');
        if (!cancelled) {
          setStatus(supported ? 'ready' : 'unsupported');
          setMessage(
            supported
              ? 'Masuk immersive VR'
              : 'Immersive VR tidak tersedia. Gunakan Meta Quest Browser atau browser dengan perangkat VR.',
          );
        }
      } catch (error) {
        if (!cancelled) {
          setStatus('unsupported');
          setMessage(error instanceof Error ? error.message : 'Gagal mengecek dukungan WebXR.');
        }
      }
    };

    checkSupport();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const handler = () => setIsNarrow(window.innerWidth < 768);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const handleEnterVr = async () => {
    try {
      if (status === 'active') {
        await stopSession();
        setStatus('ready');
        setMessage('Masuk immersive VR');
        return;
      }

      if (!navigator.xr) {
        setStatus('unsupported');
        setMessage('Browser ini belum mendukung WebXR immersive-vr.');
        return;
      }

      setMessage('Membuka immersive VR...');

      try {
        await startSession('immersive-vr', QUEST_VR_SESSION_INIT);
      } catch (primaryError) {
        console.warn('[PharmVR] local-floor VR session failed, retrying local reference space.', primaryError);
        await startSession('immersive-vr', {
          requiredFeatures: ['local'],
          optionalFeatures: ['bounded-floor', 'hand-tracking', 'layers'],
        });
      }

      setStatus('active');
      setMessage('Immersive VR aktif');
    } catch (error) {
      console.error('[PharmVR] Unable to enter immersive VR:', error);
      setStatus('ready');
      setMessage(
        error instanceof Error
          ? `Gagal masuk VR: ${error.message}`
          : 'Gagal masuk immersive VR. Coba dari Meta Quest Browser.',
      );
    }
  };

  const disabled = status === 'checking' || status === 'unsupported';
  const label = status === 'active' ? 'EXIT VR' : status === 'checking' ? 'CHECKING VR' : 'ENTER VR';
  const displayedMessage = isNarrow && status === 'unsupported'
    ? 'Gunakan Meta Quest Browser untuk immersive VR.'
    : message;

  if (premium && status === 'unsupported') return <span className="arrival-vr-fallback">Mode 3D layar datar</span>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: isNarrow ? '5px' : '8px' }}>
      <button
        type="button"
        onClick={handleEnterVr}
        disabled={disabled}
        style={{
          padding: isNarrow ? '12px 28px' : '16px 48px',
          background: disabled
            ? 'linear-gradient(135deg, #475569, #64748b)'
            : 'linear-gradient(135deg, #0284c7, #0ea5e9)',
          color: '#ffffff',
          border: '1px solid rgba(255, 255, 255, 0.3)',
          borderRadius: '100px',
          fontWeight: '900',
          fontSize: isNarrow ? '12px' : '15px',
          letterSpacing: isNarrow ? '1px' : '1.5px',
          textTransform: 'uppercase',
          boxShadow: '0 12px 24px -6px rgba(0, 0, 0, 0.3)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          fontFamily: 'inherit',
          zIndex: 1000000,
        }}
      >
        {label}
      </button>
      <div style={{
        maxWidth: isNarrow ? '180px' : '280px',
        color: status === 'unsupported' ? '#fecaca' : '#dbeafe',
        fontSize: isNarrow ? '10px' : '12px',
        lineHeight: isNarrow ? 1.2 : 1.35,
        textAlign: 'center',
        textShadow: '0 1px 2px rgba(0,0,0,0.8)',
      }}>
        {displayedMessage}
      </div>
    </div>
  );
}

