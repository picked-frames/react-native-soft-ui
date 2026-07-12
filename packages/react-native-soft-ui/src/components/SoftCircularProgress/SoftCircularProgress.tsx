import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  Path,
  rect,
  Shadow,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { type ReactNode, useEffect, useMemo } from 'react'
import { View, type ViewProps } from 'react-native'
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
  INNER_SHADOW_BLUR,
  INNER_SHADOW_LENGTH,
} from '../../theming/constants'
import { resolveLightVector } from '../../theming/contexts/SoftThemeProvider'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'

export interface SoftCircularProgressProps extends ViewProps {
  /** 0–1. Ignored when `indeterminate`. */
  value?: number
  /** Loop a rotating arc instead of showing a fixed value. */
  indeterminate?: boolean
  /** Overall diameter in px. */
  size?: number
  /** Ring thickness in px. */
  thickness?: number
  /** Centered content (e.g. a percentage label). */
  children?: ReactNode
  accessibilityLabel?: string
}

/**
 * A circular neumorphic progress ring — a recessed track with an accent arc that
 * sweeps clockwise from the top. Borrows the knob's arc geometry. `indeterminate`
 * spins a fixed arc for unknown-duration work.
 */
const SoftCircularProgress = ({
  value = 0,
  indeterminate = false,
  size = 120,
  thickness = 14,
  children,
  accessibilityLabel,
  ...rest
}: SoftCircularProgressProps) => {
  const { colorAccent, colorDark, colorLight, colorRoot, lightFromDirection } =
    useSoftTheme()
  const { dx, dy } = resolveLightVector(lightFromDirection)
  const reducedMotion = useReducedMotion()

  const center = size / 2
  const ringRadius = Math.max(1, size / 2 - thickness / 2 - 2)
  const clamped = Math.max(0, Math.min(1, value))

  // A full circle, starting at the top (12 o'clock) and running clockwise, so the
  // Path `start`/`end` trim (0–1) maps to a progress sweep from the top.
  const ring = useMemo(
    () =>
      Skia.PathBuilder.Make()
        .addArc(
          rect(
            center - ringRadius,
            center - ringRadius,
            ringRadius * 2,
            ringRadius * 2
          ),
          -90,
          360
        )
        .build(),
    [center, ringRadius]
  )

  // Determinate: eased trim end.
  const end = useSharedValue(clamped)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `end` is a stable Reanimated shared value set inside the effect, not a reactive input.
  useEffect(() => {
    if (!indeterminate)
      end.value = withTiming(clamped, { duration: DURATION.slow })
  }, [clamped, indeterminate])

  // Indeterminate: rotate a fixed quarter arc. Skip the loop under reduced motion
  // (a static arc is rendered instead) and cancel it when we leave indeterminate.
  const spin = useSharedValue(0)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `spin` is a stable Reanimated shared value driven inside the effect, not a reactive input.
  useEffect(() => {
    if (indeterminate && !reducedMotion) {
      spin.value = 0
      spin.value = withRepeat(
        withTiming(1, { duration: DURATION.loop, easing: Easing.linear }),
        -1,
        false
      )
    } else {
      cancelAnimation(spin)
      spin.value = 0
    }
  }, [indeterminate, reducedMotion])
  const spinTransform = useDerivedValue(() => [
    { rotate: spin.value * 2 * Math.PI },
  ])

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: indeterminate }}
      accessibilityValue={
        indeterminate
          ? undefined
          : { min: 0, max: 100, now: Math.round(clamped * 100) }
      }
      style={{ width: size, height: size }}
      {...rest}
    >
      <Canvas style={{ width: size, height: size }}>
        {/* Recessed track — colorRoot band carved with opposing inner shadows */}
        <Circle
          cx={center}
          cy={center}
          r={ringRadius}
          style="stroke"
          strokeWidth={thickness}
          color={colorRoot}
        >
          <Shadow
            dx={-dx * INNER_SHADOW_LENGTH}
            dy={-dy * INNER_SHADOW_LENGTH}
            blur={INNER_SHADOW_BLUR}
            color={colorDark}
            inner
          />
          <Shadow
            dx={dx * INNER_SHADOW_LENGTH}
            dy={dy * INNER_SHADOW_LENGTH}
            blur={INNER_SHADOW_BLUR}
            color={colorLight}
            inner
          />
        </Circle>

        {indeterminate ? (
          <Group transform={spinTransform} origin={vec(center, center)}>
            <Path
              path={ring}
              start={0}
              end={0.25}
              style="stroke"
              strokeWidth={thickness}
              strokeCap="round"
              color={colorAccent}
            >
              <BlurMask blur={3} style="solid" />
            </Path>
          </Group>
        ) : (
          <Path
            path={ring}
            start={0}
            end={end}
            style="stroke"
            strokeWidth={thickness}
            strokeCap="round"
            color={colorAccent}
          >
            <BlurMask blur={3} style="solid" />
          </Path>
        )}
      </Canvas>

      {children && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {children}
        </View>
      )}
    </View>
  )
}

export default SoftCircularProgress
