import React from 'react';
import { useAppStore } from '../../stores/useAppStore';

export default function TeleportFade() {
  const isTeleporting = useAppStore(state => state.isTeleporting);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'black',
        pointerEvents: 'none',
        zIndex: 9999,
        opacity: isTeleporting ? 1 : 0,
        transition: 'opacity 0.3s ease-in-out',
      }}
    />
  );
}
