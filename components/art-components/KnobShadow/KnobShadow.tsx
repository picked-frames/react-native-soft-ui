import { Box, BoxShadow, Color, SkRRect } from '@shopify/react-native-skia'
import {
  KNOB_SHADOW_BLUR,
  KNOB_SHADOW_LENGTH,
} from '../../../theming/constants'
import {
  LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface KnobShadowProps {
  box: SkRRect
  colorRoot: Color
  colorDark: Color
  lightFromDirection: LightSource
}

/**
 * Drop shadow for a raised knob body. Unlike the button's neumorphic
 * `OuterShadows` (which casts both a dark and a light-side shadow so the element
 * looks pushed *out of* the surface), a knob is a physical object sitting proud
 * of the surface: it casts a single, larger, softer DARK shadow with no light
 * halo, giving it real z-axis height. Rendered in the background canvas so the
 * shadow isn't clipped by the face.
 */
const KnobShadow = ({
  box,
  colorRoot,
  colorDark,
  lightFromDirection,
}: KnobShadowProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)

  return (
    <Box box={box} color={colorRoot}>
      {/* Soft ambient cast shadow */}
      <BoxShadow
        dx={-dx * KNOB_SHADOW_LENGTH}
        dy={-dy * KNOB_SHADOW_LENGTH}
        blur={KNOB_SHADOW_BLUR}
        color={colorDark}
      />
      {/* Tighter contact shadow near the base */}
      <BoxShadow
        dx={-dx * KNOB_SHADOW_LENGTH * 0.5}
        dy={-dy * KNOB_SHADOW_LENGTH * 0.5}
        blur={KNOB_SHADOW_BLUR * 0.5}
        color={colorDark}
      />
    </Box>
  )
}

export default KnobShadow
