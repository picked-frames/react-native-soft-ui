import { Box, BoxShadow, Color, SkRRect } from '@shopify/react-native-skia'
import { DerivedValue } from 'react-native-reanimated'
import {
  LIGHT_DIRECTION_MULTIPLIERS,
  SHADOW_ONE_BLUR,
  SHADOW_ONE_LENGTH,
  SHADOW_TWO_BLUR,
  SHADOW_TWO_LENGTH,
} from '../../../theming/constants'
import { LightDirection } from '../../../theming/contexts/SoftThemeProvider'

export interface SmallOuterShadowsProps {
  lip: DerivedValue<SkRRect>
  colorRoot: Color
  colorDark: Color
  colorLight: Color
  lightFromDirection: LightDirection
}

const SmallOuterShadows = ({
  lip,
  colorRoot,
  colorDark,
  colorLight,
  lightFromDirection,
}: SmallOuterShadowsProps) => {
  const { dx, dy } = LIGHT_DIRECTION_MULTIPLIERS[lightFromDirection]

  // Reduced shadow distances and blur for small elements
  const shadowScale = 0.5

  return (
    <Box box={lip} color={colorRoot}>
      {/* Primary dark shadow */}
      <BoxShadow
        dx={-dx * SHADOW_ONE_LENGTH * shadowScale}
        dy={-dy * SHADOW_ONE_LENGTH * shadowScale}
        blur={SHADOW_ONE_BLUR * shadowScale}
        color={colorDark}
      />
      {/* Secondary dark shadow */}
      <BoxShadow
        dx={-dx * SHADOW_TWO_LENGTH * shadowScale}
        dy={-dy * SHADOW_TWO_LENGTH * shadowScale}
        blur={SHADOW_TWO_BLUR * shadowScale}
        color={colorDark}
      />

      {/* Primary light shadow */}
      <BoxShadow
        dx={dx * SHADOW_ONE_LENGTH * shadowScale}
        dy={dy * SHADOW_ONE_LENGTH * shadowScale}
        blur={SHADOW_ONE_BLUR * shadowScale}
        color={colorLight}
      />
      {/* Secondary light shadow */}
      <BoxShadow
        dx={dx * SHADOW_TWO_LENGTH * shadowScale}
        dy={dy * SHADOW_TWO_LENGTH * shadowScale}
        blur={SHADOW_TWO_BLUR * shadowScale}
        color={colorLight}
      />
    </Box>
  )
}

export default SmallOuterShadows
