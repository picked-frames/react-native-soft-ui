import { ISoftTheme, LightDirection } from './contexts/SoftThemeProvider'

export const SoftThemeFlumeAccessible: ISoftTheme = {
  name: 'FlumeAccessible',
  colorRoot: '#e8f0fc',
  // Deepened from #759bff → #3069ff so the accent clears 3:1 vs the pale root AND
  // white text/icons clear AA 4.5:1 on the fill (accent/root 3.99, white 4.57:1).
  colorAccent: '#3069ff',
  // White text/icons on accent fills (chip fill etc.) — AA on the deepened accent.
  colorAccentFont: '#ffffff',
  colorFont: '#000000',
  colorLight: '#ffffff',
  colorDark: '#d4e2f6',
  colorSlightLight: '#f3f7fd',
  colorSlightDark: '#dde9fb',
  colorGap: '#758ed1',
  lightFromDirection: LightDirection.TOP_LEFT,
  lightAngle: -20,
  isDark: false,
}

export const SoftThemeSierra117: ISoftTheme = {
  name: 'Sierra117',
  colorRoot: '#3E5B46',
  colorAccent: '#96d2ee',
  colorFont: '#ffffff',
  colorLight: '#596b5e',
  colorDark: '#424f46',
  colorSlightLight: '#4a6e54',
  colorSlightDark: '#405e48',
  colorGap: '#b4c7d0',
  lightFromDirection: LightDirection.TOP_LEFT,
  lightAngle: -20,
  isDark: true,
}

export const SoftThemeDeusEx: ISoftTheme = {
  name: 'DeusEx',
  colorRoot: '#282524',
  colorAccent: '#dbaf57',
  colorFont: '#ffffff',
  colorLight: '#333333',
  colorDark: '#191919',
  colorSlightLight: '#2f2b2a',
  colorSlightDark: '#211f1e',
  colorGap: '#8b8374',
  lightFromDirection: LightDirection.TOP_LEFT,
  lightAngle: -20,
  isDark: true,
}

export const SoftThemeAmpedAccessible: ISoftTheme = {
  name: 'AmpedAccessible',
  colorRoot: '#5c6a8d',
  colorAccent: '#5dddfc',
  colorFont: '#ffffff',
  colorLight: '#737b8f',
  colorDark: '#5c6373',
  colorSlightLight: '#617095',
  colorSlightDark: '#576485',
  colorGap: '#c9e5eb',
  lightFromDirection: LightDirection.TOP_LEFT,
  lightAngle: -20,
  isDark: true
}

/** Bundled themes in cycle order — all WCAG-compliant. */
export const softThemes: ISoftTheme[] = [
  SoftThemeDeusEx,
  SoftThemeFlumeAccessible,
  SoftThemeSierra117,
  SoftThemeAmpedAccessible,
]
