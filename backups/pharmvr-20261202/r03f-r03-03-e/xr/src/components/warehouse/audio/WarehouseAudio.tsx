import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Warehouse Audio Manager
 * Handles ambient hum and positional sound effects
 */
export default function WarehouseAudio() {
  const { camera } = useThree();
  const listener = useRef(new THREE.AudioListener());

  useEffect(() => {
    camera.add(listener.current);

    const ambientSound = new THREE.Audio(listener.current);
    const audioLoader = new THREE.AudioLoader();

    // Ambient Warehouse Hum (Loop)
    // Note: In production, these should be real assets in /public/audio/
    // Using a placeholder frequency for now if assets are missing
    /*
    audioLoader.load('/audio/warehouse_ambient.mp3', (buffer) => {
      ambientSound.setBuffer(buffer);
      ambientSound.setLoop(true);
      ambientSound.setVolume(0.2);
      ambientSound.play();
    });
    */

    return () => {
      camera.remove(listener.current);
      ambientSound.stop();
    };
  }, [camera]);

  return null;
}

/**
 * Helper to play positional sound effects
 */
export const playSoundEffect = (url: string, position: THREE.Vector3, listener: THREE.AudioListener) => {
  const sound = new THREE.PositionalAudio(listener);
  const loader = new THREE.AudioLoader();
  loader.load(url, (buffer) => {
    sound.setBuffer(buffer);
    sound.setRefDistance(10);
    sound.play();
  });
};
