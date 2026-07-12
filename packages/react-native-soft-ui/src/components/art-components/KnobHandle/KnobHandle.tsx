import {
  Box,
  BoxShadow,
  type Color,
  type SkRRect,
} from '@shopify/react-native-skia'
import {
  type DerivedValue,
  type SharedValue,
  useDerivedValue,
} from 'react-native-reanimated'
import {
  INNER_SHADOW_BLUR,
  INNER_SHADOW_LENGTH,
  SHADOW_TWO_BLUR,
  SHADOW_TWO_LENGTH,
} from '../../../theming/constants'
import type { LightVector } from '../../../theming/contexts/SoftThemeProvider'

export interface KnobHandleProps {
  lip: DerivedValue<SkRRect>
  surface: DerivedValue<SkRRect>
  colorRoot: Color
  colorLight: Color
  colorDark: Color
  /** Fixed world light vector (points toward the light source). */
  lightVector: LightVector
  /** Handle rotation in degrees (0 = up, clockwise +), matching the enclosing Group transform. */
  angle: SharedValue<number>
}

/**
 * The raised capsule indicator for SoftKnob's `handle` variant.
 *
 * A rotating raised bar can't reuse the flat `OuterShadows`/`Surface` art-
 * components: those bake their highlight/shadow offsets from the global light,
 * but the handle is drawn inside a rotated `Group`, so that shading would spin
 * with the bar and end up lit from the wrong side once it points away from the
 * light. Here we counter-rotate the world light into the handle's local frame
 * (rotate by -angle) as a Reanimated derived value, so after the Group applies
 * +angle the neumorphic shading lands back on the real, fixed light direction —
 * and it updates smoothly on the UI thread as the knob turns.
 */
const KnobHandle = ({
  lip,
  surface,
  colorRoot,
  colorLight,
  colorDark,
  lightVector,
  angle,
}: KnobHandleProps) => {
  const { dx: Dx, dy: Dy } = lightVector

  // World light expressed in the handle's own (rotated) coordinate frame.
  const local = useDerivedValue(() => {
    const t = (angle.value * Math.PI) / 180
    const c = Math.cos(t)
    const s = Math.sin(t)
    // R(-t) · (Dx, Dy)
    return { dx: Dx * c + Dy * s, dy: -Dx * s + Dy * c }
  })

  // Outer drop shadow (dark away from light, light toward it).
  const outerDarkDx = useDerivedValue(() => -local.value.dx * SHADOW_TWO_LENGTH)
  const outerDarkDy = useDerivedValue(() => -local.value.dy * SHADOW_TWO_LENGTH)
  const outerLightDx = useDerivedValue(() => local.value.dx * SHADOW_TWO_LENGTH)
  const outerLightDy = useDerivedValue(() => local.value.dy * SHADOW_TWO_LENGTH)

  // Inner shadows that give the bar its raised (convex) pillow.
  const innerHiDx = useDerivedValue(() => -local.value.dx * INNER_SHADOW_LENGTH)
  const innerHiDy = useDerivedValue(() => -local.value.dy * INNER_SHADOW_LENGTH)
  const innerLoDx = useDerivedValue(() => local.value.dx * INNER_SHADOW_LENGTH)
  const innerLoDy = useDerivedValue(() => local.value.dy * INNER_SHADOW_LENGTH)

  return (
    <>
      <Box box={lip} color={colorRoot}>
        <BoxShadow
          dx={outerDarkDx}
          dy={outerDarkDy}
          blur={SHADOW_TWO_BLUR}
          color={colorDark}
        />
        <BoxShadow
          dx={outerLightDx}
          dy={outerLightDy}
          blur={SHADOW_TWO_BLUR}
          color={colorLight}
        />
      </Box>
      <Box box={surface} color={colorRoot}>
        <BoxShadow
          dx={innerHiDx}
          dy={innerHiDy}
          blur={INNER_SHADOW_BLUR}
          color={colorLight}
          inner
        />
        <BoxShadow
          dx={innerLoDx}
          dy={innerLoDy}
          blur={INNER_SHADOW_BLUR}
          color={colorDark}
          inner
        />
      </Box>
    </>
  )
}

export default KnobHandle
