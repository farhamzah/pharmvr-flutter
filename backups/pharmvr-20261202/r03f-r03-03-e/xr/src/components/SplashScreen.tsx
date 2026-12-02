import React, { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFade(true);
      setTimeout(onFinish, 500); // Tunggu animasi fade out selesai
    }, 2000);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: '#ffffff',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#0f172a',
      zIndex: 9999,
      transition: 'opacity 0.5s ease',
      opacity: fade ? 0 : 1,
      fontFamily: 'sans-serif'
    }}>
      {/* Logo Image */}
      <img 
        src="/assets/logo.png" 
        style={{ width: 180, marginBottom: '10px' }} 
        alt="PharmVR Logo" 
      />
      
      <p style={{ fontSize: '1.2rem', opacity: 0.8, fontWeight: '500', margin: 0 }}>
        Pharmaceutical Training Solutions
      </p>

      {/* Progress Bar Container */}
      <div style={{
        width: '240px',
        height: '6px',
        backgroundColor: '#f1f5f9',
        marginTop: '40px',
        borderRadius: '3px',
        overflow: 'hidden',
        position: 'relative'
      }}>
        {/* Animated Progress Bar */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          height: '100%',
          width: '100%',
          backgroundColor: '#3b82f6',
          animation: 'loadingProgress 2s linear forwards'
        }} />
      </div>

      <style>{`
        @keyframes loadingProgress {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
