import React, { useRef, useEffect } from 'react';
import { useAppStore } from '../../stores/useAppStore';

interface VirtualJoystickProps {
  type: 'move' | 'look';
  position: 'left' | 'right';
}

export default function VirtualJoystick({ type, position }: VirtualJoystickProps) {
  const joystickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  
  const setJoystickMove = useAppStore(state => state.setJoystickMove);
  const setJoystickLook = useAppStore(state => state.setJoystickLook);
  const platform = useAppStore(state => state.platform);
  const isVRActive = useAppStore(state => state.isVRActive);

  // Only show on mobile and when not in VR
  if (platform !== 'mobile' || isVRActive) return null;

  useEffect(() => {
    const joystick = joystickRef.current;
    const knob = knobRef.current;
    if (!joystick || !knob) return;

    let active = false;
    let origin = { x: 0, y: 0 };
    const maxDistance = 40;

    const handleStart = (e: TouchEvent) => {
      e.preventDefault();
      active = true;
      const touch = e.changedTouches[0];
      const rect = joystick.getBoundingClientRect();
      origin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2
      };
      updatePosition(touch.clientX, touch.clientY);
    };

    const handleMove = (e: TouchEvent) => {
      if (!active) return;
      e.preventDefault();
      const touch = e.targetTouches[0];
      updatePosition(touch.clientX, touch.clientY);
    };

    const handleEnd = (e: TouchEvent) => {
      if (!active) return;
      e.preventDefault();
      active = false;
      knob.style.transform = `translate(-50%, -50%)`;
      updateState({ x: 0, y: 0 });
    };

    const updatePosition = (clientX: number, clientY: number) => {
      let dx = clientX - origin.x;
      let dy = clientY - origin.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance > maxDistance) {
        dx = (dx / distance) * maxDistance;
        dy = (dy / distance) * maxDistance;
      }
      
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      
      // Normalize to -1 to 1
      updateState({
        x: dx / maxDistance,
        y: dy / maxDistance
      });
    };

    const updateState = (val: {x: number, y: number}) => {
      if (type === 'move') {
        setJoystickMove(val);
      } else {
        setJoystickLook(val);
      }
    };

    joystick.addEventListener('touchstart', handleStart, { passive: false });
    joystick.addEventListener('touchmove', handleMove, { passive: false });
    joystick.addEventListener('touchend', handleEnd);
    joystick.addEventListener('touchcancel', handleEnd);

    return () => {
      joystick.removeEventListener('touchstart', handleStart);
      joystick.removeEventListener('touchmove', handleMove);
      joystick.removeEventListener('touchend', handleEnd);
      joystick.removeEventListener('touchcancel', handleEnd);
    };
  }, [type, setJoystickMove, setJoystickLook]);

  return (
    <div
      ref={joystickRef}
      style={{
        position: 'absolute',
        bottom: '40px',
        [position]: '40px',
        width: '100px',
        height: '100px',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        borderRadius: '50%',
        zIndex: 1000,
        touchAction: 'none'
      }}
    >
      <div
        ref={knobRef}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          width: '40px',
          height: '40px',
          backgroundColor: 'rgba(255, 255, 255, 0.5)',
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }}
      />
    </div>
  );
}
