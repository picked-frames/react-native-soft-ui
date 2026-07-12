import { useContext } from 'react'
import {
  type ISoftThemeContext,
  SoftThemeContext,
} from '../contexts/SoftThemeProvider'
import { SoftThemeDeusEx } from '../themes'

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
