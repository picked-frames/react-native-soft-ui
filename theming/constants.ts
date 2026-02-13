import { LightDirection } from './contexts/SoftThemeProvider'

/* The width of the dark "gap" between the lip and the shine */
export const GAP_WIDTH = 1

/* The width of the outer "lip" of the component */
export const LIP_WIDTH = 2

/* Width of the inner shine effect */
export const SHINE_WIDTH = 1

/* The default outer corner radius of the component */
export const CORNER_RADIUS = 12

/* Length of tiered box shadows for light and dark box shadows.
 * The larger the number, the longer and more subtle the shadow.
 */
export const SHADOW_ONE_LENGTH = 2
export const SHADOW_TWO_LENGTH = 3
export const SHADOW_THREE_LENGTH = 5
export const SHADOW_ONE_BLUR = 1
export const SHADOW_TWO_BLUR = 2
export const SHADOW_THREE_BLUR = 3
export const INNER_SHADOW_LENGTH = 4
export const INNER_SHADOW_BLUR = 4

/* The padding around the component so shadows are not clipped. */ 
export const SHADOW_OFFSET = SHADOW_THREE_LENGTH + SHADOW_THREE_BLUR

/* Smaller shadow offset for small elements (uses only first two shadow tiers) */
export const SMALL_SHADOW_OFFSET = SHADOW_TWO_LENGTH + SHADOW_TWO_BLUR

/* Scale and opacity values when the button is pressed */
export const PRESSED_SCALE = 0.95
export const PRESSED_OPACITY = 0.85

/* Disabled opacity */
export const DISABLED_OPACITY = 0.4

/* Light direction multipliers for shadow calculations */
export const LIGHT_DIRECTION_MULTIPLIERS = {
  [LightDirection.TOP_LEFT]: { dx: -1, dy: -1 },
  [LightDirection.TOP_RIGHT]: { dx: 1, dy: -1 },
  [LightDirection.BOTTOM_LEFT]: { dx: -1, dy: 1 },
  [LightDirection.BOTTOM_RIGHT]: { dx: 1, dy: 1 },
}