import { useEffect } from 'react';
import { useAppStore, PlatformMode } from '../stores/useAppStore';

/**
 * Service to detect the current platform capabilities
 * It sets the initial platform mode in the global store.
 */
export const detectPlatform = (): PlatformMode => {
  const ua = navigator.userAgent.toLowerCase();
  const isMobile = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua);
  
  // Note: Detecting a headset vs cardboard reliably from user-agent alone is tricky before entering an XR session.
  // Usually, a true headset will have navigator.xr and support 'immersive-vr'.
  // Mobile devices might also support 'immersive-vr' through polyfills (Cardboard).
  // For now, we default to 'mobile' if it's a phone, otherwise 'desktop'.
  // The actual VR mode (Cardboard vs Headset) will often be selected by the user or upon entering VR.

  if (isMobile) {
    return 'mobile';
  }
  return 'desktop';
};

/**
 * Hook to automatically detect and set the platform on mount
 */
export function usePlatformDetection() {
  const setPlatform = useAppStore((state) => state.setPlatform);

  useEffect(() => {
    const initialPlatform = detectPlatform();
    setPlatform(initialPlatform);
    
    // Optional: listen for VR session start/end to automatically switch to VR mode
    // This requires hooking into the XR session events, which we will do in the components.
  }, [setPlatform]);
}
