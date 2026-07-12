import tinycolor from 'tinycolor2'
import type { ISoftTheme } from '../contexts/SoftThemeProvider'

/**
 * Parse any color string to normalized [r, g, b] in 0–1, for Skia shader
 * uniforms (e.g. the liquid-glass `lightColor`). Robust to hex/rgb/named colors.
 *
 * @param color - Any tinycolor-parseable color string (hex, rgb, named).
 * @returns `[r, g, b]` each normalized to 0–1.
 */
export const hexToRgb = (color: string): [number, number, number] => {
  const { r, g, b } = tinycolor(color).toRgb()
  return [r / 255, g / 255, b / 255]
}

/**
 * Adjusts a target color to meet a minimum contrast ratio against a background,
 * making the smallest possible adjustment to stay close to the original color.
 *
 * @param targetColor - The color to adjust
 * @param backgroundColor - The background color to contrast against
 * @param minContrast - Minimum contrast ratio (default: 4.5 for WCAG AA)
 * @returns The minimally-adjusted color that meets the contrast requirement
 */
export const getMinimallyCompliant = (
  targetColor: string,
  backgroundColor: string,
  minContrast: number = 4.5
): string => {
  const bg = tinycolor(backgroundColor)
  const target = tinycolor(targetColor)

  if (tinycolor.readability(bg, target) >= minContrast) {
    return target.toHexString()
  }

  const hsl = target.toHsl()
  const step = 0.01

  let darkerColor = tinycolor(target)
  for (let l = hsl.l; l >= 0; l -= step) {
    darkerColor = tinycolor({ h: hsl.h, s: hsl.s, l, a: hsl.a })
    if (tinycolor.readability(bg, darkerColor) >= minContrast) {
      return darkerColor.toHexString()
    }
  }

  let lighterColor = tinycolor(target)
  for (let l = hsl.l; l <= 1; l += step) {
    lighterColor = tinycolor({ h: hsl.h, s: hsl.s, l, a: hsl.a })
    if (tinycolor.readability(bg, lighterColor) >= minContrast) {
      return lighterColor.toHexString()
    }
  }

  console.warn(
    `Could not adjust color ${targetColor} to meet contrast ratio of ${minContrast} against background ${backgroundColor}\n Falling back to mostReadable`
  )
  return tinycolor.mostReadable(bg, ['#000000', '#FFFFFF']).toHexString()
}

/**
 * 1) Generates light and dark shadow colors that are 0.05 more and less luminous than
 * the provided root color (for box shadows)
 *
 * 2) Generates subtle light and dark colors that are 0.025 more and less luminous than
 * the provided root color (for background gradients)
 *
 * 3) Generates a font color that is as close to 4.5:1 contrast ratio without going below it
 * against the provided root color (WCAG AA Normal Text)
 *
 * 4) Generates a soft, desaturated "gap" (outline) color from the accent, kept just above the 3:1 non-text minimum against colorLight
 *
 * @param colorRoot - The theme's base surface color (hex).
 * @param colorAccent - The theme's accent color (hex).
 * @returns The derived theme color set (all fields of `ISoftTheme` except `name` and `lightFromDirection`).
 */
export const getColorsFromRootAndAccent = (
  colorRoot: string,
  colorAccent: string
): Omit<ISoftTheme, 'lightFromDirection' | 'name'> => {
  const root = tinycolor(colorRoot)
  const hsl = root.toHsl()
  const alpha = root.getAlpha()

  const fontBase = root.isDark() ? '#FFFFFF' : '#000000'

  // Font color with WCAG AA compliance (4.5:1 contrast)
  const colorFont = getMinimallyCompliant(fontBase, colorRoot, 4.5)

  const colorLight = tinycolor({
    h: hsl.h,
    s: Math.max(0, hsl.s - 0.1),
    l: Math.min(1, hsl.l + 0.05),
    a: alpha,
  }).toHexString()

  const colorDark = tinycolor({
    h: hsl.h,
    s: Math.max(0, hsl.s - 0.1),
    l: Math.max(0, hsl.l - 0.05),
    a: alpha,
  }).toHexString()

  // Guardrail: the neumorphic shadows are ±0.05 lightness around the root. A
  // near-black root makes colorDark clamp at black, and a near-white root makes
  // colorLight clamp at white
  if (__DEV__) {
    const STEP = 0.05
    if (hsl.l < STEP) {
      console.warn(
        `[soft-ui] colorRoot ${colorRoot} is very dark (lightness ${hsl.l.toFixed(3)}): colorDark clamps toward black and only darkens ~${hsl.l.toFixed(3)} vs the intended ${STEP}, so dark shadows/insets read weak. Prefer a root lightness ≥ ${STEP}.`
      )
    } else if (hsl.l > 1 - STEP) {
      console.warn(
        `[soft-ui] colorRoot ${colorRoot} is very light (lightness ${hsl.l.toFixed(3)}): colorLight clamps toward white and only lightens ~${(1 - hsl.l).toFixed(3)} vs the intended ${STEP}, so highlights read weak. Prefer a root lightness ≤ ${1 - STEP}.`
      )
    }
  }

  const colorSlightLight = tinycolor({
    h: hsl.h,
    s: hsl.s,
    l: Math.min(1, hsl.l + 0.025),
    a: alpha,
  }).toHexString()

  const colorSlightDark = tinycolor({
    h: hsl.h,
    s: hsl.s,
    l: Math.max(0, hsl.l - 0.025),
    a: alpha,
  }).toHexString()

  const colorGap = softenToContrast(colorAccent, colorLight, 3.2)

  return {
    colorRoot,
    colorAccent,
    colorFont,
    colorLight,
    colorDark,
    colorSlightLight,
    colorSlightDark,
    colorGap,
    isDark: root.isDark(),
  }
}

/**
 * Adjusts the opacity/alpha of a color
 * @param color - The color to adjust
 * @param opacity - The new opacity value (0-1)
 * @returns The color with adjusted opacity
 */
export const withOpacity = (color: string, opacity: number): string => {
  // toHex8String preserves the alpha channel; toHexString would discard it.
  return tinycolor(color).setAlpha(opacity).toHex8String()
}

/**
 * WCAG contrast ratio (1–21) between a foreground and background color.
 *
 * @param foreground - Foreground color (hex/rgb/named).
 * @param background - Background color (hex/rgb/named).
 * @returns The contrast ratio, from 1 (no contrast) to 21 (max contrast).
 */
export const getContrastRatio = (
  foreground: string,
  background: string
): number => tinycolor.readability(foreground, background)

/**
 * Ensure an accent clears 3:1 (WCAG 1.4.11) against a background so fills stay perceivable.
 *
 * @param accent - The accent color to check/adjust (hex).
 * @param background - The background it's placed on (hex).
 * @returns `accent` unchanged if compliant, otherwise minimally adjusted to meet 3:1.
 */
export const ensureAccentContrast = (
  accent: string,
  background: string
): string => getMinimallyCompliant(accent, background, 3)

/**
 * Auto-derive an AA (4.5:1) text/icon color to sit on an accent fill.
 *
 * @param accent - The accent fill color (hex).
 * @returns A black or white derived color, adjusted to clear 4.5:1 against `accent`.
 */
export const deriveOnAccentColor = (accent: string): string =>
  getMinimallyCompliant(
    tinycolor(accent).isDark() ? '#FFFFFF' : '#000000',
    accent,
    4.5
  )

/**
 * Produces a soft, desaturated tint of `color` that sits just above `target`
 * contrast against `background`. Used for decorative outlines (the gap ring) so
 * they stay subtle while still clearing the WCAG non-text 3:1 minimum.
 *
 * @param color - The color to soften (hex).
 * @param background - The background it's placed on (hex).
 * @param target - Minimum contrast ratio to stay just above (default 3, WCAG 1.4.11).
 * @returns The softened, desaturated color, just above `target` contrast.
 */
export const softenToContrast = (
  color: string,
  background: string,
  target = 3
): string => {
  const desaturated = tinycolor(color).desaturate(50)
  if (tinycolor.readability(desaturated, background) <= target) {
    // Already too low-contrast — push it up to the minimum compliant value.
    return getMinimallyCompliant(desaturated.toHexString(), background, target)
  }
  // Too high-contrast — blend toward the background until just above target.
  let result = desaturated
  for (let p = 5; p <= 95; p += 5) {
    const candidate = tinycolor.mix(desaturated, background, p)
    if (tinycolor.readability(candidate, background) < target) break
    result = candidate
  }
  return result.toHexString()
}
