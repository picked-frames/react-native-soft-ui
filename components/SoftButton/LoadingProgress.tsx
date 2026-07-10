import {
  BlurMask,
  Box,
  Color,
  SkRRect,
} from '@shopify/react-native-skia'
import { cancelAnimation, DerivedValue, useDerivedValue, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated'
import { useEffect } from 'react'

// Intentional slow, deliberate pulse — distinct from the shared DURATION tokens.
const PULSE_MS = 800

export interface LoadingProgressProps {
  gap: DerivedValue<SkRRect>
  colorAccent: Color
}

const LoadingProgress = ({
  gap,
  colorAccent,
}: LoadingProgressProps) => {
  const pulseOpacity = useSharedValue(1)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (reducedMotion) {
      pulseOpacity.value = 1
      return
    }
    pulseOpacity.value = withRepeat(
      withSequence(
        withTiming(0.4, { duration: PULSE_MS }),
        withTiming(1, { duration: PULSE_MS })
      ),
      -1,
      false
    )
    return () => {
      cancelAnimation(pulseOpacity)
      pulseOpacity.value = 1
    }
  }, [reducedMotion])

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
