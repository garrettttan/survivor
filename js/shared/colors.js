// Shared: the color palette and helpers for drawing things in a tribe's or team's color. Used by both pages.

// Team colors: a fixed palette, given out in alphabetical team order (js/site/badges.js), and the admin page's
// challenge teams. Each passes 4.5:1 as text on white and on the sunken surface, takes white text as a fill, and stays
// clear of the meaning colors (fire, ember, active, adv). Keep in step with the design system's Team colours.
// Tribe colors are not from here: they follow each season's real buffs.
const PALETTE = [
  '#a21caf', // team-1 fuchsia
  '#a16207', // team-2 yellow
  '#4d7c0f', // team-3 lime
  '#0369a1', // team-4 sky
  '#1d4ed8', // team-5 blue
  '#be185d', // team-6 pink
  '#0f766e', // team-7 teal
  '#475569', // team-8 slate
];

// For a tribe with no color set
const FALLBACK_COLOR = '#475569';

// "#rrggbb" → [r, g, b]
function hexToRgb(hex) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

// "#rrggbb" → "rgba(r,g,b,alpha)"
function hexToRgba(hex, alpha) {
  return `rgba(${hexToRgb(hex).join(',')},${alpha})`;
}

// The text color to put on a fill: dark on light fills, white on dark ones
function contrastText(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) > 160 ? '#2b1d0e' : '#ffffff';
}

// Inline CSS variables for something drawn in a tribe's (or team's) color: --tribe, --tribe-contrast for text on
// it, and --tribe-tint for a light fill (`tint` = its opacity)
function tribeStyleVars(color, tint = 0.1) {
  const c = color || FALLBACK_COLOR;
  return `--tribe:${c};--tribe-contrast:${contrastText(c)};--tribe-tint:${hexToRgba(c, tint)}`;
}
