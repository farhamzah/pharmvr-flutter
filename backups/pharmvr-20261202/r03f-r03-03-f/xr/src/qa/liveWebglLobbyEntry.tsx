/** Separate DEV entry; excluded from production build. No account or backend transport. */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { activateLiveWebglQa } from './liveWebglQaMode';
import { installLiveWebglQaNetworkFence } from './liveWebglQaNetwork';
import { configureTextBuilder } from 'troika-three-text';
import qaFontUrl from 'gl-matrix/docs/fonts/OpenSans-Regular-webfont.woff?url';
const root = createRoot(document.getElementById('root')!);
if (!import.meta.env.DEV) root.render(<main>Owner QA unavailable in production.</main>);
else {
  activateLiveWebglQa(); installLiveWebglQaNetworkFence();
  configureTextBuilder({ defaultFontURL: qaFontUrl });
  void import('./LiveWebglLobbyQa').then(({ LiveWebglLobbyQa }) => root.render(<LiveWebglLobbyQa />));
}
