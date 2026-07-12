import {
  BlurMask,
  Box,
  type Color,
  type SkRRect,
} from '@shopify/react-native-skia'
import { useEffect } from 'react'
import {
  cancelAnimation,
  type DerivedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

// Intentional slow, deliberate pulse — distinct from the shared DURATION tokens.
const PULSE_MS = 800

export interface LoadingProgressProps {
  gap: DerivedValue<SkRRect>
  colorAccent: Color
}

const LoadingProgress = ({ gap, colorAccent }: LoadingProgressProps) => {
  const pulseOpacity = useSharedValue(1)
  const reducedMotion = useReducedMotion()

  // biome-ignore lint/correctness/useExhaustiveDependencies: `pulseOpacity` is a stable Reanimated shared value driven inside the effect, not a reactive input.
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
      <Box box={gap} color={colorAccent} opacity={glowOpacity}>
        <BlurMask blur={4} style="normal" />
      </Box>
      <Box box={gap} color={colorAccent} opacity={solidOpacity} />
    </>
  )
}

export default LoadingProgress
