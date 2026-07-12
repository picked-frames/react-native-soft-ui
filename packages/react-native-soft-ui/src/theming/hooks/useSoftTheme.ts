import { useContext } from 'react'
import {
  type ISoftThemeContext,
  SoftThemeContext,
} from '../contexts/SoftThemeProvider'
import { SoftThemeDeusEx } from '../themes'

/**
 * Reads the active Soft UI theme from context. Must be used within a
 * `SoftThemeProvider` (or `SoftThemeScope`) — throws otherwise, except in dev
 * mode, where it falls back to a default theme (to survive hot reload).
 *
 * @returns The current `ISoftThemeContext`: resolved theme colors, the
 * resolved light vector, `maxFontSizeMultiplier`, and `updateTheme`.
 * @example
 * ```tsx
 * const { colorAccent, updateTheme } = useSoftTheme()
 * ```
 */
export const useSoftTheme = (): ISoftThemeContext => {
  const context = useContext(SoftThemeContext)
  if (!context) {
    if (__DEV__) {
      // During hot reload, return a temporary default instead of throwing
      console.warn(
        'useSoftTheme: Context not available, using default theme (hot reload?)'
      )
      return {
        ...SoftThemeDeusEx,
        colorAccentFont: SoftThemeDeusEx.colorAccentFont ?? '#000000',
        maxFontSizeMultiplier: 0,
        updateTheme: () => {},
      }
    }
    throw new Error('useSoftTheme must be used within a SoftThemeProvider')
  }
  return context
}
