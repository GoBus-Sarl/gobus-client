/** Design tokens from the GoBus client Figma Make file (src/index.css). */
export const palettes = {
  light: {
    paper: '#ffffff',
    surface: '#f5f6f5',
    edge: '#e4e7e5',
    ink: '#111513',
    muted: '#5b635f',
    accent: '#056c20',
    pressed: '#045719',
    active: '#e7f2eb',
    onAccent: '#ffffff',
    danger: '#c8372d',
    gutter: '#f1f3f1',
    pending: '#e6ad29',
    backdrop: 'rgba(0,0,0,0.35)',
  },
  dark: {
    paper: '#0e110f',
    surface: '#171b18',
    edge: '#262b28',
    ink: '#f2f4f2',
    muted: '#a2a9a5',
    accent: '#3fb26e',
    pressed: '#5cc686',
    active: '#16251c',
    onAccent: '#0e110f',
    danger: '#f0675d',
    gutter: '#090b0a',
    pending: '#e6ad29',
    backdrop: 'rgba(0,0,0,0.55)',
  },
} as const;

export type Palette = { [K in keyof (typeof palettes)['light']]: string };
export type SchemeName = keyof typeof palettes;

export const radius = { sm: 8, md: 10, lg: 12, xl: 16, pill: 999 } as const;

export const type = {
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -1.1 },
  heading: { fontSize: 22, lineHeight: 28, fontWeight: '600', letterSpacing: -0.4 },
  section: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 20 },
  small: { fontSize: 14, lineHeight: 18 },
  tiny: { fontSize: 12, lineHeight: 16 },
} as const;
