import React, { useEffect, useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';

export default function ViraSubtitles() {
  const currentSubtitle = useAppStore(state => state.currentSubtitle);
  const isViraSpeaking = useAppStore(state => state.isViraSpeaking);
  const setViraSpeaking = useAppStore(state => state.setViraSpeaking);
  const setCurrentSubtitle = useAppStore(state => state.setCurrentSubtitle);
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    const handleStart = (e: any) => {
      const text = e?.detail?.text;
      if (!text) return;
      setViraSpeaking(true);
      setCurrentSubtitle(text);
    };
    const handleEnd = () => {
      setViraSpeaking(false);
      setCurrentSubtitle(null);
    };

    window.addEventListener('vira-speak-start', handleStart);
    window.addEventListener('vira-speak-end', handleEnd);

    return () => {
      window.removeEventListener('vira-speak-start', handleStart);
      window.removeEventListener('vira-speak-end', handleEnd);
    };
  }, []);

  useEffect(() => {
    if (currentSubtitle) {
      let i = 0;
      setDisplayText('');
      const interval = setInterval(() => {
        setDisplayText(currentSubtitle.slice(0, i + 1));
        i++;
        if (i >= currentSubtitle.length) clearInterval(interval);
      }, 30);
      return () => clearInterval(interval);
    } else {
      setDisplayText('');
    }
  }, [currentSubtitle]);

  if (!isViraSpeaking || !currentSubtitle) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '100px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '80%',
      maxWidth: '600px',
      padding: '15px 25px',
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(8px)',
      borderRadius: '12px',
      border: '1px solid rgba(14, 165, 233, 0.3)',
      color: 'white',
      fontSize: '18px',
      textAlign: 'center',
      zIndex: 2000,
      pointerEvents: 'none',
      boxShadow: '0 0 20px rgba(14, 165, 233, 0.2)',
    }}>
      <div style={{ fontSize: '12px', color: '#38bdf8', marginBottom: '5px', fontWeight: 'bold', letterSpacing: '1px' }}>
        VIRA AI
      </div>
      <div style={{ lineHeight: '1.5' }}>
        {displayText}
      </div>
    </div>
  );
}
