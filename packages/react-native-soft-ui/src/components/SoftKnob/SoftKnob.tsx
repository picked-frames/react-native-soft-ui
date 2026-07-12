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
  /** Current tick index (0 … ticks-1). Snaps to an integer on release. */
  value: number
  onValueChange?: (value: number) => void
  /** Number of ticks around the arc. Minimum 2. */
  ticks: number
  /** Degrees, 0 = up (12 o'clock), clockwise positive. Default -135. */
  startAngle?: number
  /** Degrees. Default 135 (so the default sweep is ~270° with a bottom gap). */
  endAngle?: number
  /** Overall diameter in px. */
  size?: number
  /** Show the tick marks around the arc. Defaults to true — or false when
   *  `tickContent` is provided (the content replaces the ticks). */
  showTicks?: boolean
  /** Optional content rendered at each tick position in place of the tick marks,
   *  centered on the tick's angle. Either a dense array (one node per tick, e.g.
   *  `[<Sun/>, <Moon/>]`) or a sparse `{ index: node }` record for a few labels
   *  among many ticks (e.g. `{ 0: 'MIN', 199: 'MAX' }`). Plain strings/numbers are
   *  auto-wrapped in a caption `SoftText`. */
  tickContent?: ReactNode[] | Record<number, ReactNode>
  /** Light passed ticks (index ≤ value) with the accent color. */
  litTicks?: boolean
  /** Indicator style: a recessed dimple (default) or a raised handle bar. */
  variant?: 'dimple' | 'handle'
  /**
   * Emit `onValueChange` continuously while the knob is spun (default), reporting
   * the nearest tick as it passes each one. Set false to only report the final
   * value on release.
   */
  liveUpdate?: boolean
  disabled?: boolean
  accessibilityLabel: string
}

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
  // Accent value marker (dimple variant): a redundant color cue for the knob's position.
  const dotDistance = (dimpleRadius * 2 + faceRadius) / 2
  const dotRadius = Math.max(1.5, faceRadius * 0.02)
  const handleLength = faceRadius * 1.5
  const handleWidth = faceRadius * 0.34

  // Knob body circle in the full-size background canvas — the drop-shadow caster.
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
  // Ticks show by default, but auto-hide when custom tickContent is supplied
  // (unless the caller sets showTicks explicitly to override).
  const ticksVisible = showTicks && tickContent == null
  // Normalize tickContent (dense array OR sparse { index: node } record) to
  // [index, node] entries so a few labels among many ticks need no counting.
  const tickEntries: [number, ReactNode][] = !tickContent
    ? []
    : Array.isArray(tickContent)
      ? tickContent.map((node, i): [number, ReactNode] => [i, node])
      : Object.entries(tickContent).map(([k, node]): [number, ReactNode] => [
          Number(k),
          node,
        ])
  // Marked 'worklet' so it can be called both from JS (init/effect) and from the
  // gesture worklets (snap/tap) on the UI thread.
  const angleForTick = (i: number) => {
    'worklet'
    return startAngle + (i / (ticks - 1)) * sweep
  }

  const angle = useSharedValue(angleForTick(currentTick))
  const isInteracting = useSharedValue(false)
  const rotationStart = useSharedValue(0)
  // Last tick reported to onValueChange during a gesture (for de-duped live updates).
  const emittedTick = useSharedValue(currentTick)

  // Keep the knob in sync when the value/range changes externally (not mid-gesture)
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps are the reactive inputs (currentTick + range); `angle`/`isInteracting` are stable shared values and `angleForTick` derives from the listed range.
  useEffect(() => {
    if (isInteracting.value) return
    angle.value = withTiming(angleForTick(currentTick), {
      duration: DURATION.base,
    })
  }, [currentTick, ticks, startAngle, endAngle])

  const commit = useCallback((t: number) => onValueChange?.(t), [onValueChange])

  // --- worklet helpers (shared by all gestures) ---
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
  // Report a tick only when it differs from the last one we sent this gesture.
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

  // Concave indicator dimple, positioned at the current angle (0 = up, clockwise).
  // Built as a derived rrect so the recessed shading stays aligned to the global
  // light direction rather than rotating with the indicator.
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

  // Accent value dot, positioned at the current angle (0 = up, clockwise).
  const dotCenter = useDerivedValue(() => {
    const rad = (angle.value * Math.PI) / 180
    return vec(
      faceC + dotDistance * Math.sin(rad),
      faceC - dotDistance * Math.cos(rad)
    )
  })

  // The indicator (dimple tick or handle bar) rotates to the current angle.
  const indicatorTransform = useDerivedValue(() => [
    { rotate: (angle.value * Math.PI) / 180 },
  ])

  // Raised handle bar (variant='handle') — a centered vertical capsule, rotated by
  // indicatorTransform. Constant rrects wrapped in derived values for the art-components.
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
        {/* Drop shadow + ticks */}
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

        {/* Optional custom content at each tick position (RN overlay — icons/text
            can't live in the Skia canvas). Centered on each tick's angle. */}
        {tickEntries.length > 0 && (
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            {tickEntries.map(([i, node]) => {
              if (node == null || i < 0 || i >= ticks) return null
              const a = (angleForTick(i) * Math.PI) / 180
              // Auto-wrap bare strings/numbers so they render (a raw string in a
              // <View> throws in RN).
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
