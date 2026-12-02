import React, { useState, useRef, useEffect } from 'react';

/**
 * LobbyAudio Component
 * Versi Stabil: Menggunakan elemen <audio> di JSX untuk integrasi lifecycle React yang lebih baik.
 */
export default function LobbyAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  
  const ambientRef = useRef<HTMLAudioElement>(null);
  const hasSpokenWelcome = useRef(false);

  useEffect(() => {
    // Fungsi untuk mencoba memutar audio
    const attemptPlay = () => {
      if (ambientRef.current && !isPlaying) {
        ambientRef.current.play()
          .then(() => {
            setIsPlaying(true);
            // Kirim sinyal ke Vira agar greeting otomatis diputar
            window.dispatchEvent(new CustomEvent('vira-lobby-ready'));
          })
          .catch(() => {
            console.log("Autoplay blocked. Menunggu interaksi pengguna...");
          });
      }
    };

    // Jalankan saat mount
    attemptPlay();

    // Listener global: musik akan mulai begitu user klik di mana saja dalam lobi
    const handleInteraction = () => {
      attemptPlay();
      if (isPlaying) {
        window.removeEventListener('click', handleInteraction);
        window.removeEventListener('touchstart', handleInteraction);
      }
    };

    const handleViraStart = () => {
      if (ambientRef.current) ambientRef.current.volume = 0.15; // Ducking music volume
    };
    const handleViraEnd = () => {
      if (ambientRef.current) ambientRef.current.volume = 1.0; // Restore volume
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('touchstart', handleInteraction);
    window.addEventListener('vira-speak-start', handleViraStart as EventListener);
    window.addEventListener('vira-speak-end', handleViraEnd as EventListener);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('vira-speak-start', handleViraStart as EventListener);
      window.removeEventListener('vira-speak-end', handleViraEnd as EventListener);
    };
  }, [isPlaying]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (ambientRef.current) {
      const newMute = !isMuted;
      ambientRef.current.muted = newMute;
      setIsMuted(newMute);
    }
  };

  return (
    <>
      {/* Hidden Audio Elements */}
      <audio 
        ref={ambientRef} 
        src="/assets/audio/lobby-ambient.mp3" 
        loop 
        preload="auto"
      />

      {/* UI Overlay */}
      <div style={{
        position: 'absolute',
        bottom: '24px',
        left: '24px',
        zIndex: 9999,
        pointerEvents: 'auto',
        display: isPlaying ? 'block' : 'none' // Hanya muncul jika musik sudah jalan
      }}>
        <button
          onClick={toggleMute}
          style={{
            ...buttonStyle,
            borderColor: isMuted ? '#ef4444' : '#00e5ff',
          }}
        >
          <span style={{ fontSize: '16px' }}>{isMuted ? '🔇' : '🎵'}</span>
          {isMuted ? 'MUTED' : 'AUDIO ON'}
        </button>
      </div>

      {/* Indikator "Click to Unmute" jika autoplay gagal dan belum ada interaksi */}
      {!isPlaying && (
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '8px 16px',
          background: 'rgba(0,0,0,0.5)',
          color: 'white',
          borderRadius: '20px',
          fontSize: '12px',
          pointerEvents: 'none',
          backdropFilter: 'blur(4px)',
          border: '1px solid rgba(255,255,255,0.2)'
        }}>
          💡 Klik di mana saja untuk mengaktifkan suara lobi
        </div>
      )}
    </>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: '10px 18px',
  background: 'rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(0, 229, 255, 0.3)',
  borderRadius: '30px',
  color: 'white',
  fontSize: '12px',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
  textTransform: 'uppercase'
};
