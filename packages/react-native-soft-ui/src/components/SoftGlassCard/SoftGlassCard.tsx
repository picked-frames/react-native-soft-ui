import {
  Canvas,
  Fill,
  RoundedRect,
  Shader,
  Skia,
} from '@shopify/react-native-skia'
import { BlurView } from 'expo-blur'
import {
  type PropsWithChildren,
  type RefObject,
  useMemo,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { hexToRgb, withOpacity } from '../../theming/util/colors'
import { glsl } from '../../utils/shader'

export interface SoftGlassCardProps extends PropsWithChildren, ViewProps {
  style?: ViewStyle
  width?: ViewStyle['width']
  height?: ViewStyle['height']
  fullWidth?: boolean
  borderRadius?: number
  intensity?: number
  /**
   * A ref to a `BlurTargetView` (exported from this library) that wraps the
   * content this card should blur — i.e. the backdrop behind it. Required
   * because expo-blur can't blur an arbitrary backdrop on Android without an
   * explicit target. The BlurTargetView must NOT be an ancestor of this card
   * (that recurses and crashes on Android) — wrap the backdrop separately.
   */
  blurTarget: RefObject<View | null>
}

// Liquid glass shader — procedural glass highlights/fresnel/refraction overlay.
// Exported so other glass surfaces (e.g. the SoftSelect dropdown) can reuse it.
// biome-ignore lint/style/noNonNullAssertion: Make() only returns null on a compile error, and this shader source is a static, known-valid string.
export const liquidGlassSource = Skia.RuntimeEffect.Make(glsl`
uniform vec2 resolution;
uniform float borderRadius;
uniform vec3 lightColor;

// Box SDF for rounded rectangle
float sdRoundedBox(in vec2 p, in vec2 b, in vec4 r) {
  r.xy = (p.x > 0.0) ? r.xy : r.zw;
  r.x  = (p.y > 0.0) ? r.x  : r.y;
  vec2 q = abs(p) - b + r.x;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
}

// Gradient for normal calculation
vec2 calculateGradient(vec2 p) {
  const float eps = 1.0;
  vec2 c = resolution * 0.5;
  float dx = sdRoundedBox(p + vec2(eps, 0) - c, c, vec4(borderRadius))
           - sdRoundedBox(p - vec2(eps, 0) - c, c, vec4(borderRadius));
  float dy = sdRoundedBox(p + vec2(0, eps) - c, c, vec4(borderRadius))
           - sdRoundedBox(p - vec2(0, eps) - c, c, vec4(borderRadius));
  return vec2(dx, dy) / (2.0 * eps);
}

vec3 getNormal(float sd, vec2 grad, float thickness) {
  float n_cos = clamp((thickness + sd) / thickness, 0.0, 1.0);
  float n_sin = sqrt(max(0.0, 1.0 - n_cos * n_cos));
  return normalize(vec3(grad * n_cos, n_sin));
}

float height(float sd, float thickness) {
  if (sd >= 0.0) return 0.0;
  if (sd < -thickness) return thickness;
  float x = thickness + sd;
  return sqrt(thickness * thickness - x * x);
}

half4 main(vec2 fragCoord) {
  vec2 center = resolution * 0.5;
  vec2 p = fragCoord - center;

  float d = sdRoundedBox(p, center, vec4(borderRadius));

  // Outside the rounded rect — fully transparent
  if (d > 0.5) {
    return vec4(0.0);
  }

  // Soft anti-aliased edge
  float edgeAlpha = 1.0 - smoothstep(-0.5, 0.5, d);

  // Glass parameters
  float thickness = 5.0;

  vec2  grad   = calculateGradient(fragCoord);
  vec3  normal = getNormal(d, grad, thickness);
  vec3  incident = vec3(0.0, 0.0, -1.0);

  // Fresnel — stronger reflection at edges
  float fresnel = pow(1.0 - abs(dot(incident, normal)), 4.0);

  // Specular highlight — top-left light source
  vec3  lightDir = normalize(vec3(-0.4, -0.6, 1.0));
  vec3  halfVec  = normalize(lightDir - incident);
  float specular = pow(max(dot(normal, halfVec), 0.0), 64.0);

  // Edge glow — brighter near the rounded-rect border
  float edgeDist = 1.0 - smoothstep(0.0, 6.0, abs(d));

  // Combine: base tint + fresnel rim + specular highlight + edge glow
  vec3 baseTint = lightColor * 0.04;                     // subtle fill tint
  vec3 rim      = lightColor * fresnel * 0.25;           // fresnel rim light
  vec3 spec     = vec3(1.0) * specular * 0.4;            // specular dot
  vec3 edge     = lightColor * edgeDist * 0.12;          // inner edge glow

  vec3 color = baseTint + rim + spec + edge;
  float alpha = (0.04 + fresnel * 0.2 + specular * 0.35 + edgeDist * 0.1) * edgeAlpha;

  return vec4(color * edgeAlpha, alpha);
}
`)!

const SoftGlassCard = ({
  children,
  style,
  width,
  height,
  fullWidth,
  borderRadius = 24,
  intensity = 40,
  blurTarget,
  ...rest
}: SoftGlassCardProps) => {
  const { colorLight, isDark } = useSoftTheme()
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setDimensions({ width, height })
  }

  const { width: measuredWidth, height: measuredHeight } = dimensions

  const lightRGB = useMemo(() => hexToRgb(colorLight), [colorLight])

  return (
    <View
      style={[
        styles.container,
        { borderRadius, width: fullWidth ? '100%' : width, height },
        style,
      ]}
      onLayout={onLayout}
      {...rest}
    >
      {/* Native blur of the backdrop. On Android a real blur needs an explicit
          target view (from a SoftBackground ancestor or the blurTarget prop);
          without one it falls back to a translucent tint. iOS blurs implicitly. */}
      <BlurView
        tint={isDark ? 'dark' : 'light'}
        blurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        blurReductionFactor={Platform.OS === 'android' ? 3 : undefined}
        blurTarget={Platform.OS === 'android' ? blurTarget : undefined}
        style={[StyleSheet.absoluteFill, { borderRadius, overflow: 'hidden' }]}
      />
      {measuredWidth > 0 && measuredHeight > 0 && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Fill>
            <Shader
              source={liquidGlassSource}
              uniforms={{
                resolution: [measuredWidth, measuredHeight],
                borderRadius,
                lightColor: lightRGB,
              }}
            />
          </Fill>

          <RoundedRect
            x={0.5}
            y={0.5}
            width={measuredWidth - 1}
            height={measuredHeight - 1}
            r={borderRadius}
            color={withOpacity(colorLight, 0.25)}
            style="stroke"
            strokeWidth={1}
          />
        </Canvas>
      )}
      <View style={styles.content}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    position: 'relative',
  },
  content: {
    flex: 1,
    padding: 20,
  },
})

export default SoftGlassCard
