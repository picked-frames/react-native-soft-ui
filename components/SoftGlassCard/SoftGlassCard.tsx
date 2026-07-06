import { Canvas, Fill, RoundedRect, Shader, Skia } from '@shopify/react-native-skia'
import { BlurView } from 'expo-blur'
import { PropsWithChildren, useState } from 'react'
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from 'react-native'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import { glsl } from '../../utils/shader'

export interface SoftGlassCardProps extends PropsWithChildren {
  style?: ViewStyle
  borderRadius?: number
  intensity?: number
}

// Liquid glass shader — procedural glass highlights/fresnel/refraction overlay.
// Exported so other glass surfaces (e.g. the SoftSelect dropdown) can reuse it.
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
  float ior = 1.5;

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
  borderRadius = 24,
  intensity = 40,
}: SoftGlassCardProps) => {
  const { colorLight } = useSoftTheme()
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout
    setDimensions({ width, height })
  }

  const { width, height } = dimensions

  // Parse lightColor hex to normalized RGB for the shader
  const lightRGB = (() => {
    const hex = colorLight.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16) / 255
    const g = parseInt(hex.substring(2, 4), 16) / 255
    const b = parseInt(hex.substring(4, 6), 16) / 255
    return [r, g, b]
  })()

  return (
    <View
      style={[styles.container, { borderRadius }, style]}
      onLayout={onLayout}
    >
      {/* Native blur — captures real content behind the card */}
      <BlurView
        intensity={intensity}
        tint="default"
        style={[StyleSheet.absoluteFill, { borderRadius, overflow: 'hidden' }]}
      />

      {/* Shader overlay — liquid glass highlights & fresnel */}
      {width > 0 && height > 0 && (
        <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
          <Fill>
            <Shader
              source={liquidGlassSource}
              uniforms={{
                resolution: [width, height],
                borderRadius,
                lightColor: lightRGB,
              }}
            />
          </Fill>

          {/* Border highlight */}
          <RoundedRect
            x={0.5}
            y={0.5}
            width={width - 1}
            height={height - 1}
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
