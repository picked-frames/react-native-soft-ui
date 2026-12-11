import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import tinycolor from 'tinycolor2'
import { warnUnsupportedGpu } from '../../utils/warnUnsupportedGpu'
import {
  deriveOnAccentColor,
  ensureAccentContrast,
  getColorsFromRootAndAccent,
  getContrastRatio,
} from '../util/colors'

/**
 * Preset corner directions the neumorphic light source can come from. Maps to
 * signed angles via `LIGHT_DIRECTION_ANGLES`.
 */
export enum LightDirection {
  /** Light from the top-left corner. */
  TOP_LEFT = 'topleft',
  /** Light from the top-right corner. */
  TOP_RIGHT = 'topright',
  /** Light from the bottom-left corner. */
  BOTTOM_LEFT = 'bottomleft',
  /** Light from the bottom-right corner. */
  BOTTOM_RIGHT = 'bottomright',
}

/** A normalized (unit-length) 2D light direction vector. */
export type LightVector = {
  /** Horizontal component, roughly -1 to 1. */
  dx: number
  /** Vertical component, roughly -1 to 1 (negative = light from above). */
  dy: number
}

/** Either a preset corner (`LightDirection`) or a raw, normalized `LightVector`. */
export type LightSource = LightDirection | LightVector

/** Signed angle (degrees, 0 = from top, clockwise +) for each `LightDirection` preset. */
export const LIGHT_DIRECTION_ANGLES: Record<LightDirection, number> = {
  [LightDirection.TOP_LEFT]: -45,
  [LightDirection.TOP_RIGHT]: 45,
  [LightDirection.BOTTOM_LEFT]: -135,
  [LightDirection.BOTTOM_RIGHT]: 135,
}

/**
 * Normalized (unit-length) light vector for an angle in degrees (0 = from
 * straight top, clockwise positive).
 *
 * @param angleDeg - Light angle in degrees (0 = from top, clockwise +).
 * @returns The unit-length `LightVector` pointing toward the light.
 */
export const getLightVector = (angleDeg: number): LightVector => {
  const r = (angleDeg * Math.PI) / 180
  return { dx: Math.sin(r), dy: -Math.cos(r) }
}

/**
 * Resolve a LightSource (preset enum or raw vector) to a normalized vector.
 *
 * @param light - A `LightDirection` preset or a raw `LightVector`.
 * @returns The normalized `LightVector`.
 */
export const resolveLightVector = (light: LightSource): LightVector =>
  typeof light === 'string'
    ? getLightVector(LIGHT_DIRECTION_ANGLES[light])
    : light

/** A fully-resolved Soft UI theme: every color and light setting has a concrete value. */
export interface ISoftTheme {
  /** Display name of the theme (e.g. 'DeusEx'). */
  name: string
  /** Base surface color the whole theme derives from. Hex string. */
  colorRoot: string
  /** Accent color used for fills (buttons, chip fills, progress). Hex string. */
  colorAccent: string
  /** Body/icon text color on `colorRoot`, resolved to WCAG AA contrast. Hex string. */
  colorFont: string
  /** Lighter neumorphic shadow color (highlight side). Hex string. */
  colorLight: string
  /** Darker neumorphic shadow color (shadow side). Hex string. */
  colorDark: string
  /** Subtle lighter tint, for background gradients. Hex string. */
  colorSlightLight: string
  /** Subtle darker tint, for background gradients. Hex string. */
  colorSlightDark: string
  /** Desaturated outline color for the gap ring, derived from the accent. Hex string. */
  colorGap: string
  /** Text/icon color on accent fills (chip fill, etc.). Optional — defaults to an
   *  auto-derived AA-contrasting color. Set it to force a specific on-accent color
   *  (e.g. white), but keep it ≥4.5:1 against the accent. */
  colorAccentFont?: string
  /** Preset corner the neumorphic light source comes from. */
  lightFromDirection: LightDirection
  /** Optional arbitrary light angle (degrees, 0 = from top, clockwise +). Overrides lightFromDirection. */
  lightAngle?: number
  /** Whether `colorRoot` is a dark color (drives default text/on-root contrast). */
  isDark: boolean
}

/** Partial theme input: `colorRoot` and `colorAccent` are required, everything
 *  else is derived if omitted (see `getColorsFromRootAndAccent`). */
export interface ISoftThemeInput {
  /** Display name of the theme. */
  name: string
  /** Base surface color the theme derives from. Hex string. */
  colorRoot: string
  /** Accent color used for fills (buttons, chip fills, progress). Hex string. */
  colorAccent: string
  /** Body/icon text color on `colorRoot`. Derived if omitted. Hex string. */
  colorFont?: string
  /** Lighter neumorphic shadow color. Derived if omitted. Hex string. */
  colorLight?: string
  /** Darker neumorphic shadow color. Derived if omitted. Hex string. */
  colorDark?: string
  /** Subtle lighter tint for background gradients. Derived if omitted. Hex string. */
  colorSlightLight?: string
  /** Subtle darker tint for background gradients. Derived if omitted. Hex string. */
  colorSlightDark?: string
  /** Desaturated outline color for the gap ring. Derived from the accent if omitted. Hex string. */
  colorGap?: string
  /** Text/icon color on accent fills. Auto-derived (AA contrast) if omitted. Hex string. */
  colorAccentFont?: string
  /** Preset corner the neumorphic light source comes from. */
  lightFromDirection?: LightDirection
  /** Optional arbitrary light angle (degrees, 0 = from top, clockwise +). Overrides lightFromDirection. */
  lightAngle?: number
  /** Whether `colorRoot` is a dark color. Derived from `colorRoot` if omitted. */
  isDark?: boolean
}

/** The resolved theme plus runtime accessors, as read via `useSoftTheme`. */
export interface ISoftThemeContext
  extends Omit<ISoftTheme, 'lightFromDirection' | 'colorAccentFont'> {
  /** Resolved to a raw vector when the active theme sets lightAngle. */
  lightFromDirection: LightSource
  /** Resolved on-accent text/icon color (theme override or auto-derived). */
  colorAccentFont: string
  /** Max Dynamic Type / font-scale multiplier applied to themed text. 0 = no cap. */
  maxFontSizeMultiplier: number
  /** Replaces the active theme, re-deriving dependent colors from the input. */
  updateTheme: (theme: ISoftThemeInput) => void
}

/** React context carrying the active `ISoftThemeContext`. Prefer `useSoftTheme`
 *  over consuming this directly. */
export const SoftThemeContext = createContext<ISoftThemeContext>(
  null as unknown as ISoftThemeContext
)

/**
 * Root provider for Soft UI theming. Holds the active theme in state and
 * exposes it (plus `updateTheme`) via `SoftThemeContext` to every Soft UI
 * component in the subtree. Also runs dev-only WCAG contrast guardrails that
 * warn (never throw) when a theme's colors risk failing accessibility
 * minimums.
 *
 * @example
 * ```tsx
 * <SoftThemeProvider defaultTheme={SoftThemeDeusEx}>
 *   <App />
 * </SoftThemeProvider>
 * ```
 */
export const SoftThemeProvider = ({
  defaultTheme,
  maxFontSizeMultiplier = 0,
  children,
}: {
  /** Theme to render with on first mount. */
  defaultTheme: ISoftTheme
  /** Max Dynamic Type / font-scale multiplier for themed text. Default 0 (no cap). */
  maxFontSizeMultiplier?: number
  /** Subtree to provide the theme to. */
  children: React.ReactNode
}) => {
  const [theme, setTheme] = useState<ISoftTheme>(defaultTheme)

  // Dev-only: say why Skia surfaces stay blank on an Android GPU without Vulkan.
  useEffect(warnUnsupportedGpu, [])

  const updateTheme = useCallback(
    (themeInput: ISoftThemeInput) => {
      const newTheme = { ...theme }
      const newColors = getColorsFromRootAndAccent(
        themeInput.colorRoot,
        themeInput.colorAccent
      )
      Object.assign(newTheme, newColors)
      Object.assign(newTheme, themeInput)
      newTheme.colorAccentFont = themeInput.colorAccentFont
      newTheme.isDark = tinycolor(newTheme.colorRoot as string).isDark()
      setTheme(newTheme)
    },
    [theme]
  )

  const value = useMemo(() => {
    const lightFromDirection: LightSource =
      theme.lightAngle != null && Number.isFinite(theme.lightAngle)
        ? getLightVector(theme.lightAngle)
        : theme.lightFromDirection
    // Guarantee the accent clears 3:1 against the surface (WCAG 1.4.11) so accent
    // fills — buttons, chip fills, progress — stay perceivable. No-op when the
    // theme's accent already complies; a safety net for custom/updated themes.
    const colorAccent = ensureAccentContrast(theme.colorAccent, theme.colorRoot)
    // On-accent text/icons: the theme's override, or an auto-derived AA color.
    const colorAccentFont =
      theme.colorAccentFont ?? deriveOnAccentColor(colorAccent)
    return {
      ...theme,
      lightFromDirection,
      colorAccent,
      colorAccentFont,
      maxFontSizeMultiplier,
      updateTheme,
    }
  }, [theme, maxFontSizeMultiplier, updateTheme])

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

    const resolvedAccent = ensureAccentContrast(
      theme.colorAccent,
      theme.colorRoot
    )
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

/** Partial theme override accepted by `SoftThemeScope`. */
export type SoftThemeOverride = Partial<ISoftThemeInput>

/**
 * Scopes a partial theme override to a subtree — one-off colouring without
 * touching the global theme. Reads the parent theme from context, merges the
 * override (re-deriving dependent colors when `colorRoot`/`colorAccent` change,
 * and re-running the accessibility resolution), and re-provides it. Because it
 * works through context it cascades correctly to nested and composed components;
 * `updateTheme` still targets the root theme.
 *
 * @example
 * ```tsx
 * <SoftThemeScope override={{ colorAccent: '#e63946' }}>
 *   <SoftButton>Danger</SoftButton>
 * </SoftThemeScope>
 * ```
 */
export const SoftThemeScope = ({
  override,
  children,
}: {
  /** Partial theme fields to override for this subtree. */
  override: SoftThemeOverride
  /** Subtree to provide the overridden theme to. */
  children: React.ReactNode
}) => {
  const parent = useContext(SoftThemeContext)

  const value = useMemo<ISoftThemeContext>(() => {
    const rootChanged = override.colorRoot != null
    const accentChanged = override.colorAccent != null
    const colorRoot = override.colorRoot ?? parent.colorRoot
    const accentRaw = override.colorAccent ?? parent.colorAccent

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

    merged.colorAccent = ensureAccentContrast(accentRaw, colorRoot)
    merged.colorAccentFont =
      override.colorAccentFont ??
      (accentChanged
        ? deriveOnAccentColor(merged.colorAccent)
        : parent.colorAccentFont)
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
