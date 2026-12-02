/** Separate Vite-dev HTML entry; never referenced by production App or build input. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { activateLiveWebglQa } from './liveWebglQaMode';
import { installLiveWebglQaNetworkFence } from './liveWebglQaNetwork';
import { configureTextBuilder } from 'troika-three-text';
import qaFontUrl from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';

const root = createRoot(document.getElementById('root')!);
if (!import.meta.env.DEV) {
  root.render(<main>DEV / QA DEMO unavailable in production.</main>);
} else {
  activateLiveWebglQa();
  installLiveWebglQaNetworkFence();
  // The real 3D text meshes need a font. Keep QA self-contained when the CDN is unavailable.
  configureTextBuilder({ defaultFontURL: qaFontUrl });
  void import('./LiveWebglTablettingQa').then(({LiveWebglTablettingQa}) => root.render(<LiveWebglTablettingQa />));
}
