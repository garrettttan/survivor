// Each icon is an SVG path drawn on a 24x24 grid. Adding one here adds its name to IconName.
const paths = {
  'close': 'M6 6l12 12M18 6L6 18',
  'check': 'M5 12l5 5 9-10',
  'chevron-down': 'M6 9l6 6 6-6',
  'chevron-left': 'M15 6l-6 6 6 6',
  'chevron-right': 'M9 6l6 6-6 6',
  'arrow-up': 'M12 20V4M5 11l7-7 7 7',
  'arrow-down': 'M12 4v16M5 13l7 7 7-7',
  'arrow-left': 'M20 12H4M11 5l-7 7 7 7',
  'arrow-right': 'M4 12h16M13 5l7 7-7 7',
  'edit': 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4',
  'sort': 'M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4',
  'search': 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16 16l5 5',
  'circle-minus': 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M8 12h8',
};

export type IconName = keyof typeof paths;

// Hidden from screen readers because the control around it carries the label. 1em follows the text size unless
// className sets another.
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={className}
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
