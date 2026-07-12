import { Canvas } from '@shopify/react-native-skia'
import { type DimensionValue, View, type ViewProps } from 'react-native'
import { SMALL_SHADOW_OFFSET } from '../../theming/constants'
import { useMeasuredSize } from '../../theming/hooks/useMeasuredSize'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftDividerProps extends ViewProps {
  orientation?: 'horizontal' | 'vertical'
  thickness?: number
  length?: DimensionValue
  inset?: boolean
  borderRadius?: number
}

const SoftDivider = ({
  orientation = 'horizontal',
  thickness = 14,
  length = '100%',
  inset = false,
  borderRadius,
  ...rest
}: SoftDividerProps) => {
  const { lightFromDirection, colorRoot, colorLight, colorDark } =
    useSoftTheme()
  const { size, onLayout } = useMeasuredSize()

  const MIN_THICKNESS = SMALL_SHADOW_OFFSET * 2 + 2
  const t = Math.max(MIN_THICKNESS, thickness)
  const radius = borderRadius ?? t / 2
  const { lip } = useSoftLayers(size, radius, 'small')

  const isHorizontal = orientation === 'horizontal'
  const width: DimensionValue = isHorizontal ? length : t
  const height: DimensionValue = isHorizontal ? t : length

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={onLayout}
      style={{ width, height }}
      {...rest}
    >
      <Canvas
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
