import type { ReactNode } from 'react';
import { Button, Card, CardFooter, type ButtonProps } from '../components/ui';
import { TeamName } from '../components/team-name/TeamName';
import { TribeBadge } from '../components/tribe-badge/TribeBadge';
import '../styles/tokens.css';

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

// One Button color variant in each of its forms, on the background it is meant for
function ButtonExamples({ variant }: { variant: ButtonProps['variant'] }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 'var(--space-md)',
        padding: 'var(--space-md)',
        borderRadius: 'var(--radius-card)',
        background: variant === 'ground' ? 'var(--color-bg-primary)' : 'var(--color-surface)',
      }}
    >
      <Button variant={variant} label="Text only" />
      <Button variant={variant} icon="close" aria-label="Icon only" />
      <Button variant={variant} icon="chevron-down" label="Icon with text" />
      <Button variant={variant} disabled label="Disabled" />
    </div>
  );
}

export function Gallery() {
  return (
    <main>
      <h1>Components</h1>
      {/* Each component task adds its GallerySection here */}
      <GallerySection name="Button">
        <ButtonExamples variant="primary" />
        <ButtonExamples variant="secondary" />
        <ButtonExamples variant="ground" />
      </GallerySection>
      <GallerySection name="Card">
        <div style={{ width: '100%', maxWidth: 390 }}>
          <Card>
            <div style={{ padding: 'var(--space-md)' }}>Card content</div>
            <CardFooter expanded={false} onClick={() => {}}>Show all</CardFooter>
          </Card>
        </div>
      </GallerySection>
      <GallerySection name="TeamName">
        <div style={{ display: 'flex', gap: 'var(--space-md)', font: 'var(--type-body)' }}>
          <TeamName name="Andrew" color="var(--color-player-4)" />
          <TeamName name="Amie" color="var(--color-player-1)" />
        </div>
      </GallerySection>
      <GallerySection name="TribeBadge">
        <TribeBadge name="Lagi" color="#1f7a5a" />
        <TribeBadge name="Kalo" color="#c9931a" />
        <TribeBadge name="Vatu" color="#1f7a5a" eliminated />
      </GallerySection>
    </main>
  );
}
