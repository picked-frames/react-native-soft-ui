import { Color } from '@shopify/react-native-skia'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react'
import { getBaseColorsFromRootColor, ISoftBaseColors } from '../util/colors'

export enum LightDirection {
  TOP_LEFT = 'topleft',
  TOP_RIGHT = 'topright',
  BOTTOM_LEFT = 'bottomleft',
  BOTTOM_RIGHT = 'bottomright',
}
interface ISoftThemeInput {
  colorRoot: Color
  colorFont: Color
  colorPositiveAccent: Color
  colorNegativeAccent: Color
  lightFromDirection: LightDirection
}

interface ISoftTheme extends ISoftBaseColors {
  colorFont: Color
  colorPositiveAccent: Color
  colorNegativeAccent: Color
  lightFromDirection: LightDirection
}

interface ISoftThemeContext extends ISoftTheme {
  updateTheme: (theme: Partial<ISoftThemeInput>) => void
}

export const SoftThemeContext = createContext<ISoftThemeContext>(null)

export const useSoftTheme = () => {
  const context = useContext(SoftThemeContext)
  if (!context) {
    throw new Error('useSoftTheme must be used within a SoftThemeProvider')
  }
  return context
}

export const SoftThemeProvider = ({
  defaultTheme,
  children,
}: {
  defaultTheme: ISoftTheme
  children: React.ReactNode
}) => {
  const [theme, setTheme] = useState<ISoftTheme>(defaultTheme)

  const updateTheme = useCallback(
    ({
      colorRoot,
      colorFont,
      colorPositiveAccent,
      colorNegativeAccent,
      lightFromDirection,
    }: Partial<ISoftThemeInput>) => {
      console.log('updating theme')
      const newTheme = { ...theme }
      if (colorRoot) {
        const newColors = getBaseColorsFromRootColor(colorRoot)
        Object.assign(newTheme, newColors)
      }

      if (colorFont) {
        newTheme.colorFont = colorFont
      }

      if (lightFromDirection) {
        newTheme.lightFromDirection = lightFromDirection
      }

      if (colorPositiveAccent) {
        newTheme.colorPositiveAccent = colorPositiveAccent
      }

      if (colorNegativeAccent) {
        newTheme.colorNegativeAccent = colorNegativeAccent
      }

      setTheme(newTheme)
    },
    [theme]
  )

  const value = useMemo(
    () => ({
      ...theme,
      updateTheme,
    }),
    [theme, updateTheme]
  )

  return (
    <SoftThemeContext.Provider value={value}>
      {children}
    </SoftThemeContext.Provider>
  )
}
