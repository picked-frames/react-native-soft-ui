import { Circle, Color, LinearGradient, vec } from '@shopify/react-native-skia'
import {
  LightSource,
  resolveLightVector,
} from '../../../theming/contexts/SoftThemeProvider'

export interface KnobFaceProps {
  cx: number
  cy: number
  radius: number
  /** Fill of the flat top face. Sits a touch above the base (e.g. colorSlightLight). */
  colorSurface: Color
  colorRoot: Color
  /** Brightest bevel stop — should read lighter than colorSurface so the lit edge pops. */
  colorLight: Color
  colorDark: Color
  lightFromDirection: LightSource
}

/**
 * The flat knob face. The top is a solid disc (no dome) filled with `colorSurface`,
 * kept slightly above the base so the knob reads as raised. All the dimensionality
 * comes from a thick beveled rim: `colorLight` on the lit edge → `colorRoot` at the
 * sides → `colorDark` on the far edge, so the chamfer lightens toward the light
 * source and darkens on the opposite side like a real machined knob.
 */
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

  return (
    <>
      {/* Flat top face — solid, no dome */}
      <Circle cx={cx} cy={cy} r={radius} color={colorSurface} />
      {/* Beveled rim: lightens toward the light source, darkens on the far side */}
      <Circle cx={cx} cy={cy} r={radius - 4} style="stroke" strokeWidth={8}>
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
