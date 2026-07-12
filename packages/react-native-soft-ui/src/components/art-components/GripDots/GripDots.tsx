import { Circle, Shadow } from '@shopify/react-native-skia'
import {
  type LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

const DEFAULT_RADIUS = 2
const DEFAULT_SPACING = 6
// Inner-shadow offset/blur as a fraction of the dot radius — tuned so the bump
// reads clearly convex.
const SHADOW_LEN_RATIO = 1.1
const SHADOW_BLUR_RATIO = 0.45

export interface GripDotsProps {
  /** Center of the thumb, in canvas coordinates. */
  cx: number
  cy: number
  /** Base fill (the thumb's surface color) — bumps read as the same material. */
  colorRoot: string
  colorLight: string
  colorDark: string
  lightFromDirection: LightSource
  /** Dot radius. */
  radius?: number
  /** Center-to-center distance between the dots (the square's side). */
  spacing?: number
}

/**
 * Four small raised bumps arranged in a square — a grip affordance (the dot-grid
 * counterpart to `GripLines`). Each bump is a `Circle` with two inner shadows
 * (light toward the light source, dark away) so it reads as a convex surface.
 */
const GripDots = ({
  cx,
  cy,
  colorRoot,
  colorLight,
  colorDark,
  lightFromDirection,
  radius = DEFAULT_RADIUS,
  spacing = DEFAULT_SPACING,
}: GripDotsProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)
  const len = radius * SHADOW_LEN_RATIO
  const blur = radius * SHADOW_BLUR_RATIO
  const half = spacing / 2

  return (
    <>
      {[-1, 1].map((oy) =>
        [-1, 1].map((ox) => (
          <Circle
            key={`${ox}:${oy}`}
            cx={cx + ox * half}
            cy={cy + oy * half}
            r={radius}
            color={colorRoot}
          >
            {/* Convex: highlight on the light side, shadow on the far side. */}
            <Shadow
              dx={-dx * len}
              dy={-dy * len}
              blur={blur}
              color={colorLight}
              inner
            />
            <Shadow
              dx={dx * len}
              dy={dy * len}
              blur={blur}
              color={colorDark}
              inner
            />
          </Circle>
        ))
      )}
    </>
  )
}

export default GripDots
