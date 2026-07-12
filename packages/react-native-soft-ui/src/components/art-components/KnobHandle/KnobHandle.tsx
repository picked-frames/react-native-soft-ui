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
  lightVector: LightVector
  angle: SharedValue<number>
}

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

  // Adapt ight direction based on current rotation
  const local = useDerivedValue(() => {
    const t = (angle.value * Math.PI) / 180
    const c = Math.cos(t)
    const s = Math.sin(t)
    // R(-t) · (Dx, Dy)
    return { dx: Dx * c + Dy * s, dy: -Dx * s + Dy * c }
  })

  const outerDarkDx = useDerivedValue(() => -local.value.dx * SHADOW_TWO_LENGTH)
  const outerDarkDy = useDerivedValue(() => -local.value.dy * SHADOW_TWO_LENGTH)
  const outerLightDx = useDerivedValue(() => local.value.dx * SHADOW_TWO_LENGTH)
  const outerLightDy = useDerivedValue(() => local.value.dy * SHADOW_TWO_LENGTH)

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
