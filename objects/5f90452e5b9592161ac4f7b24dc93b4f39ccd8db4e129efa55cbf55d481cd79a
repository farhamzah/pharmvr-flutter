import React, { useEffect, useState } from 'react';
import { useDeviceModeStore } from '../../stores/useDeviceModeStore';

/**
 * EnterVRPanel - Hanya menampilkan warning HTTPS dan status.
 * Tombol VR sebenarnya dirender langsung oleh VRButton di PharmVRXRCanvas.
 */
export default function EnterVRPanel() {
  const { checkXRSupport } = useDeviceModeStore();
  const [isSecure, setIsSecure] = useState(true);

  useEffect(() => {
    checkXRSupport();
    setIsSecure(window.isSecureContext);
  }, [checkXRSupport]);

  if (isSecure) return null;

  return (
    <div style={{
      position: 'absolute',
      bottom: '80px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 1000000,
      width: '90%',
      maxWidth: '500px',
      pointerEvents: 'auto'
    }}>
      <div style={{
        backgroundColor: '#ef4444',
        color: 'white',
        padding: '15px 20px',
        borderRadius: '12px',
        fontSize: '13px',
        lineHeight: '1.5',
        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
        textAlign: 'center',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}>
        <div style={{ fontWeight: '800', marginBottom: '8px', fontSize: '15px' }}>KONEKSI TIDAK AMAN (HTTP)</div>
        Mode VR Immersive membutuhkan <strong>HTTPS</strong> atau <strong>localhost</strong>.
        <br /><br />
        <strong>Rekomendasi:</strong>
        <ul style={{ textAlign: 'left', marginTop: '8px', paddingLeft: '20px' }}>
          <li>Untuk Meta Quest, buka Lobby lewat alamat <strong>HTTPS</strong>, bukan HTTP LAN.</li>
          <li>Dev lokal: jalankan <strong>npm run dev:quest</strong>, lalu buka URL HTTPS dari Quest Browser.</li>
          <li>Production: gunakan domain HTTPS valid atau tunnel HTTPS seperti ngrok/cloudflared.</li>
        </ul>
      </div>
    </div>
  );
}
