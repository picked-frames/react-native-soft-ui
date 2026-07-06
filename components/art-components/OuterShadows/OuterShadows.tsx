import { Box, BoxShadow, Color, SkRRect } from '@shopify/react-native-skia'
import { DerivedValue } from 'react-native-reanimated'
import {
  SHADOW_ONE_BLUR,
  SHADOW_ONE_LENGTH,
  SHADOW_THREE_BLUR,
  SHADOW_THREE_LENGTH,
  SHADOW_TWO_BLUR,
  SHADOW_TWO_LENGTH,
} from '../../../theming/constants'
import {
  LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface OuterShadowsProps {
  lip: DerivedValue<SkRRect>
  colorRoot: Color
  colorDark: Color
  colorLight: Color
  lightFromDirection: LightSource
}

const OuterShadows = ({
  lip,
  colorRoot,
  colorDark,
  colorLight,
  lightFromDirection,
}: OuterShadowsProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)

  return (
    <Box box={lip} color={colorRoot}>
      <BoxShadow
        dx={-dx * SHADOW_ONE_LENGTH}
        dy={-dy * SHADOW_ONE_LENGTH}
        blur={SHADOW_ONE_BLUR}
        color={colorDark}
      />
      <BoxShadow
        dx={-dx * SHADOW_TWO_LENGTH}
        dy={-dy * SHADOW_TWO_LENGTH}
        blur={SHADOW_TWO_BLUR}
        color={colorDark}
      />
      <BoxShadow
        dx={-dx * SHADOW_THREE_LENGTH}
        dy={-dy * SHADOW_THREE_LENGTH}
        blur={SHADOW_THREE_BLUR}
        color={colorDark}
      />

      <BoxShadow
        dx={dx * SHADOW_ONE_LENGTH}
        dy={dy * SHADOW_ONE_LENGTH}
        blur={SHADOW_ONE_BLUR}
        color={colorLight}
      />
      <BoxShadow
        dx={dx * SHADOW_TWO_LENGTH}
        dy={dy * SHADOW_TWO_LENGTH}
        blur={SHADOW_TWO_BLUR}
        color={colorLight}
      />
      <BoxShadow
        dx={dx * SHADOW_THREE_LENGTH}
        dy={dy * SHADOW_THREE_LENGTH}
        blur={SHADOW_THREE_BLUR}
        color={colorLight}
      />
    </Box>
  )
}

export default OuterShadows
