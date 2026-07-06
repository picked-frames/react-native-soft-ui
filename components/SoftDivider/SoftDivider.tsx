import { Canvas, useCanvasSize } from '@shopify/react-native-skia'
import { DimensionValue, View } from 'react-native'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftDividerProps {
  /** 'horizontal' (a wide, thin bar) or 'vertical' (a tall, thin bar). */
  orientation?: 'horizontal' | 'vertical'
  /** Cross-axis size of the bar (height when horizontal, width when vertical). */
  thickness?: number
  /** Main-axis length. Defaults to filling the parent along the divider's run. */
  length?: DimensionValue
  /** Carve the divider into the surface (a groove) instead of raising it (a ridge). */
  inset?: boolean
  /** Corner radius of the bar. Defaults to a full pill. */
  borderRadius?: number
}

/**
 * A purely decorative neumorphic separator. Same three-layer language as SoftCard
 * but with the tighter "small" shadows, and oriented horizontally or vertically.
 * Not interactive.
 */
const SoftDivider = ({
  orientation = 'horizontal',
  thickness = 14,
  length = '100%',
  inset = false,
  borderRadius,
}: SoftDividerProps) => {
  const { lightFromDirection, colorRoot, colorLight, colorDark } = useSoftTheme()
  const { ref, size } = useCanvasSize()

  // The small-shadow layers inset SMALL_SHADOW_OFFSET (5) per side, so anything
  // below ~12px leaves no visible surface. Clamp so the divider never vanishes.
  const t = Math.max(12, thickness)
  const radius = borderRadius ?? t / 2
  // The divider is thin, so the deeply-inset `surface` layer collapses to nothing.
  // Draw both the raised ridge and the inset groove on the outer `lip` layer.
  const { lip } = useSoftLayers(size, radius, 'small')

  const isHorizontal = orientation === 'horizontal'
  const width: DimensionValue = isHorizontal ? length : t
  const height: DimensionValue = isHorizontal ? t : length

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height }}
    >
      <Canvas
        ref={ref}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        {inset ? (
          <Surface
            surface={lip}
            pressed
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
          />
        ) : (
          <SmallOuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
        )}
      </Canvas>
    </View>
  )
}

export default SoftDivider
