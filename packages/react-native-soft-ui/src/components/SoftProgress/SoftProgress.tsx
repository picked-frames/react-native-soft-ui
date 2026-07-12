import { Box, BoxShadow, Canvas, rect, rrect } from '@shopify/react-native-skia'
import { useEffect, useState } from 'react'
import {
  type DimensionValue,
  type LayoutChangeEvent,
  View,
  type ViewProps,
} from 'react-native'
import {
  cancelAnimation,
  Easing,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import {
  DURATION,
  GAP_WIDTH,
  LIP_WIDTH,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Surface from '../art-components/Surface/Surface'

export interface SoftProgressProps extends ViewProps {
  /** 0–1. Ignored when `indeterminate`. */
  value?: number
  /** Loop an animated sweep instead of showing a fixed value. */
  indeterminate?: boolean
  /** 'horizontal' fills left→right; 'vertical' fills bottom→up. */
  orientation?: 'horizontal' | 'vertical'
  /** Cross-axis size of the bar. */
  thickness?: number
  /** Main-axis length. Defaults to filling the parent along the bar's run. */
  length?: DimensionValue
  borderRadius?: number
  accessibilityLabel?: string
}

/**
 * A neumorphic progress bar: an inset (recessed) track with an accent fill.
 * `indeterminate` runs a looping sweep for unknown-duration work. Horizontal
 * fills from the left; vertical fills from the bottom.
 */
const SoftProgress = ({
  value = 0,
  indeterminate = false,
  orientation = 'horizontal',
  thickness = 22,
  length = '100%',
  borderRadius,
  accessibilityLabel,
  ...rest
}: SoftProgressProps) => {
  const { colorRoot, colorLight, colorDark, colorAccent, lightFromDirection } =
    useSoftTheme()
  const reducedMotion = useReducedMotion()

  const isHorizontal = orientation === 'horizontal'
  const [size, setSize] = useState({ width: 0, height: 0 })
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setSize({ width, height })
  }

  const radius = borderRadius ?? thickness / 2
  const { surface } = useSoftLayers(size, radius, 'small')
  const innerRadius = Math.max(0, radius - LIP_WIDTH - GAP_WIDTH)

  // Inset the fill by the same amount useSoftLayers insets the track surface,
  // clamped so a thin bar doesn't collapse the fill to zero.
  const cross = isHorizontal ? size.height : size.width
  const trackInset =
    Math.min(
      SMALL_SHADOW_OFFSET,
      Math.max(0, cross / 2 - LIP_WIDTH - GAP_WIDTH - 1)
    ) +
    LIP_WIDTH +
    GAP_WIDTH

  const clamped = Math.max(0, Math.min(1, value))

  const progress = useSharedValue(clamped)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `progress` is a stable Reanimated shared value set inside the effect, not a reactive input.
  useEffect(() => {
    if (!indeterminate)
      progress.value = withTiming(clamped, { duration: DURATION.slow })
  }, [clamped, indeterminate])

  const sweep = useSharedValue(0)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `sweep` is a stable Reanimated shared value driven inside the effect, not a reactive input.
  useEffect(() => {
    if (indeterminate && !reducedMotion) {
      sweep.value = 0
      sweep.value = withRepeat(
        withTiming(1, {
          duration: DURATION.loop,
          easing: Easing.inOut(Easing.cubic),
        }),
        -1,
        false
      )
    } else {
      cancelAnimation(sweep)
      sweep.value = 0
    }
  }, [indeterminate, reducedMotion])

  const fill = useDerivedValue(() => {
    const innerW = Math.max(0, size.width - trackInset * 2)
    const innerH = Math.max(0, size.height - trackInset * 2)

    if (isHorizontal) {
      if (indeterminate) {
        const segW = innerW * 0.35
        const start = trackInset - segW + sweep.value * (innerW + segW)
        const left = Math.max(trackInset, start)
        const right = Math.min(trackInset + innerW, start + segW)
        const w = Math.max(0, right - left)
        return rrect(
          rect(left, trackInset, w, innerH),
          innerRadius,
          innerRadius
        )
      }
      const w = innerW * progress.value
      return rrect(
        rect(trackInset, trackInset, w, innerH),
        innerRadius,
        innerRadius
      )
    }

    // Vertical — anchored at the bottom; indeterminate sweeps bottom→up.
    if (indeterminate) {
      const segH = innerH * 0.35
      const start = trackInset - segH + (1 - sweep.value) * (innerH + segH)
      const top = Math.max(trackInset, start)
      const bottom = Math.min(trackInset + innerH, start + segH)
      const h = Math.max(0, bottom - top)
      return rrect(rect(trackInset, top, innerW, h), innerRadius, innerRadius)
    }
    const h = innerH * progress.value
    const top = trackInset + (innerH - h)
    return rrect(rect(trackInset, top, innerW, h), innerRadius, innerRadius)
  })

  return (
    <View
      onLayout={onLayout}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: indeterminate }}
      accessibilityValue={
        indeterminate
          ? undefined
          : { min: 0, max: 100, now: Math.round(clamped * 100) }
      }
      style={{
        width: isHorizontal ? length : thickness,
        height: isHorizontal ? thickness : length,
      }}
      {...rest}
    >
      <Canvas
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        <Surface
          surface={surface}
          pressed
          colorRoot={colorRoot}
          colorLight={colorLight}
          colorDark={colorDark}
          lightFromDirection={lightFromDirection}
        />
        <Box box={fill} color={colorAccent}>
          <BoxShadow
            dx={0}
            dy={-1}
            blur={2}
            color={withOpacity(colorLight, 0.5)}
            inner
          />
        </Box>
      </Canvas>
    </View>
  )
}

export default SoftProgress
