import React, { useEffect, useState } from 'react';
import { useDeviceModeStore } from '../../stores/useDeviceModeStore';

export default function XRDebugPanel() {
  const { isXRSupported, deviceMode } = useDeviceModeStore();
  const [xrDetails, setXrDetails] = useState<any>({
    navigatorXR: false,
    immersiveSupported: 'checking',
    isSecureContext: false,
    protocol: '',
    userAgent: '',
    currentUrl: '',
    lastError: 'none',
    clickCount: 0
  });
  const [show, setShow] = useState(true);

  useEffect(() => {
    const updateDetails = async () => {
      let immersive = 'no';
      if (navigator.xr) {
        try {
          const supported = await navigator.xr.isSessionSupported('immersive-vr');
          immersive = supported ? 'yes' : 'no';
        } catch (e) {
          immersive = 'error';
        }
      }

      setXrDetails((prev: any) => ({
        ...prev,
        navigatorXR: !!navigator.xr,
        immersiveSupported: immersive,
        isSecureContext: window.isSecureContext,
        protocol: window.location.protocol,
        userAgent: navigator.userAgent,
        currentUrl: window.location.href,
      }));
    };

    updateDetails();
    const interval = setInterval(updateDetails, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleClick = () => {
    setXrDetails((prev: any) => ({ ...prev, clickCount: prev.clickCount + 1 }));
  };

  // Add global error listener to catch XR errors
  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      if (event.message.toLowerCase().includes('xr') || event.message.toLowerCase().includes('webxr')) {
        setXrDetails((prev: any) => ({ ...prev, lastError: event.message }));
      }
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  if (!show) {
    return (
      <button 
        onClick={() => setShow(true)}
        style={{ position: 'fixed', top: '10px', left: '10px', zIndex: 9999999, opacity: 0.6, fontSize: '10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', padding: '4px 8px' }}
      >
        XR DEBUG
      </button>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      left: '10px',
      width: '280px',
      backgroundColor: 'rgba(15, 23, 42, 0.95)',
      color: '#22d3ee',
      padding: '15px',
      borderRadius: '8px',
      fontSize: '11px',
      fontFamily: 'monospace',
      zIndex: 9999999,
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      border: '1px solid #1e293b',
      pointerEvents: 'auto'
    }} onClick={handleClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', borderBottom: '1px solid #1e293b', paddingBottom: '5px' }}>
        <strong style={{ color: '#fff' }}>PHARMVR XR DEBUG</strong>
        <button onClick={(e) => { e.stopPropagation(); setShow(false); }} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>[X]</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div>Navigator.xr: <span style={{ color: xrDetails.navigatorXR ? '#4ade80' : '#ef4444' }}>{xrDetails.navigatorXR ? 'AVAILABLE' : 'MISSING'}</span></div>
        <div>Immersive VR: <span style={{ color: xrDetails.immersiveSupported === 'yes' ? '#4ade80' : '#ef4444' }}>{xrDetails.immersiveSupported.toUpperCase()}</span></div>
        <div>Secure Context: <span style={{ color: xrDetails.isSecureContext ? '#4ade80' : '#ef4444' }}>{xrDetails.isSecureContext ? 'TRUE' : 'FALSE'}</span></div>
        <div>Protocol: <span style={{ color: xrDetails.protocol === 'https:' ? '#4ade80' : '#f59e0b' }}>{xrDetails.protocol}</span></div>
        <div>Device Mode: <span style={{ color: '#fff' }}>{deviceMode}</span></div>
        <div>Click Count: <span style={{ color: '#fff' }}>{xrDetails.clickCount}</span></div>
        
        <div style={{ marginTop: '8px', color: '#94a3b8' }}>URL: {xrDetails.currentUrl}</div>
        
        {xrDetails.lastError !== 'none' && (
          <div style={{ marginTop: '8px', padding: '5px', backgroundColor: 'rgba(239, 68, 68, 0.2)', borderLeft: '3px solid #ef4444', color: '#fca5a5' }}>
            ERROR: {xrDetails.lastError}
          </div>
        )}

        <div style={{ marginTop: '8px', fontSize: '9px', color: '#64748b', wordBreak: 'break-all' }}>
          UA: {xrDetails.userAgent}
        </div>
      </div>
    </div>
  );
}
