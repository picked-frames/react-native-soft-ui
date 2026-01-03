import { Color } from '@shopify/react-native-skia'

export interface ISoftBaseColors {
  colorRoot: Color
  colorFont: Color
  colorGap: Color
  colorLight: Color
  colorDark: Color
  colorSlightLight: Color
  colorSlightDark: Color
}

/**
 * Converts a Color to RGBA components (0-255)
 */
const colorToRgba = (color: Color): [number, number, number, number] => {
  // Ensure color is a string
  const colorString = typeof color === 'string' ? color : String(color)
  
  // Remove # if present
  const hex = colorString.replace('#', '')
  
  // Parse hex string
  const colorValue = parseInt(hex, 16)
  
  // Check if it's 8-digit hex (RGBA) or 6-digit hex (RGB)
  const hasAlpha = hex.length === 8
  
  if (hasAlpha) {
    // Format: #RRGGBBAA
    const r = (colorValue >> 24) & 0xff
    const g = (colorValue >> 16) & 0xff
    const b = (colorValue >> 8) & 0xff
    const a = (colorValue & 0xff) / 255
    return [r, g, b, a]
  } else {
    // Format: #RRGGBB
    const r = (colorValue >> 16) & 0xff
    const g = (colorValue >> 8) & 0xff
    const b = colorValue & 0xff
    return [r, g, b, 1]
  }
}

/**
 * Converts RGBA components to a hex color string
 */
const rgbaToHex = (r: number, g: number, b: number, a: number = 1): Color => {
  const toHex = (n: number) => Math.round(n).toString(16).padStart(2, '0')
  if (a < 1) {
    return `#${toHex(r)}${toHex(g)}${toHex(b)}${toHex(a * 255)}`
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

/**
 * Converts RGB to HSL
 */
const rgbToHsl = (
  r: number,
  g: number,
  b: number
): [number, number, number] => {
  r /= 255
  g /= 255
  b /= 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2

  if (max === min) {
    return [0, 0, l]
  }

  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

  let h = 0
  switch (max) {
    case r:
      h = ((g - b) / d + (g < b ? 6 : 0)) / 6
      break
    case g:
      h = ((b - r) / d + 2) / 6
      break
    case b:
      h = ((r - g) / d + 4) / 6
      break
  }

  return [h * 360, s, l]
}

/**
 * Converts HSL to RGB
 */
const hslToRgb = (
  h: number,
  s: number,
  l: number
): [number, number, number] => {
  h /= 360

  if (s === 0) {
    const gray = Math.round(l * 255)
    return [gray, gray, gray]
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q

  const r = hue2rgb(p, q, h + 1 / 3)
  const g = hue2rgb(p, q, h)
  const b = hue2rgb(p, q, h - 1 / 3)

  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)]
}

/**
 * Calculates relative luminance for contrast ratio
 */
const getLuminance = (r: number, g: number, b: number): number => {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    c /= 255
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs
}

/**
 * Calculates contrast ratio between two colors
 */
const getContrastRatio = (
  rgb1: [number, number, number],
  rgb2: [number, number, number]
): number => {
  const lum1 = getLuminance(...rgb1)
  const lum2 = getLuminance(...rgb2)
  const brightest = Math.max(lum1, lum2)
  const darkest = Math.min(lum1, lum2)
  return (brightest + 0.05) / (darkest + 0.05)
}

/**
 * Generates a WCAG AA compliant font color (4.5:1 contrast ratio)
 */
const getContrastingFontColor = (backgroundColor: Color): Color => {
  const [r, g, b] = colorToRgba(backgroundColor)
  const backgroundRgb: [number, number, number] = [r, g, b]

  // Try white first
  const whiteRgb: [number, number, number] = [255, 255, 255]
  if (getContrastRatio(backgroundRgb, whiteRgb) >= 4.5) {
    return '#FFFFFF'
  }

  // Try black
  const blackRgb: [number, number, number] = [0, 0, 0]
  if (getContrastRatio(backgroundRgb, blackRgb) >= 4.5) {
    return '#000000'
  }

  // If neither pure white nor black works, find a gray that does
  const backgroundLum = getLuminance(...backgroundRgb)

  // Use darker gray if background is light, lighter gray if background is dark
  if (backgroundLum > 0.5) {
    // Background is light, try progressively darker grays
    for (let gray = 0; gray <= 255; gray += 5) {
      const grayRgb: [number, number, number] = [gray, gray, gray]
      if (getContrastRatio(backgroundRgb, grayRgb) >= 4.5) {
        return rgbaToHex(gray, gray, gray)
      }
    }
    return '#000000'
  } else {
    // Background is dark, try progressively lighter grays
    for (let gray = 255; gray >= 0; gray -= 5) {
      const grayRgb: [number, number, number] = [gray, gray, gray]
      if (getContrastRatio(backgroundRgb, grayRgb) >= 4.5) {
        return rgbaToHex(gray, gray, gray)
      }
    }
    return '#FFFFFF'
  }
}

/**
 * Generates all color variations needed for neumorphic design
 */
export const getBaseColorsFromRootColor = (
  colorRoot: Color
): ISoftBaseColors => {
  const [r, g, b, a] = colorToRgba(colorRoot)
  const [h, s, l] = rgbToHsl(r, g, b)

  // Font color with WCAG AA compliance (4.5:1 contrast)
  const colorFont = getContrastingFontColor(colorRoot)

  // Gap color - very dark version of root (reduce lightness significantly)
  const gapL = Math.max(0, l - 0.125)
  const [gapR, gapG, gapB] = hslToRgb(h, s, gapL)
  const colorGap = rgbaToHex(gapR, gapG, gapB, a)

  // Light shadow - lighter version for the highlight side
  const lightL = Math.min(1, l + 0.05)
  const [lightR, lightG, lightB] = hslToRgb(h, Math.max(0, s - 0.1), lightL)
  const colorLight = rgbaToHex(lightR, lightG, lightB, a)

  // Dark shadow - darker version for the shadow side
  const shadowL = Math.max(0, l - 0.05)
  const [shadowR, shadowG, shadowB] = hslToRgb(h, Math.max(0, s - 0.1), shadowL)
  const colorDark = rgbaToHex(shadowR, shadowG, shadowB, a)

  // Slight light - subtle lighter version for gradients
  const slightLightL = Math.min(1, l + 0.025)
  const [slightLightR, slightLightG, slightLightB] = hslToRgb(
    h,
    s,
    slightLightL
  )
  const colorSlightLight = rgbaToHex(slightLightR, slightLightG, slightLightB, a)

  // Slight shadow - subtle darker version for gradients
  const slightShadowL = Math.max(0, l - 0.025)
  const [slightShadowR, slightShadowG, slightShadowB] = hslToRgb(
    h,
    s,
    slightShadowL
  )
  const colorSlightDark = rgbaToHex(
    slightShadowR,
    slightShadowG,
    slightShadowB,
    a
  )

  return {
    colorRoot,
    colorFont,
    colorGap,
    colorLight,
    colorDark,
    colorSlightLight,
    colorSlightDark,
  }
}
