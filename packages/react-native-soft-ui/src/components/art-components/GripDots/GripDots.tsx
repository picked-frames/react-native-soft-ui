import { Circle, Shadow } from '@shopify/react-native-skia'
import {
  type LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

const DEFAULT_RADIUS = 2
const DEFAULT_SPACING = 6
const SHADOW_LEN_RATIO = 1.1
const SHADOW_BLUR_RATIO = 0.45

export interface GripDotsProps {
  cx: number
  cy: number
  colorRoot: string
  colorLight: string
  colorDark: string
  lightFromDirection: LightSource
  radius?: number
  spacing?: number
}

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
