import {
  Circle,
  type Color,
  LinearGradient,
  vec,
} from '@shopify/react-native-skia'
import {
  type LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface KnobFaceProps {
  cx: number
  cy: number
  radius: number
  colorSurface: Color
  colorRoot: Color
  colorLight: Color
  colorDark: Color
  lightFromDirection: LightSource
}

const KnobFace = ({
  cx,
  cy,
  radius,
  colorSurface,
  colorRoot,
  colorLight,
  colorDark,
  lightFromDirection,
}: KnobFaceProps) => {
  const { dx, dy } = resolveLightVector(lightFromDirection)

  const bevelWidth = Math.max(2, radius * 0.1026)
  const bevelRadius = Math.max(1, radius - bevelWidth / 2)

  return (
    <>
      <Circle cx={cx} cy={cy} r={radius} color={colorSurface} />
      {/* Beveled rim */}
      <Circle
        cx={cx}
        cy={cy}
        r={bevelRadius}
        style="stroke"
        strokeWidth={bevelWidth}
      >
        <LinearGradient
          start={vec(cx + dx * radius, cy + dy * radius)}
          end={vec(cx - dx * radius, cy - dy * radius)}
          colors={[colorLight, colorRoot, colorDark]}
          positions={[0, 0.5, 1]}
        />
      </Circle>
    </>
  )
}

export default KnobFace
