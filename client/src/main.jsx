import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

import './assets/styles/variables.css';
import './assets/styles/global.css';
import './assets/styles/layout.css';
import './assets/styles/storefront.css';
import './assets/styles/pages.css';
import './assets/styles/admin.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
