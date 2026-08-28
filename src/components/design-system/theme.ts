export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radius = { sm: 6, md: 12, lg: 20, pill: 999 } as const;

export const typography = {
  h1: { fontSize: 28, fontWeight: '700' as const },
  h2: { fontSize: 22, fontWeight: '700' as const },
  h3: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 13, fontWeight: '400' as const },
};

export interface ColorScheme {
  background: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryText: string;
  success: string;
  error: string;
  warning: string;
}

export const lightColors: ColorScheme = {
  background: '#F7F5F0',
  surface: '#FFFFFF',
  surfaceMuted: '#F0EDE5',
  border: '#E3DFD3',
  text: '#1E2A22',
  textMuted: '#6B7268',
  primary: '#2F5D3A',
  primaryText: '#FFFFFF',
  success: '#2F7D4F',
  error: '#B3261E',
  warning: '#946200',
};

export const darkColors: ColorScheme = {
  background: '#121712',
  surface: '#1B221C',
  surfaceMuted: '#232B24',
  border: '#2E362F',
  text: '#EAEFE9',
  textMuted: '#9AA69C',
  primary: '#6FBF8A',
  primaryText: '#0E1A11',
  success: '#6FBF8A',
  error: '#E5847D',
  warning: '#E0B33C',
};
