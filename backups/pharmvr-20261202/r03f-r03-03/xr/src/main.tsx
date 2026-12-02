import React from 'react'
import ReactDOM from 'react-dom/client'
import { configureTextBuilder } from 'troika-three-text'
import App from './App'

if (import.meta.env.VITE_RND_EXPLORER_RELEASE !== 'true'
    && import.meta.env.VITE_RND_ASSESSMENT_RELEASE !== 'true') {
  configureTextBuilder({ defaultFontURL: '/fonts/QC-DejaVuSans.woff' })
}

async function start() {
  const appWindow = window as Window & { webxr_status?: string };
  if (typeof navigator !== 'undefined' && !navigator.xr) {
    try {
      const { default: WebXRPolyfill } = await import('webxr-polyfill');
      new WebXRPolyfill({ allowCardboardOnDesktop: false });
      appWindow.webxr_status = 'Polyfill Initialized (Cardboard Mode)';
    } catch {
      appWindow.webxr_status = 'WebXR Polyfill Unavailable';
    }
  } else {
    appWindow.webxr_status = 'Native WebXR Supported';
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}

void start();
