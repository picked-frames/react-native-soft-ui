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

/* Knob-specific shadows: a knob is a raised physical object, so it gets a larger,
 * softer, dark-only drop shadow (more z-height, no light-side halo) and a deeper
 * dimple recess than the flush button/card language. */
export const KNOB_SHADOW_LENGTH = 7
export const KNOB_SHADOW_BLUR = 12
export const KNOB_DIMPLE_LENGTH = 4
export const KNOB_DIMPLE_BLUR = 5

/* The padding around the component so shadows are not clipped. */ 
export const SHADOW_OFFSET = SHADOW_THREE_LENGTH + SHADOW_THREE_BLUR

/* Smaller shadow offset for small elements (uses only first two shadow tiers) */
export const SMALL_SHADOW_OFFSET = SHADOW_TWO_LENGTH + SHADOW_TWO_BLUR

/* Small controls scale their outer-shadow tiers down by this factor. */
export const SMALL_SHADOW_SCALE = 0.5

/* Margin to align plain (non-neumorphic) content — e.g. a label above an input —
 * with the left edge of a neumorphic component's gap ring. A default-offset
 * component reserves SHADOW_OFFSET of transparent shadow padding plus the LIP,
 * so shifting sibling content by this much lines it up with the visible gap. */
export const CONTENT_SHADOW_MARGIN = SHADOW_OFFSET + LIP_WIDTH

/* Same idea, for components that use the tighter 'small' shadow offset
 * (SoftChip, SoftDivider, SoftProgress). */
export const SMALL_CONTENT_SHADOW_MARGIN = SMALL_SHADOW_OFFSET + LIP_WIDTH

/* Scale and opacity values when the button is pressed */
export const PRESSED_SCALE = 0.95
export const PRESSED_OPACITY = 0.85

/* Disabled opacity */
export const DISABLED_OPACITY = 0.4

/* Shared animation timing tokens (ms). Use these instead of inline literals so
 * motion stays consistent and tunable in one place.
 *  - fast: quick presses / small state changes
 *  - base: standard transitions (thumb slides, fades)
 *  - slow: larger fills (progress)
 *  - loop: one cycle of an indeterminate/looping animation */
export const DURATION = {
  fast: 150,
  base: 200,
  slow: 300,
  loop: 1200,
} as const

/* Minimum interactive touch target (pt) per WCAG / platform HIG. Small controls
 * pad to this via hitSlop rather than growing their visual size. */
export const MIN_TOUCH_TARGET = 44