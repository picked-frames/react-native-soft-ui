import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import tinycolor from 'tinycolor2'
import { getColorsFromRootAndAccent, getContrastRatio } from '../util/colors'

export enum LightDirection {
  TOP_LEFT = 'topleft',
  TOP_RIGHT = 'topright',
  BOTTOM_LEFT = 'bottomleft',
  BOTTOM_RIGHT = 'bottomright',
}

/** A normalized light vector, pointing from the surface toward the light source. */
export type LightVector = { dx: number; dy: number }

/** Either a named corner preset or a raw normalized vector (from an angle). */
export type LightSource = LightDirection | LightVector

/** Corner presets expressed as angles (degrees, 0 = from top, clockwise positive). */
export const LIGHT_DIRECTION_ANGLES: Record<LightDirection, number> = {
  [LightDirection.TOP_LEFT]: -45,
  [LightDirection.TOP_RIGHT]: 45,
  [LightDirection.BOTTOM_LEFT]: -135,
  [LightDirection.BOTTOM_RIGHT]: 135,
}

/**
 * Normalized light vector for an angle in degrees (0 = from straight top,
 * clockwise positive). Unlike the old corner multipliers (which were ±1 on each
 * axis and so √2 too long on the diagonals), this is always unit length.
 */
export const getLightVector = (angleDeg: number): LightVector => {
  const r = (angleDeg * Math.PI) / 180
  return { dx: Math.sin(r), dy: -Math.cos(r) }
}

/** Resolve a LightSource (preset enum or raw vector) to a normalized vector. */
export const resolveLightVector = (light: LightSource): LightVector =>
  typeof light === 'string'
    ? getLightVector(LIGHT_DIRECTION_ANGLES[light])
    : light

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
  /** Optional arbitrary light angle (degrees, 0 = from top, clockwise +). Overrides lightFromDirection. */
  lightAngle?: number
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
  lightAngle?: number
  isDark?: boolean
}

export interface ISoftThemeContext
  extends Omit<ISoftTheme, 'lightFromDirection'> {
  /** Resolved to a raw vector when the active theme sets lightAngle. */
  lightFromDirection: LightSource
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

  const value = useMemo(() => {
    // When a theme specifies an arbitrary angle, resolve it to a vector here so
    // every downstream consumer gets the same normalized light source.
    // Use lightAngle only when it's a finite number; otherwise fall back to the
    // corner preset so a bad value (NaN/Infinity) can't silently kill all shadows.
    const lightFromDirection: LightSource =
      theme.lightAngle != null && Number.isFinite(theme.lightAngle)
        ? getLightVector(theme.lightAngle)
        : theme.lightFromDirection
    return { ...theme, lightFromDirection, updateTheme }
  }, [theme, updateTheme])

  // Dev-only WCAG guardrails: warn if body text or the gap outline wouldn't meet contrast minimums.
  useEffect(() => {
    if (!__DEV__) return

    if (theme.lightAngle != null && !Number.isFinite(theme.lightAngle)) {
      console.warn(
        `[soft-ui] Theme "${theme.name}" has an invalid lightAngle (${theme.lightAngle}); expected a finite number of degrees (0 = from top, clockwise +). Falling back to the "${theme.lightFromDirection}" corner preset.`
      )
    }

    const AA_TEXT = 4.5 // WCAG 1.4.3 — normal text
    const NON_TEXT = 3 // WCAG 1.4.11 — UI components / graphical objects

    const textRatio = getContrastRatio(theme.colorFont, theme.colorRoot)
    if (textRatio < AA_TEXT) {
      console.warn(
        `[soft-ui] Theme "${theme.name}" may fail WCAG AA: colorFont (${theme.colorFont}) on colorRoot (${theme.colorRoot}) is ${textRatio.toFixed(2)}:1, below the ${AA_TEXT}:1 needed for normal text.`
      )
    }

    const gapRatio = getContrastRatio(theme.colorGap, theme.colorLight)
    if (gapRatio < NON_TEXT) {
      console.warn(
        `[soft-ui] Theme "${theme.name}" may fail WCAG: colorGap (${theme.colorGap}) on colorLight (${theme.colorLight}) is ${gapRatio.toFixed(2)}:1, below the ${NON_TEXT}:1 needed for UI component outlines.`
      )
    }
  }, [theme])

  return (
    <SoftThemeContext.Provider value={value}>
      {children}
    </SoftThemeContext.Provider>
  )
}
