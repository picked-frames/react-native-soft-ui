import tinycolor from 'tinycolor2'
import { ISoftTheme } from '../contexts/SoftThemeProvider'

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

  // Check if target already meets contrast
  if (tinycolor.readability(bg, target) >= minContrast) {
    return target.toHexString()
  }

  const hsl = target.toHsl()
  const step = 0.01 // Adjust lightness in 1% increments

  // Try darkening first
  let darkerColor = tinycolor(target)
  for (let l = hsl.l; l >= 0; l -= step) {
    darkerColor = tinycolor({ h: hsl.h, s: hsl.s, l, a: hsl.a })
    if (tinycolor.readability(bg, darkerColor) >= minContrast) {
      return darkerColor.toHexString()
    }
  }

  // Try lightening
  let lighterColor = tinycolor(target)
  for (let l = hsl.l; l <= 1; l += step) {
    lighterColor = tinycolor({ h: hsl.h, s: hsl.s, l, a: hsl.a })
    if (tinycolor.readability(bg, lighterColor) >= minContrast) {
      return lighterColor.toHexString()
    }
  }

  // Fallback: use mostReadable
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
 * 4) Generates a "gap" color that is darker than the root color
 */
export const getColorsFromRootAndAccent = (
  colorRoot: string,
  colorAccent: string
): Omit<ISoftTheme, 'lightFromDirection'> => {
  const root = tinycolor(colorRoot)
  const hsl = root.toHsl()
  const alpha = root.getAlpha()

  const fontBase = root.isDark() ? '#FFFFFF' : '#000000'

  // Font color with WCAG AA compliance (4.5:1 contrast)
  const colorFont = getMinimallyCompliant(fontBase, colorRoot, 4.5)

  // Light shadow - lighter version for the highlight side
  const colorLight = tinycolor({
    h: hsl.h,
    s: Math.max(0, hsl.s - 0.1),
    l: Math.min(1, hsl.l + 0.05),
    a: alpha,
  }).toHexString()

  // Dark shadow - darker version for the shadow side
  const colorDark = tinycolor({
    h: hsl.h,
    s: Math.max(0, hsl.s - 0.1),
    l: Math.max(0, hsl.l - 0.05),
    a: alpha,
  }).toHexString()

  // Slight light - subtle lighter version for gradients
  const colorSlightLight = tinycolor({
    h: hsl.h,
    s: hsl.s,
    l: Math.min(1, hsl.l + 0.025),
    a: alpha,
  }).toHexString()

  // Slight dark - subtle darker version for gradients
  const colorSlightDark = tinycolor({
    h: hsl.h,
    s: hsl.s,
    l: Math.max(0, hsl.l - 0.025),
    a: alpha,
  }).toHexString()

  // Gap color, essentially a button outline. WCAG AA compliant against colorLight (the "shine" on the edge of buttons).
  const colorGap = getMinimallyCompliant(colorAccent, colorLight, 4.5)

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
  return tinycolor(color).setAlpha(opacity).toHexString()
}
