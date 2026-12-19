import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { IdiomaProvider } from '../../src/context/IdiomaContext';
import ValleSerenoPreview from './ValleSerenoPreview';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <IdiomaProvider>
      <ValleSerenoPreview />
    </IdiomaProvider>
  </StrictMode>,
);
