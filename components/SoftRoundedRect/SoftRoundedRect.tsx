import { Canvas, useCanvasSize } from '@shopify/react-native-skia'
import { View, ViewStyle } from 'react-native'
import { CORNER_RADIUS, LIP_WIDTH, SHADOW_OFFSET } from '../../constants'
import { useSoftTheme } from '../../contexts/SoftThemeProvider'
import { useSoftLayers } from '../../hooks/useSoftLayers'
import OuterShadows from '../OuterShadows/OuterShadows'
import Surface from '../Surface/Surface'

export interface SoftRoundedRectProps {
  width?: ViewStyle['width']
  height?: ViewStyle['height']
  borderRadius?: number
  inset?: boolean
  children?: React.ReactNode
}

const SoftRoundedRect = ({
  width,
  height,
  borderRadius,
  inset,
  children,
}: SoftRoundedRectProps) => {
  const { lightFromDirection, colorRoot, colorLight, colorDark } =
    useSoftTheme()
  const { ref, size } = useCanvasSize()
  const { lip, surface } = useSoftLayers(size, borderRadius)

  const effectiveRadius = borderRadius ?? CORNER_RADIUS

  return (
    <View
      style={{
        height: height ?? '100%',
        width: width ?? '100%',
      }}
    >
      <Canvas
        ref={ref}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        {inset ? (
          <Surface
            surface={surface}
            pressed={true}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
          />
        ) : (
          <OuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
        )}
      </Canvas>
      <View
        style={{
          margin: SHADOW_OFFSET + LIP_WIDTH,
          flex: 1,
          borderRadius: effectiveRadius - LIP_WIDTH,
          overflow: 'hidden',
        }}
      >
        {children}
      </View>
    </View>
  )
}

export default SoftRoundedRect
