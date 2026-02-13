import { LinearGradient } from 'expo-linear-gradient'
import { ReactNode, useMemo } from 'react'
import { ColorValue, View } from 'react-native'
import { LightDirection } from '../../theming/contexts/SoftThemeProvider'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'

interface SoftBackgroundProps {
  children: ReactNode
}

const SoftBackground = ({ children }: SoftBackgroundProps) => {
  const { colorSlightLight, colorSlightDark, lightFromDirection } =
    useSoftTheme()

  const { start, end } = useMemo(() => {
    switch (lightFromDirection) {
      case LightDirection.TOP_LEFT:
        return { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } }
      case LightDirection.TOP_RIGHT:
        return { start: { x: 1, y: 0 }, end: { x: 0, y: 1 } }
      case LightDirection.BOTTOM_LEFT:
        return { start: { x: 0, y: 1 }, end: { x: 1, y: 0 } }
      case LightDirection.BOTTOM_RIGHT:
        return { start: { x: 1, y: 1 }, end: { x: 0, y: 0 } }
    }
  }, [lightFromDirection])

  const colors = useMemo(() => {
    return [colorSlightLight, colorSlightDark] as [ColorValue, ColorValue]
  }, [colorSlightLight, colorSlightDark])

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={colors}
        start={start}
        end={end}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      />
      {children}
    </View>
  )
}

export default SoftBackground
