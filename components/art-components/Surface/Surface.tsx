import { Box, BoxShadow, Color, SkRRect } from '@shopify/react-native-skia'
import { DerivedValue } from 'react-native-reanimated'
import {
  INNER_SHADOW_BLUR,
  INNER_SHADOW_LENGTH,
  LIGHT_DIRECTION_MULTIPLIERS,
  SHINE_WIDTH,
} from '../../../theming/constants'
import { LightDirection } from '../../../theming/contexts/SoftThemeProvider'

export interface SurfaceProps {
  surface: DerivedValue<SkRRect>
  colorRoot: Color
  colorLight: Color
  colorDark: Color
  lightFromDirection: LightDirection
  pressed: boolean
}

const Surface = ({
  surface,
  colorRoot,
  colorLight,
  colorDark,
  lightFromDirection,
  pressed,
}: SurfaceProps) => {
  const { dx, dy } = LIGHT_DIRECTION_MULTIPLIERS[lightFromDirection]

  return (
    <Box box={surface} color={colorRoot}>
      {/* Inner shadow - creates concave/convex effect */}
      <BoxShadow
        dx={-dx * INNER_SHADOW_LENGTH}
        dy={-dy * INNER_SHADOW_LENGTH}
        blur={INNER_SHADOW_BLUR}
        color={pressed ? colorDark : colorLight}
        inner
      />
      <BoxShadow
        dx={dx * INNER_SHADOW_LENGTH}
        dy={dy * INNER_SHADOW_LENGTH}
        blur={INNER_SHADOW_BLUR}
        color={pressed ? colorLight : colorDark}
        inner
      />

      {/* Inner shine - edge highlights */}
      {pressed ? null : (
        <>
          <BoxShadow
            dx={dx * SHINE_WIDTH}
            dy={dy * SHINE_WIDTH}
            blur={1}
            color={colorDark}
            inner
          />
          <BoxShadow
            dx={-dx * SHINE_WIDTH}
            dy={-dy * SHINE_WIDTH}
            blur={1}
            color={colorLight}
            inner
          />
        </>
      )}
    </Box>
  )
}

export default Surface
