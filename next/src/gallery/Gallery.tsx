import type { ReactNode } from 'react';

// Dev-only page for checking each component against the design system's previews. Not part of the build:
// vite.config.ts only builds index.html, and the dev server serves this page at /survivor/next/gallery.html.

// One component's block: its name, then its states side by side
export function GallerySection({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section>
      <h2>{name}</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>{children}</div>
    </section>
  );
}

export function Gallery() {
  return (
    <main>
      <h1>Components</h1>
      {/* Each component task adds its GallerySection here */}
    </main>
  );
}
