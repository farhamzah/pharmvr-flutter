export type DeviceMode = 'desktop' | 'mobile' | 'cardboard' | 'headset-vr' | 'unknown';

export function detectDeviceMode(): DeviceMode {
  const userAgent = navigator.userAgent.toLowerCase();
  
  // Deteksi Meta Quest / Oculus Browser
  if (userAgent.includes('oculus') || userAgent.includes('quest') || userAgent.includes('metaquest')) {
    return 'headset-vr';
  }

  // Deteksi WebXR Immersive VR Support (General Headsets)
  // This is a synchronous heuristic. We also do an async check in the store.
  if (navigator.xr) {
    // If it's a mobile device with XR, it might be cardboard or AR, but we'll categorize mobile first
    if (/mobi|android|iphone|ipad/i.test(userAgent)) {
      // It's a mobile device
    } else {
      // It's a desktop browser, could be PC VR headset connected
      // We will default to desktop until an immersive session is confirmed
    }
  }

  // Deteksi Mobile
  if (/mobi|android|iphone|ipad|ipod/i.test(userAgent) || (navigator.maxTouchPoints && navigator.maxTouchPoints > 2)) {
    // In our context, we can distinguish cardboard if they try to enter VR on mobile
    return 'mobile'; 
  }

  // Deteksi Desktop
  return 'desktop';
}
