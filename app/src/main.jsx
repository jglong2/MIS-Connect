import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Local fonts (latin subset only), bundled into the single-file build. No CDN.
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/playfair-display/latin-700.css';
import './styles/hub.css';
import App from './App.jsx';
import { StoreProvider } from './state/store.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
