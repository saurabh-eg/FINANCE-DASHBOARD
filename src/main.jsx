/*
  💡 main.jsx — The Entry Point
  ──────────────────────────────
  This is the FIRST JavaScript file that runs.
  
  It does one thing: mount the React app into the DOM.
  
  createRoot() creates a React "root" — the connection between
  React's virtual DOM and the actual HTML DOM. 
  
  StrictMode is a development-only wrapper that:
  - Warns about deprecated patterns
  - Double-invokes some functions to catch side effects
  - Helps find bugs early (removed in production builds)
*/

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
