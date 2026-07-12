import { LinearGradient } from 'expo-linear-gradient'
import { type ReactNode, useMemo } from 'react'
import { type ColorValue, View } from 'react-native'
import { resolveLightVector } from '../../theming/contexts/SoftThemeProvider'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'

interface SoftBackgroundProps {
  /** Content rendered on top of the gradient. */
  children: ReactNode
}

/**
 * Full-bleed gradient backdrop for a neumorphic screen, angled to match the
 * theme's light direction. Wrap a screen's root with it so surfaces (cards,
 * buttons) read as carved out of the same lit surface.
 *
 * @example
 * ```tsx
 * import { SoftBackground, SoftText } from 'react-native-soft-ui'
 *
 * const Screen = () => (
 *   <SoftBackground>
 *     <SoftText>Hello</SoftText>
 *   </SoftBackground>
 * )
 * ```
 */
const SoftBackground = ({ children }: SoftBackgroundProps) => {
  const { colorSlightLight, colorSlightDark, lightFromDirection } =
    useSoftTheme()

  const { start, end } = useMemo(() => {
    const { dx, dy } = resolveLightVector(lightFromDirection)
    return {
      start: { x: 0.5 + 0.5 * dx, y: 0.5 + 0.5 * dy },
      end: { x: 0.5 - 0.5 * dx, y: 0.5 - 0.5 * dy },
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
