import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import LogContext from './logContext.jsx'
import "@adaptavant/eds-fonts/inter/index.css";
import brand from '@adaptavant/eds-brands/setmore';
import { Root } from '@adaptavant/eds-core';
import translations from '@adaptavant/eds-translations/english';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root
      brand={brand}
      translations={translations}
      colorScheme="light"
    >
      <LogContext>
        <App />
      </LogContext>
    </Root>
  </StrictMode>
)
