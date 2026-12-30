import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IdiomaProvider } from '../../src/context/IdiomaContext';
import ValleSerenoDemo from './ValleSerenoDemo';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <IdiomaProvider>
      <ValleSerenoDemo />
    </IdiomaProvider>
  </StrictMode>,
);
