import {
  BlurMask,
  Box,
  Canvas,
  Circle,
  LinearGradient,
  rrect,
  Skia,
  vec,
} from '@shopify/react-native-skia'
import { useCallback, useEffect, useState } from 'react'
import {
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
  View,
} from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import {
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  MIN_TOUCH_TARGET,
  SHADOW_OFFSET,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useMeasuredSize } from '../../theming/hooks/useMeasuredSize'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import GripLines from '../art-components/GripLines/GripLines'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  step?: number
  orientation: 'horizontal' | 'vertical'
  split?: boolean
  thumbVariant?: 'default' | 'long'
  accessibilityLabel: string
  disabled?: boolean
}

/**
 * Public props for the orientation-specific slider wrappers. The wrappers fix
 * `orientation`/`split` themselves, so those are omitted from what callers pass.
 */
export type SoftSliderPublicProps = Omit<
  SoftSliderProps,
  'orientation' | 'split'
>

const THUMB_SIZE = 27
const THUMB_WIDTH_LONG = 40
const THUMB_LENGTH_LONG = 90
const TRACK_THICKNESS = 27
const TRACK_RADIUS = TRACK_THICKNESS / 2
const TRACK_SURFACE_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const RECT_RADIUS = Math.max(0, TRACK_RADIUS - TRACK_SURFACE_INSET)

const SoftSlider = ({
  value = 0,
  onValueChange,
  min = 0,
  max = 1,
  step,
  orientation,
  split = false,
  thumbVariant = 'default',
  accessibilityLabel,
  disabled = false,
}: SoftSliderProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
    colorGap,
  } = useSoftTheme()
  const isHorizontal = orientation === 'horizontal'
  const isSplit = split

  const thumbWidth =
    thumbVariant === 'long'
      ? isHorizontal
        ? THUMB_LENGTH_LONG
        : THUMB_WIDTH_LONG
      : THUMB_SIZE
  const thumbHeight =
    thumbVariant === 'long'
      ? !isHorizontal
        ? THUMB_LENGTH_LONG
        : THUMB_WIDTH_LONG
      : THUMB_SIZE
  const thumbRadius =
    thumbVariant === 'long' ? THUMB_WIDTH_LONG / 2 : THUMB_SIZE / 2

  // Pad the track's cross-axis to the minimum touch target via gesture hitSlop
  // (the track is only TRACK_THICKNESS across) instead of growing the visuals.
  const crossPad = Math.max(0, (MIN_TOUCH_TARGET - TRACK_THICKNESS) / 2)
  const trackHitSlop = isHorizontal
    ? { top: crossPad, bottom: crossPad }
    : { left: crossPad, right: crossPad }

  // Use onLayout for reliable dimensions — Skia's useCanvasSize uses
  // useLayoutEffect(measure, []) which fires once and goes stale after navigation
  const [trackLayout, setTrackLayout] = useState({ width: 0, height: 0 })
  const { surface: trackSurface } = useSoftLayers(trackLayout, TRACK_RADIUS)
  const onTrackLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setTrackLayout({ width, height })
  }, [])

  const layoutLength = isHorizontal
    ? trackLayout.width - thumbWidth
    : trackLayout.height - thumbHeight

  const layoutLengthSV = useSharedValue(0)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `layoutLengthSV` is a stable Reanimated shared value mirrored from layoutLength, not a reactive input.
  useEffect(() => {
    layoutLengthSV.value = layoutLength
  }, [layoutLength])

  const translateValue = useSharedValue(0)
  const isDragging = useSharedValue(false)

  // Sync thumb position when layout is ready or value/range changes (but not during a drag)
  // biome-ignore lint/correctness/useExhaustiveDependencies: `isDragging`/`translateValue` are stable shared values (a run-time guard and the write target), not reactive inputs.
  useEffect(() => {
    if (layoutLength <= 0 || isDragging.value) return
    const range = max - min
    // Guard min === max so an empty range yields 0 (not NaN) thumb position.
    const normalized =
      range === 0 ? 0 : Math.max(0, Math.min(1, (value - min) / range))
    const position = isHorizontal
      ? normalized * layoutLength
      : (1 - normalized) * layoutLength
    translateValue.value = position
  }, [layoutLength, value, min, max, isHorizontal])

  const { size: thumbMeasuredSize, onLayout: onThumbLayout } = useMeasuredSize()
  const { lip: thumbLip, surface: thumbSurface } = useSoftLayers(
    thumbMeasuredSize,
    THUMB_SIZE / 2,
    'small'
  )
  const {
    surface: longThumbSurface,
    gap: longThumbGap,
    lip: longThumbLip,
  } = useSoftLayers({ width: thumbWidth, height: thumbHeight }, thumbRadius)

  // Snap an emitted value to the nearest step (min-relative), clamped to range.
  // With `step` undefined this only clamps, preserving continuous behavior.
  const snapToStep = (v: number) => {
    'worklet'
    if (step === undefined || step <= 0) return Math.max(min, Math.min(max, v))
    const snapped = min + Math.round((v - min) / step) * step
    return Math.max(min, Math.min(max, snapped))
  }

  // Place the thumb centre at `coord` (px along the track's main axis), then
  // emit the resulting value. Used by tap-to-set.
  const setFromCoord = (coord: number) => {
    'worklet'
    const len = layoutLengthSV.value
    if (len <= 0) return
    const half = (isHorizontal ? thumbWidth : thumbHeight) / 2
    const pos = Math.max(0, Math.min(len, coord - half))
    translateValue.value = pos
    if (onValueChange) {
      const normalized = pos / len
      const inverted = isHorizontal ? normalized : 1 - normalized
      runOnJS(onValueChange)(snapToStep(min + inverted * (max - min)))
    }
  }

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .hitSlop(trackHitSlop)
    .onBegin(() => {
      'worklet'
      isDragging.value = true
    })
    .onChange((event) => {
      'worklet'
      const len = layoutLengthSV.value
      const change = isHorizontal ? event.changeX : event.changeY
      translateValue.value = Math.max(
        0,
        Math.min(len, translateValue.value + change)
      )

      if (onValueChange && len > 0) {
        const normalized = translateValue.value / len
        const inverted = isHorizontal ? normalized : 1 - normalized
        runOnJS(onValueChange)(snapToStep(min + inverted * (max - min)))
      }
    })
    .onFinalize(() => {
      'worklet'
      isDragging.value = false
    })

  const tap = Gesture.Tap()
    .enabled(!disabled)
    .hitSlop(trackHitSlop)
    .onEnd((event, success) => {
      'worklet'
      if (!success) return
      setFromCoord(isHorizontal ? event.x : event.y)
    })

  const trackGesture = Gesture.Race(pan, tap)

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: isHorizontal
      ? [{ translateX: translateValue.value }]
      : [{ translateY: translateValue.value }],
  }))

  const thumbCenter = useDerivedValue(
    () => translateValue.value + (isHorizontal ? thumbWidth : thumbHeight) / 2
  )

  const fillRect = useDerivedValue(() => {
    let x: number, y: number, w: number, h: number

    if (isHorizontal) {
      if (isSplit) {
        const midX = trackLayout.width / 2
        h = Math.max(0, trackLayout.height - TRACK_SURFACE_INSET * 2)
        y = TRACK_SURFACE_INSET
        if (thumbCenter.value < midX) {
          x = thumbCenter.value
          w = midX - thumbCenter.value
        } else {
          x = midX
          w = thumbCenter.value - midX
        }
      } else {
        w = Math.max(0, thumbCenter.value - TRACK_SURFACE_INSET)
        h = Math.max(0, trackLayout.height - TRACK_SURFACE_INSET * 2)
        x = TRACK_SURFACE_INSET
        y = TRACK_SURFACE_INSET
      }
    } else {
      if (isSplit) {
        const midY = trackLayout.height / 2
        w = Math.max(0, trackLayout.width - TRACK_SURFACE_INSET * 2)
        x = TRACK_SURFACE_INSET
        if (thumbCenter.value < midY) {
          y = thumbCenter.value
          h = midY - thumbCenter.value
        } else {
          y = midY
          h = thumbCenter.value - midY
        }
      } else {
        w = Math.max(0, trackLayout.width - TRACK_SURFACE_INSET * 2)
        h = Math.max(
          0,
          trackLayout.height - thumbCenter.value - TRACK_SURFACE_INSET
        )
        x = TRACK_SURFACE_INSET
        y = thumbCenter.value
      }
    }

    if (w <= 0 || h <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }

    return rrect(Skia.XYWHRect(x, y, w, h), RECT_RADIUS, RECT_RADIUS)
  })

  // Step used for VoiceOver/TalkBack increment & decrement (controlled usage).
  // Prefer an explicit `step`; otherwise fall back to a tenth of the range.
  const accessibilityStep = step ?? ((max - min) / 10 || 0.1)
  // biome-ignore lint/correctness/useExhaustiveDependencies: deps track the range inputs (min/max/step) that feed snapToStep/accessibilityStep; the worklet itself is recreated per-render and stable across those.
  const onAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (disabled) return
      const name = event.nativeEvent.actionName
      const direction = name === 'increment' ? 1 : name === 'decrement' ? -1 : 0
      if (!direction) return
      const next = snapToStep(value + direction * accessibilityStep)
      onValueChange?.(next)
    },
    [min, max, value, step, accessibilityStep, onValueChange, disabled]
  )

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min, max, now: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={onAccessibilityAction}
      accessibilityState={{ disabled: !!disabled }}
      style={{
        width: !isHorizontal ? thumbWidth : '100%',
        height: !isHorizontal ? '100%' : thumbHeight,
        alignItems: 'center',
        justifyContent: isHorizontal ? 'center' : undefined,
        opacity: disabled ? DISABLED_OPACITY : 1,
      }}
    >
      <GestureDetector gesture={trackGesture}>
        <View
          onLayout={onTrackLayout}
          style={
            !isHorizontal
              ? {
                  width: TRACK_THICKNESS,
                  flex: 1,
                }
              : {
                  height: TRACK_THICKNESS,
                  width: '100%',
                  position: 'absolute',
                }
          }
        >
          <Canvas
            style={{
              width: trackLayout.width || 1,
              height: trackLayout.height || 1,
            }}
          >
            <Surface
              surface={trackSurface}
              colorRoot={colorRoot}
              colorLight={colorLight}
              colorDark={colorDark}
              lightFromDirection={lightFromDirection}
              pressed={true}
            />
            <Box box={fillRect} color={colorAccent}>
              <BlurMask blur={4} style="normal" />
            </Box>
            <Box box={fillRect}>
              <LinearGradient
                start={!isHorizontal ? vec(0, trackLayout.height) : vec(0, 0)}
                end={!isHorizontal ? vec(0, 0) : vec(trackLayout.width, 0)}
                colors={[
                  withOpacity(colorAccent, 0.8),
                  withOpacity(colorAccent, 0.2),
                ]}
              />
            </Box>
          </Canvas>
        </View>
      </GestureDetector>

      <Animated.View
        pointerEvents="none"
        onLayout={onThumbLayout}
        style={[
          {
            width: thumbWidth,
            height: thumbHeight,
            position: 'absolute',
            left: 0,
            top: 0,
          },
          animatedThumbStyle,
        ]}
      >
        <Canvas
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        >
          {thumbVariant === 'long' ? (
            <>
              <SmallOuterShadows
                lip={longThumbLip}
                colorDark={colorDark}
                colorLight={colorLight}
                colorRoot={colorRoot}
                lightFromDirection={lightFromDirection}
              />
              <Gap gap={longThumbGap} colorGap={colorGap} />
              <Surface
                surface={longThumbSurface}
                colorRoot={colorRoot}
                colorLight={colorLight}
                colorDark={colorDark}
                lightFromDirection={lightFromDirection}
                pressed={false}
              />
              <GripLines
                cx={thumbWidth / 2}
                cy={thumbHeight / 2}
                orientation={!isHorizontal ? 'vertical' : 'horizontal'}
                color={colorAccent}
              />
            </>
          ) : (
            <>
              <SmallOuterShadows
                lip={thumbLip}
                colorRoot={colorRoot}
                colorDark={colorDark}
                colorLight={colorLight}
                lightFromDirection={lightFromDirection}
              />
              <Surface
                surface={thumbSurface}
                colorRoot={colorRoot}
                colorLight={colorLight}
                colorDark={colorDark}
                lightFromDirection={lightFromDirection}
                pressed={true}
              />
              <Circle
                cx={THUMB_SIZE / 2}
                cy={THUMB_SIZE / 2}
                r={Math.round(
                  (THUMB_SIZE / 2 - SMALL_SHADOW_OFFSET - LIP_WIDTH) * 0.5
                )}
                color={colorAccent}
              />
              <Circle
                cx={THUMB_SIZE / 2}
                cy={THUMB_SIZE / 2}
                r={Math.round((THUMB_SIZE / 2 - SMALL_SHADOW_OFFSET) * 0.5)}
                color={colorAccent}
              />
            </>
          )}
        </Canvas>
      </Animated.View>
    </View>
  )
}

export default SoftSlider
