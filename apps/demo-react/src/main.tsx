import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import '@cloudflare/ai-search-snippet';

/* oxlint-disable typescript/no-non-null-assertion -- `#root` is in index.html. */
// biome-ignore lint/style/noNonNullAssertion: `#root` is in index.html.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
