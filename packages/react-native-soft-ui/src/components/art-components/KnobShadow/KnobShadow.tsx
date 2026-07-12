import {
  Box,
  BoxShadow,
  type Color,
  type SkRRect,
} from '@shopify/react-native-skia'
import {
  KNOB_SHADOW_BLUR,
  KNOB_SHADOW_LENGTH,
} from '../../../theming/constants'
import {
  type LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface KnobShadowProps {
  box: SkRRect
  colorRoot: Color
  colorDark: Color
  lightFromDirection: LightSource
}

const KnobShadow = ({
  box,
  colorRoot,
  colorDark,
  lightFromDirection,
}: KnobShadowProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)

  return (
    <Box box={box} color={colorRoot}>
      <BoxShadow
        dx={-dx * KNOB_SHADOW_LENGTH}
        dy={-dy * KNOB_SHADOW_LENGTH}
        blur={KNOB_SHADOW_BLUR}
        color={colorDark}
      />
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
