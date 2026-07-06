import { Box, BoxShadow, Color, SkRRect } from '@shopify/react-native-skia'
import { DerivedValue } from 'react-native-reanimated'
import {
  KNOB_DIMPLE_BLUR,
  KNOB_DIMPLE_LENGTH,
} from '../../../theming/constants'
import {
  LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface KnobDimpleProps {
  box: DerivedValue<SkRRect>
  colorRoot: Color
  colorDark: Color
  colorLight: Color
  lightFromDirection: LightSource
}

/**
 * A deeply recessed dimple for the knob indicator. Same concave direction as a
 * pressed `Surface`, but with stronger, stacked inner dark shadows so the indent
 * reads as a pronounced physical recess rather than a subtle press.
 */
const KnobDimple = ({
  box,
  colorRoot,
  colorDark,
  colorLight,
  lightFromDirection,
}: KnobDimpleProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)

  return (
    <Box box={box} color={colorRoot}>
      {/* Deep dark inner shadow (stacked for extra depth) */}
      <BoxShadow
        dx={-dx * KNOB_DIMPLE_LENGTH}
        dy={-dy * KNOB_DIMPLE_LENGTH}
        blur={KNOB_DIMPLE_BLUR}
        color={colorDark}
        inner
      />
      <BoxShadow
        dx={-dx * KNOB_DIMPLE_LENGTH * 0.5}
        dy={-dy * KNOB_DIMPLE_LENGTH * 0.5}
        blur={KNOB_DIMPLE_BLUR * 0.5}
        color={colorDark}
        inner
      />
      {/* Light catch on the far rim */}
      <BoxShadow
        dx={dx * KNOB_DIMPLE_LENGTH * 0.6}
        dy={dy * KNOB_DIMPLE_LENGTH * 0.6}
        blur={KNOB_DIMPLE_BLUR * 0.6}
        color={colorLight}
        inner
      />
    </Box>
  )
}

export default KnobDimple
