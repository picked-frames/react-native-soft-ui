import {
  Canvas,
  Circle,
  Group,
  Line,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia'
import { memo, type ReactNode, useCallback, useEffect } from 'react'
import { type AccessibilityActionEvent, StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import {
  runOnJS,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import {
  DISABLED_OPACITY,
  DURATION,
  LIP_WIDTH,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { resolveLightVector } from '../../theming/contexts/SoftThemeProvider'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import KnobDimple from '../art-components/KnobDimple/KnobDimple'
import KnobFace from '../art-components/KnobFace/KnobFace'
import KnobHandle from '../art-components/KnobHandle/KnobHandle'
import KnobShadow from '../art-components/KnobShadow/KnobShadow'
import SoftText from '../SoftText/SoftText'

export interface SoftKnobProps {
  /** Controlled current tick index, rounded and clamped to `0..ticks - 1`. */
  value: number
  /** Fired with the next tick index on gesture end (and mid-gesture if `liveUpdate`). */
  onValueChange?: (value: number) => void
  /** Number of discrete stops around the dial. Floored and clamped to a minimum of 2. */
  ticks: number
  /** Rotation angle, in degrees, of tick 0.
   * @default -135 */
  startAngle?: number
  /** Rotation angle, in degrees, of the last tick.
   * @default 135 */
  endAngle?: number
  /** Overall width/height of the knob, in px.
   * @default 220 */
  size?: number
  /** Renders tick marks around the rim. Ignored when `tickContent` is set.
   * @default true */
  showTicks?: boolean
  /** Custom content (labels/icons) rendered at each tick position, replacing
   * the default tick marks. Strings/numbers are wrapped in `SoftText`. */
  tickContent?: ReactNode[] | Record<number, ReactNode>
  /** Indicator style on the knob face: a rotating dimple or a pointer handle.
   * @default 'dimple' */
  variant?: 'dimple' | 'handle'
  /** Calls `onValueChange` continuously while dragging/rotating, not just on release.
   * @default true */
  liveUpdate?: boolean
  /** Disables gestures and a11y actions, and dims the control.
   * @default false */
  disabled?: boolean
  /** Required. Announced by screen readers for this adjustable control. */
  accessibilityLabel: string
}

/**
 * Neumorphic rotary knob that snaps between a fixed number of ticks. Drag,
 * tap, or use a two-finger rotation gesture to change the value; screen
 * readers can increment/decrement it too.
 *
 * @example
 * ```tsx
 * import { SoftKnob } from 'react-native-soft-ui'
 *
 * <SoftKnob
 *   ticks={10}
 *   value={gain}
 *   onValueChange={setGain}
 *   accessibilityLabel='Gain'
 * />
 * ```
 */
const SoftKnob = ({
  value,
  onValueChange,
  ticks: ticksProp,
  startAngle = -135,
  endAngle = 135,
  size = 220,
  showTicks = true,
  tickContent,
  variant = 'dimple',
  liveUpdate = true,
  disabled = false,
  accessibilityLabel,
}: SoftKnobProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    colorFont,
    colorAccent,
    lightFromDirection,
  } = useSoftTheme()
  const lightVector = resolveLightVector(lightFromDirection)

  const ticks = Math.max(2, Math.floor(ticksProp))
  const sweep = endAngle - startAngle

  const center = size / 2
  const tickOuter = size / 2 - 4
  const tickLength = 12
  const tickInner = tickOuter - tickLength
  const faceRadius = tickInner - 16
  const faceBox = faceRadius * 2 + SHADOW_OFFSET * 2
  const faceC = faceBox / 2
  const dimpleDistance = faceRadius * 0.6
  const dimpleRadius = Math.max(5, faceRadius * 0.16)
  const dotDistance = (dimpleRadius * 2 + faceRadius) / 2
  const dotRadius = Math.max(1.5, faceRadius * 0.02)
  const handleLength = faceRadius * 1.5
  const handleWidth = faceRadius * 0.34

  const knobBody = rrect(
    rect(
      center - faceRadius,
      center - faceRadius,
      faceRadius * 2,
      faceRadius * 2
    ),
    faceRadius,
    faceRadius
  )

  const currentTick = Math.max(0, Math.min(ticks - 1, Math.round(value)))
  const ticksVisible = showTicks && tickContent == null
  const tickEntries: [number, ReactNode][] = !tickContent
    ? []
    : Array.isArray(tickContent)
      ? tickContent.map((node, i): [number, ReactNode] => [i, node])
      : Object.entries(tickContent).map(([k, node]): [number, ReactNode] => [
          Number(k),
          node,
        ])

  const angleForTick = (i: number) => {
    'worklet'
    return startAngle + (i / (ticks - 1)) * sweep
  }

  const angle = useSharedValue(angleForTick(currentTick))
  const isInteracting = useSharedValue(false)
  const rotationStart = useSharedValue(0)
  const emittedTick = useSharedValue(currentTick)

  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are the reactive inputs (currentTick + range); `angle`/`isInteracting` are stable shared values and `angleForTick` derives from the listed range.
  useEffect(() => {
    if (isInteracting.value) return
    angle.value = withTiming(angleForTick(currentTick), {
      duration: DURATION.base,
    })
  }, [currentTick, ticks, startAngle, endAngle])

  const commit = useCallback((t: number) => onValueChange?.(t), [onValueChange])

  const angularDistance = (a: number, b: number) => {
    'worklet'
    const d = Math.abs(a - b) % 360
    return d > 180 ? 360 - d : d
  }
  const clampAngle = (a: number) => {
    'worklet'
    if (a >= startAngle && a <= endAngle) return a
    return angularDistance(a, startAngle) <= angularDistance(a, endAngle)
      ? startAngle
      : endAngle
  }
  const pointToAngle = (x: number, y: number) => {
    'worklet'
    return (Math.atan2(x - center, -(y - center)) * 180) / Math.PI
  }
  const nearestTick = (a: number) => {
    'worklet'
    const t = Math.round(((a - startAngle) / sweep) * (ticks - 1))
    return Math.max(0, Math.min(ticks - 1, t))
  }
  const emitIfChanged = (t: number) => {
    'worklet'
    if (t !== emittedTick.value) {
      emittedTick.value = t
      runOnJS(commit)(t)
    }
  }
  const snap = () => {
    'worklet'
    const t = nearestTick(angle.value)
    angle.value = withTiming(angleForTick(t), {
      duration: DURATION.base,
    })
    emitIfChanged(t)
  }

  const tap = Gesture.Tap()
    .enabled(!disabled)
    .maxDuration(250)
    .onEnd((e) => {
      'worklet'
      const t = nearestTick(clampAngle(pointToAngle(e.x, e.y)))
      angle.value = withTiming(angleForTick(t), {
        duration: DURATION.base,
      })
      runOnJS(commit)(t)
    })

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .onBegin(() => {
      'worklet'
      isInteracting.value = true
      emittedTick.value = currentTick
    })
    .onUpdate((e) => {
      'worklet'
      angle.value = clampAngle(pointToAngle(e.x, e.y))
      if (liveUpdate) emitIfChanged(nearestTick(angle.value))
    })
    .onEnd(() => {
      'worklet'
      snap()
    })
    .onFinalize(() => {
      'worklet'
      isInteracting.value = false
    })

  const rotation = Gesture.Rotation()
    .enabled(!disabled)
    .onBegin(() => {
      'worklet'
      isInteracting.value = true
      rotationStart.value = angle.value
      emittedTick.value = currentTick
    })
    .onUpdate((e) => {
      'worklet'
      angle.value = clampAngle(
        rotationStart.value + (e.rotation * 180) / Math.PI
      )
      if (liveUpdate) emitIfChanged(nearestTick(angle.value))
    })
    .onEnd(() => {
      'worklet'
      snap()
    })
    .onFinalize(() => {
      'worklet'
      isInteracting.value = false
    })

  const gesture = Gesture.Simultaneous(rotation, Gesture.Exclusive(pan, tap))

  const dimpleSurface = useDerivedValue(() => {
    const rad = (angle.value * Math.PI) / 180
    const dx = faceC + dimpleDistance * Math.sin(rad)
    const dy = faceC - dimpleDistance * Math.cos(rad)
    return rrect(
      rect(
        dx - dimpleRadius,
        dy - dimpleRadius,
        dimpleRadius * 2,
        dimpleRadius * 2
      ),
      dimpleRadius,
      dimpleRadius
    )
  })

  const dotCenter = useDerivedValue(() => {
    const rad = (angle.value * Math.PI) / 180
    return vec(
      faceC + dotDistance * Math.sin(rad),
      faceC - dotDistance * Math.cos(rad)
    )
  })

  const indicatorTransform = useDerivedValue(() => [
    { rotate: (angle.value * Math.PI) / 180 },
  ])

  const handleLip = useDerivedValue(() =>
    rrect(
      rect(
        faceC - handleWidth / 2,
        faceC - handleLength / 2,
        handleWidth,
        handleLength
      ),
      handleWidth / 2,
      handleWidth / 2
    )
  )
  const handleSurface = useDerivedValue(() => {
    const w = handleWidth - LIP_WIDTH * 2
    const h = handleLength - LIP_WIDTH * 2
    return rrect(rect(faceC - w / 2, faceC - h / 2, w, h), w / 2, w / 2)
  })

  const onAccessibilityAction = useCallback(
    (e: AccessibilityActionEvent) => {
      if (disabled) return
      const name = e.nativeEvent.actionName
      const dir = name === 'increment' ? 1 : name === 'decrement' ? -1 : 0
      if (!dir) return
      onValueChange?.(Math.max(0, Math.min(ticks - 1, currentTick + dir)))
    },
    [disabled, ticks, currentTick, onValueChange]
  )

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled: !!disabled }}
        accessibilityValue={{ min: 0, max: ticks - 1, now: currentTick }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={onAccessibilityAction}
        style={{
          width: size,
          height: size,
          opacity: disabled ? DISABLED_OPACITY : 1,
        }}
      >
        <Canvas style={{ position: 'absolute', width: size, height: size }}>
          <KnobShadow
            box={knobBody}
            colorRoot={colorRoot}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
          />
          {ticksVisible &&
            Array.from({ length: ticks }).map((_, i) => {
              const a = (angleForTick(i) * Math.PI) / 180
              const sinA = Math.sin(a)
              const cosA = Math.cos(a)
              const passed = i <= currentTick
              return (
                <Line
                  // biome-ignore lint/suspicious/noArrayIndexKey: tick marks are a fixed-length positional list that never reorders
                  key={i}
                  p1={vec(center + tickInner * sinA, center - tickInner * cosA)}
                  p2={vec(center + tickOuter * sinA, center - tickOuter * cosA)}
                  color={passed ? colorAccent : withOpacity(colorFont, 0.25)}
                  style="stroke"
                  strokeWidth={2}
                  strokeCap="round"
                />
              )
            })}
        </Canvas>

        {/* Neumorphic face + rotating indicator */}
        <View
          style={{
            position: 'absolute',
            left: center - faceC,
            top: center - faceC,
            width: faceBox,
            height: faceBox,
          }}
        >
          <Canvas style={{ width: faceBox, height: faceBox }}>
            <KnobFace
              cx={faceC}
              cy={faceC}
              radius={faceRadius}
              colorSurface={colorRoot}
              colorRoot={colorRoot}
              colorLight={colorLight}
              colorDark={colorDark}
              lightFromDirection={lightFromDirection}
            />
            {variant === 'handle' ? (
              <Group transform={indicatorTransform} origin={vec(faceC, faceC)}>
                <KnobHandle
                  lip={handleLip}
                  surface={handleSurface}
                  colorRoot={colorRoot}
                  colorLight={colorLight}
                  colorDark={colorDark}
                  lightVector={lightVector}
                  angle={angle}
                />
                <Line
                  p1={vec(faceC, faceC - handleLength / 2 + handleWidth * 0.4)}
                  p2={vec(faceC, faceC - handleLength / 2 + handleWidth * 1.1)}
                  color={colorAccent}
                  style="stroke"
                  strokeWidth={3}
                  strokeCap="round"
                />
              </Group>
            ) : (
              <>
                <KnobDimple
                  box={dimpleSurface}
                  colorRoot={colorRoot}
                  colorDark={colorDark}
                  colorLight={colorLight}
                  lightFromDirection={lightFromDirection}
                />
                <Circle c={dotCenter} r={dotRadius} color={colorAccent} />
              </>
            )}
          </Canvas>
        </View>

        {tickEntries.length > 0 && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {tickEntries.map(([i, node]) => {
              if (node == null || i < 0 || i >= ticks) return null
              const a = (angleForTick(i) * Math.PI) / 180
              const content =
                typeof node === 'string' || typeof node === 'number' ? (
                  <SoftText variant="caption">{node}</SoftText>
                ) : (
                  node
                )
              return (
                <View
                  key={i}
                  style={{
                    position: 'absolute',
                    left: center + tickOuter * Math.sin(a),
                    top: center - tickOuter * Math.cos(a),
                    transform: [{ translateX: '-50%' }, { translateY: '-50%' }],
                  }}
                >
                  {content}
                </View>
              )
            })}
          </View>
        )}
      </View>
    </GestureDetector>
  )
}

export default memo(SoftKnob)
