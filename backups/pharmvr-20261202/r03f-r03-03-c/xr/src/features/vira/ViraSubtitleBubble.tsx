import React from 'react';

interface ViraSubtitleBubbleProps {
  text: string;
  visible: boolean;
}

/**
 * ViraSubtitleBubble
 * 
 * Menampilkan subtitle percakapan Vira di atas layar lobi.
 * Muncul saat suara Vira berjalan, hilang setelah selesai.
 * Desain: glassmorphism pharmaceutical VR style.
 */
export default function ViraSubtitleBubble({ text, visible }: ViraSubtitleBubbleProps) {
  return (
    <div style={{
      position: 'absolute',
      bottom: '120px',
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? '0' : '20px'})`,
      opacity: visible ? 1 : 0,
      transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      zIndex: 2000,
      pointerEvents: 'none',
      maxWidth: '600px',
      width: '90%',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, rgba(7, 89, 133, 0.85), rgba(15, 23, 42, 0.9))',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(14, 165, 233, 0.4)',
        borderRadius: '20px',
        padding: '14px 22px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(14, 165, 233, 0.1)',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
      }}>
        {/* Indikator berbicara (animasi pulsing) */}
        <div style={{
          width: '10px',
          height: '10px',
          borderRadius: '50%',
          backgroundColor: '#22c55e',
          boxShadow: '0 0 10px #22c55e',
          flexShrink: 0,
          marginTop: '4px',
          animation: visible ? 'viraPulse 1.2s ease-in-out infinite' : 'none',
        }} />

        <div>
          <span style={{
            fontSize: '11px',
            fontWeight: '700',
            letterSpacing: '1.5px',
            color: '#7dd3fc',
            textTransform: 'uppercase',
            display: 'block',
            marginBottom: '4px',
          }}>
            VIRA
          </span>
          <p style={{
            margin: 0,
            color: '#f0f9ff',
            fontSize: '15px',
            lineHeight: '1.6',
            fontFamily: "'Inter', 'Segoe UI', sans-serif",
            fontWeight: '400',
          }}>
            {text}
          </p>
        </div>
      </div>

      {/* Segitiga panah kecil di bawah bubble */}
      <div style={{
        width: 0,
        height: 0,
        borderLeft: '8px solid transparent',
        borderRight: '8px solid transparent',
        borderTop: '8px solid rgba(7, 89, 133, 0.85)',
        margin: '0 auto',
      }} />

      <style>{`
        @keyframes viraPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>
    </div>
  );
}
