import { createContext, useCallback, useMemo, useState } from 'react'
import tinycolor from 'tinycolor2'
import { getColorsFromRootAndAccent } from '../util/colors'

export enum LightDirection {
  TOP_LEFT = 'topleft',
  TOP_RIGHT = 'topright',
  BOTTOM_LEFT = 'bottomleft',
  BOTTOM_RIGHT = 'bottomright',
}

export interface ISoftTheme {
  name: string
  colorRoot: string
  colorAccent: string
  colorFont: string
  colorLight: string
  colorDark: string
  colorSlightLight: string
  colorSlightDark: string
  colorGap: string
  lightFromDirection: LightDirection
  isDark: boolean
}

// colorRoot and colorAccent are required; the rest are derived if not provided
export interface ISoftThemeInput {
  name: string
  colorRoot: string
  colorAccent: string
  colorFont?: string
  colorLight?: string
  colorDark?: string
  colorSlightLight?: string
  colorSlightDark?: string
  colorGap?: string
  lightFromDirection?: LightDirection
  isDark?: boolean
}

export interface ISoftThemeContext extends ISoftTheme {
  updateTheme: (theme: ISoftThemeInput) => void
}

export const SoftThemeContext = createContext<ISoftThemeContext>(null as unknown as ISoftThemeContext)

export const SoftThemeProvider = ({
  defaultTheme,
  children,
}: {
  defaultTheme: ISoftTheme
  children: React.ReactNode
}) => {
  const [theme, setTheme] = useState<ISoftTheme>(defaultTheme)

  const updateTheme = useCallback(
    (themeInput: ISoftThemeInput) => {
      const newTheme = { ...theme }
      const newColors = getColorsFromRootAndAccent(
        themeInput.colorRoot,
        themeInput.colorAccent
      )
      Object.assign(newTheme, newColors)
      Object.assign(newTheme, themeInput)
      newTheme.isDark = tinycolor(newTheme.colorRoot as string).isDark()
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
