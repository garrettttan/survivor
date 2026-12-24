import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { Gallery } from './Gallery';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* The tables' links need a router. This one leaves the gallery's own URL alone. */}
    <MemoryRouter>
      <Gallery />
    </MemoryRouter>
  </StrictMode>,
);
