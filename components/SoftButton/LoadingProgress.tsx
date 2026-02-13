import {
  BlurMask,
  Box,
  Color,
  SkRRect,
} from '@shopify/react-native-skia'
import { DerivedValue, useDerivedValue, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { useEffect } from 'react'

export interface LoadingProgressProps {
  gap: DerivedValue<SkRRect>
  colorAccent: Color
}

const LoadingProgress = ({
  gap,
  colorAccent,
}: LoadingProgressProps) => {
  const pulseOpacity = useSharedValue(1)

  useEffect(() => {
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: 800 }),
        withTiming(1, { duration: 800 })
      ),
      -1,
      false
    )
    return () => {
      pulseOpacity.value = 1
    }
  }, [])

  const glowOpacity = useDerivedValue(() => pulseOpacity.value * 0.6)
  const solidOpacity = useDerivedValue(() => pulseOpacity.value)

  return (
    <>
      {/* Glow layer */}
      <Box box={gap} color={colorAccent} opacity={glowOpacity}>
        <BlurMask blur={4} style="normal" />
      </Box>
      {/* Solid layer */}
      <Box box={gap} color={colorAccent} opacity={solidOpacity} />
    </>
  )
}

export default LoadingProgress
