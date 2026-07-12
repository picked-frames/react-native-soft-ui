import { type ISoftTheme, LightDirection } from './contexts/SoftThemeProvider'
import { getColorsFromRootAndAccent } from './util/colors'

/**
 * Build a complete theme from just a root + accent color. The neumorphic
 * shadow/gap/font palette is derived (see `getColorsFromRootAndAccent`), so a
 * theme is defined by the two colors that actually matter. Roots stay within a
 * comfortable lightness range (not near-black/white) so shadows read; accents
 * clear 3:1 against the root so fills stay perceivable.
 */
const makeTheme = (
  name: string,
  colorRoot: string,
  colorAccent: string,
  opts: { lightAngle?: number; colorAccentFont?: string } = {}
): ISoftTheme => ({
  name,
  ...getColorsFromRootAndAccent(colorRoot, colorAccent),
  lightFromDirection: LightDirection.TOP_LEFT,
  lightAngle: opts.lightAngle ?? -20,
  ...(opts.colorAccentFont ? { colorAccentFont: opts.colorAccentFont } : {}),
})

/** Dark — warm charcoal + gold. */
export const SoftThemeDeusEx = makeTheme('DeusEx', '#2b2826', '#d9ad57')
/** Light — airy cool blue. */
export const SoftThemeFlume = makeTheme('Flume', '#e7ecf3', '#4361ee')
/** Dark — indigo slate + electric cyan. */
export const SoftThemeAmped = makeTheme('Amped', '#26283b', '#22d3ee')
/** Light — warm cream + burnt amber. */
export const SoftThemeLinen = makeTheme('Linen', '#ece4d6', '#b45309')
/** Dark — deep navy + soft violet. */
export const SoftThemeNocturne = makeTheme('Nocturne', '#1e2233', '#a78bfa')
/** Light — pale sage + emerald. */
export const SoftThemeSage = makeTheme('Sage', '#e4eae1', '#1a7a4f')

/** Bundled themes in cycle order (alternating dark/light) — all WCAG-compliant. */
export const softThemes: ISoftTheme[] = [
  SoftThemeDeusEx,
  SoftThemeFlume,
  SoftThemeAmped,
  SoftThemeLinen,
  SoftThemeNocturne,
  SoftThemeSage,
]
