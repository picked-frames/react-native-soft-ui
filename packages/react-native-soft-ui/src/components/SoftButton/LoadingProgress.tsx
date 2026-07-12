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

const PULSE_MS = 800

export interface LoadingProgressProps {
  /** The button's gap rounded-rect geometry (from `useSoftLayers`) to draw the pulse into. */
  gap: DerivedValue<SkRRect>
  /** Accent color used for both the glow and solid pulse layers. */
  colorAccent: Color
}

/**
 * Skia overlay that pulses a `SoftButton`'s gap outline to indicate a busy
 * state. Rendered internally by `SoftButton` when `pulse` is set — use
 * directly only if you're composing a custom button-like Skia canvas.
 * Respects reduced-motion (skips the pulse and stays fully opaque).
 *
 * @example
 * ```tsx
 * import { Canvas } from '@shopify/react-native-skia'
 * import { LoadingProgress } from 'react-native-soft-ui'
 *
 * const Busy = () => (
 *   <Canvas style={{ width: 120, height: 48 }}>
 *     <LoadingProgress gap={gap} colorAccent={colorAccent} />
 *   </Canvas>
 * )
 * ```
 */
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
