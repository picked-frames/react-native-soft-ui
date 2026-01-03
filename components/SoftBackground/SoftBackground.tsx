import {
  Canvas,
  LinearGradient,
  Rect,
  useCanvasSize,
  vec,
} from '@shopify/react-native-skia'
import { ReactNode, useMemo } from 'react'
import { View } from 'react-native'
import { useDerivedValue } from 'react-native-reanimated'
import { LightDirection, useSoftTheme } from '../../contexts/SoftThemeProvider'

interface SoftBackgroundProps {
  children: ReactNode
}

const SoftBackground = ({ children }: SoftBackgroundProps) => {
  const { colorSlightLight, colorSlightDark, lightFromDirection } =
    useSoftTheme()
  const { ref, size } = useCanvasSize()

  const start = useDerivedValue(() => {
    switch (lightFromDirection) {
      case LightDirection.TOP_LEFT:
        return vec(0, 0)
      case LightDirection.TOP_RIGHT:
        return vec(size.width, 0)
      case LightDirection.BOTTOM_LEFT:
        return vec(0, size.height)
      case LightDirection.BOTTOM_RIGHT:
        return vec(size.width, size.height)
    }
  }, [lightFromDirection, size])

  const end = useDerivedValue(() => {
    switch (lightFromDirection) {
      case LightDirection.TOP_LEFT:
        return vec(size.width, size.height)
      case LightDirection.TOP_RIGHT:
        return vec(0, size.height)
      case LightDirection.BOTTOM_LEFT:
        return vec(size.width, 0)
      case LightDirection.BOTTOM_RIGHT:
        return vec(0, 0)
    }
  }, [lightFromDirection, size])

  const colors = useMemo(() => {
    return [colorSlightLight, colorSlightDark]
  }, [colorSlightLight, colorSlightDark])

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Canvas ref={ref} style={{ flex: 1 }}>
          <Rect x={0} y={0} width={size.width} height={size.height}>
            <LinearGradient start={start} end={end} colors={colors} />
          </Rect>
        </Canvas>
      </View>
      {children}
    </View>
  )
}

export default SoftBackground
