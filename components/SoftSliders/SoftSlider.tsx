import {
  BlurMask,
  Box,
  Canvas,
  Circle,
  LinearGradient,
  rrect,
  Skia,
  useCanvasSize,
  vec,
} from '@shopify/react-native-skia'
import { useCallback, useEffect, useState } from 'react'
import { AccessibilityActionEvent, LayoutChangeEvent, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import { DISABLED_OPACITY, GAP_WIDTH, LIP_WIDTH, SHADOW_OFFSET, SMALL_SHADOW_OFFSET } from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'
import Gap from '../art-components/Gap/Gap'
import GripLines from '../art-components/GripLines/GripLines'

export interface SoftSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  orientation: 'horizontal' | 'vertical'
  split?: boolean
  thumbVariant?: 'default' | 'long'
  accessibilityLabel: string
  disabled?: boolean
}

const THUMB_SIZE = 27
const THUMB_WIDTH_LONG = 40
const THUMB_LENGTH_LONG = 90
const TRACK_THICKNESS = 27
const TRACK_RADIUS = TRACK_THICKNESS / 2
const TRACK_SURFACE_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const RECT_RADIUS = TRACK_RADIUS - TRACK_SURFACE_INSET

const SoftSlider = ({
  value = 0,
  onValueChange,
  min = 0,
  max = 1,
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
  const isVertical = orientation === 'vertical'
  const isSplit = split

  // Calculate thumb dimensions based on variant
  const thumbWidth = thumbVariant === 'long'
    ? (isHorizontal ? THUMB_LENGTH_LONG : THUMB_WIDTH_LONG)
    : THUMB_SIZE
  const thumbHeight = thumbVariant === 'long'
    ? (isVertical ? THUMB_LENGTH_LONG : THUMB_WIDTH_LONG)
    : THUMB_SIZE
  const thumbRadius = thumbVariant === 'long' ? THUMB_WIDTH_LONG / 2 : THUMB_SIZE / 2
  // Edge-based vertical travel (mirrors horizontal) so the thumb — including the
  // tall `long` variant — always stays fully within the track bounds.
  const verticalOffset = 0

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
  useEffect(() => {
    layoutLengthSV.value = layoutLength
  }, [layoutLength])

  const translateValue = useSharedValue(0)
  const isDragging = useSharedValue(false)

  // Sync thumb position when layout is ready or value/range changes (but not during a drag)
  useEffect(() => {
    if (layoutLength <= 0 || isDragging.value) return
    const normalized = Math.max(0, Math.min(1, (value - min) / (max - min)))
    const offset = isHorizontal ? 0 : verticalOffset
    const position = isHorizontal
      ? normalized * layoutLength
      : offset + (1 - normalized) * layoutLength
    translateValue.value = position
  }, [layoutLength, value, min, max, isHorizontal, verticalOffset])

  const { ref: thumbRef, size: thumbSize_ } = useCanvasSize()
  const { lip: thumbLip, surface: thumbSurface } = useSoftLayers(thumbSize_, THUMB_SIZE / 2, 'small')
  const { surface: longThumbSurface, gap: longThumbGap, lip: longThumbLip } = useSoftLayers(
    { width: thumbWidth, height: thumbHeight },
    thumbRadius
  )

  const pan = Gesture.Pan()
    .enabled(!disabled)
    .onBegin(() => {
      'worklet'
      isDragging.value = true
    })
    .onChange((event) => {
      'worklet'
      const len = layoutLengthSV.value
      const change = isHorizontal ? event.changeX : event.changeY
      const minVal = isHorizontal ? 0 : verticalOffset
      const maxVal = isHorizontal ? len : verticalOffset + len
      translateValue.value = Math.max(minVal, Math.min(maxVal, translateValue.value + change))

      if (onValueChange && len > 0) {
        const offset = isHorizontal ? 0 : verticalOffset
        const normalized = (translateValue.value - offset) / len
        const inverted = isHorizontal ? normalized : 1 - normalized
        runOnJS(onValueChange)(Math.max(min, Math.min(max, min + inverted * (max - min))))
      }
    })
    .onFinalize(() => {
      'worklet'
      isDragging.value = false
    })

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: isHorizontal
      ? [{ translateX: translateValue.value }]
      : [{ translateY: translateValue.value }],
  }))

  const thumbCenter = useDerivedValue(() => 
    translateValue.value + (isHorizontal ? thumbWidth : thumbHeight) / 2
  )

  const fillRect = useDerivedValue(() => {
    let x, y, w, h

    if (isHorizontal) {
      if (isSplit) {
        const midX = trackLayout.width / 2
        h = Math.max(0, trackLayout.height - TRACK_SURFACE_INSET * 2)
        y = TRACK_SURFACE_INSET
        if (thumbCenter.value < midX) {
          // Thumb left of center — fill from thumb to center
          x = thumbCenter.value
          w = midX - thumbCenter.value
        } else {
          // Thumb right of center — fill from center to thumb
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
          // Thumb above center — fill from thumb to center
          y = thumbCenter.value
          h = midY - thumbCenter.value
        } else {
          // Thumb below center — fill from center to thumb
          y = midY
          h = thumbCenter.value - midY
        }
      } else {
        w = Math.max(0, trackLayout.width - TRACK_SURFACE_INSET * 2)
        h = Math.max(0, trackLayout.height - thumbCenter.value - TRACK_SURFACE_INSET)
        x = TRACK_SURFACE_INSET
        y = thumbCenter.value
      }
    }

    if (w <= 0 || h <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }

    return rrect(Skia.XYWHRect(x, y, w, h), RECT_RADIUS, RECT_RADIUS)
  })

  // Step used for VoiceOver/TalkBack increment & decrement (controlled usage)
  const accessibilityStep = (max - min) / 10 || 0.1
  const onAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      if (disabled) return
      const name = event.nativeEvent.actionName
      const direction = name === 'increment' ? 1 : name === 'decrement' ? -1 : 0
      if (!direction) return
      const next = Math.max(min, Math.min(max, value + direction * accessibilityStep))
      onValueChange?.(next)
    },
    [min, max, value, accessibilityStep, onValueChange, disabled]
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
        width: isVertical ? thumbWidth : '100%',
        height: isVertical ? '100%' : thumbHeight,
        alignItems: 'center',
        justifyContent: isHorizontal ? 'center' : undefined,
        opacity: disabled ? DISABLED_OPACITY : 1,
      }}
    >
      <View
        onLayout={onTrackLayout}
        style={isVertical ? {
          width: TRACK_THICKNESS,
          flex: 1,
        } : {
          height: TRACK_THICKNESS,
          width: '100%',
          position: 'absolute',
        }}
      >
        <Canvas style={{ width: trackLayout.width || 1, height: trackLayout.height || 1 }}>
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
              start={isVertical ? vec(0, trackLayout.height) : vec(0, 0)}
              end={isVertical ? vec(0, 0) : vec(trackLayout.width, 0)}
              colors={[
                withOpacity(colorAccent, 0.8),
                withOpacity(colorAccent, 0.2),
              ]}
            />
          </Box>
        </Canvas>
      </View>

      <GestureDetector gesture={pan}>
        <Animated.View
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
            ref={thumbRef}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          >
            {thumbVariant === 'long' ? (
              <>
              <SmallOuterShadows lip={longThumbLip} colorDark={colorDark} colorLight={colorLight} colorRoot={colorRoot} lightFromDirection={lightFromDirection}/>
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
                orientation={isVertical ? 'vertical' : 'horizontal'}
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
                  r={Math.round((THUMB_SIZE / 2 - SMALL_SHADOW_OFFSET - LIP_WIDTH) * 0.5)}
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
      </GestureDetector>
    </View>
  )
}

export default SoftSlider
