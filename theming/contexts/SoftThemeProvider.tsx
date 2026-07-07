import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import tinycolor from 'tinycolor2'
import {
  deriveOnAccentColor,
  ensureAccentContrast,
  getColorsFromRootAndAccent,
  getContrastRatio,
} from '../util/colors'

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
  /** Text/icon color on accent fills (chip fill, etc.). Optional — defaults to an
   *  auto-derived AA-contrasting color. Set it to force a specific on-accent color
   *  (e.g. white), but keep it ≥4.5:1 against the accent. */
  colorAccentFont?: string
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
  colorAccentFont?: string
  lightFromDirection?: LightDirection
  lightAngle?: number
  isDark?: boolean
}

export interface ISoftThemeContext
  extends Omit<ISoftTheme, 'lightFromDirection' | 'colorAccentFont'> {
  /** Resolved to a raw vector when the active theme sets lightAngle. */
  lightFromDirection: LightSource
  /** Resolved on-accent text/icon color (theme override or auto-derived). */
  colorAccentFont: string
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
      // Reset the (optional) on-accent font from the input so a partial
      // Object.assign can't leave a stale value carried over from the prior theme.
      newTheme.colorAccentFont = themeInput.colorAccentFont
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
    // Guarantee the accent clears 3:1 against the surface (WCAG 1.4.11) so accent
    // fills — buttons, chip fills, progress — stay perceivable. No-op when the
    // theme's accent already complies; a safety net for custom/updated themes.
    const colorAccent = ensureAccentContrast(theme.colorAccent, theme.colorRoot)
    // On-accent text/icons: the theme's override, or an auto-derived AA color.
    const colorAccentFont = theme.colorAccentFont ?? deriveOnAccentColor(colorAccent)
    return {
      ...theme,
      lightFromDirection,
      colorAccent,
      colorAccentFont,
      updateTheme,
    }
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

    const resolvedAccent = ensureAccentContrast(theme.colorAccent, theme.colorRoot)
    const accentRatio = getContrastRatio(theme.colorAccent, theme.colorRoot)
    if (accentRatio < NON_TEXT) {
      console.warn(
        `[soft-ui] Theme "${theme.name}": colorAccent (${theme.colorAccent}) on colorRoot (${theme.colorRoot}) is ${accentRatio.toFixed(2)}:1, below the ${NON_TEXT}:1 needed for accent fills (buttons/chips/progress). It's auto-adjusted at runtime, but consider deepening the theme's accent.`
      )
    }

    // A theme-supplied on-accent font must clear AA text contrast against the accent.
    if (theme.colorAccentFont) {
      const onAccent = getContrastRatio(theme.colorAccentFont, resolvedAccent)
      if (onAccent < AA_TEXT) {
        console.warn(
          `[soft-ui] Theme "${theme.name}": colorAccentFont (${theme.colorAccentFont}) on the accent (${resolvedAccent}) is ${onAccent.toFixed(2)}:1, below the ${AA_TEXT}:1 needed for text/icons on accent fills.`
        )
      }
    }
  }, [theme])

  return (
    <SoftThemeContext.Provider value={value}>
      {children}
    </SoftThemeContext.Provider>
  )
}

/** A partial theme patch for `SoftThemeScope` — any subset of the theme colors. */
export type SoftThemeOverride = Partial<ISoftThemeInput>

/**
 * Scopes a partial theme override to a subtree — one-off colouring without
 * touching the global theme. Reads the parent theme from context, merges the
 * override (re-deriving dependent colors when `colorRoot`/`colorAccent` change,
 * and re-running the accessibility resolution), and re-provides it. Because it
 * works through context it cascades correctly to nested and composed components;
 * `updateTheme` still targets the root theme.
 */
export const SoftThemeScope = ({
  override,
  children,
}: {
  override: SoftThemeOverride
  children: React.ReactNode
}) => {
  const parent = useContext(SoftThemeContext)

  const value = useMemo<ISoftThemeContext>(() => {
    const rootChanged = override.colorRoot != null
    const accentChanged = override.colorAccent != null
    const colorRoot = override.colorRoot ?? parent.colorRoot
    const accentRaw = override.colorAccent ?? parent.colorAccent

    // Re-derive shadows/gap/font/slights only when root or accent changed.
    const derived =
      rootChanged || accentChanged
        ? getColorsFromRootAndAccent(colorRoot, accentRaw)
        : {}

    const merged = {
      ...parent,
      ...derived,
      ...override,
      colorRoot,
      isDark: tinycolor(colorRoot).isDark(),
    } as ISoftThemeContext

    // Keep the accent ≥3:1 vs the (possibly new) root.
    merged.colorAccent = ensureAccentContrast(accentRaw, colorRoot)
    // On-accent text: explicit override → re-derive if the accent changed →
    // otherwise keep the parent's already-resolved on-accent color.
    merged.colorAccentFont =
      override.colorAccentFont ??
      (accentChanged ? deriveOnAccentColor(merged.colorAccent) : parent.colorAccentFont)
    // Light: re-resolve only if the override touches it; else keep the parent's.
    if (override.lightAngle != null && Number.isFinite(override.lightAngle)) {
      merged.lightFromDirection = getLightVector(override.lightAngle)
    } else if (override.lightFromDirection != null) {
      merged.lightFromDirection = override.lightFromDirection
    }
    return merged
  }, [parent, override])

  return (
    <SoftThemeContext.Provider value={value}>
      {children}
    </SoftThemeContext.Provider>
  )
}
