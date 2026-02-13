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
import { LayoutChangeEvent, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'
import { GAP_WIDTH, LIP_WIDTH, SHADOW_OFFSET, SMALL_SHADOW_OFFSET } from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSmallSoftLayers } from '../../theming/hooks/useSmallSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  variant: 'horizontal' | 'vertical' | 'split-vertical'
}

const THUMB_SIZE = 27
const TRACK_THICKNESS = 27
const TRACK_RADIUS = TRACK_THICKNESS / 2
const TRACK_SURFACE_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const VERTICAL_OFFSET = TRACK_SURFACE_INSET - THUMB_SIZE / 2
const RECT_RADIUS = TRACK_RADIUS - TRACK_SURFACE_INSET

const SoftSlider = ({
  value = 0,
  onValueChange,
  min = 0,
  max = 1,
  variant,
}: SoftSliderProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()
  const isHorizontal = variant === 'horizontal'
  const isVertical = variant === 'vertical' || variant === 'split-vertical'
  const isSplit = variant === 'split-vertical'

  // Use onLayout for reliable dimensions — Skia's useCanvasSize uses
  // useLayoutEffect(measure, []) which fires once and goes stale after navigation
  const [trackLayout, setTrackLayout] = useState({ width: 0, height: 0 })
  const { surface: trackSurface } = useSoftLayers(trackLayout, TRACK_RADIUS)
  const onTrackLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setTrackLayout({ width, height })
  }, [])

  const layoutLength = isHorizontal
    ? trackLayout.width - THUMB_SIZE
    : trackLayout.height - TRACK_SURFACE_INSET * 2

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
    const offset = isHorizontal ? 0 : VERTICAL_OFFSET
    const position = isHorizontal
      ? normalized * layoutLength
      : offset + (1 - normalized) * layoutLength
    translateValue.value = position
  }, [layoutLength, value, min, max, isHorizontal])

  const { ref: thumbRef, size: thumbSize_ } = useCanvasSize()
  const { lip: thumbLip, surface: thumbSurface } = useSmallSoftLayers(thumbSize_, THUMB_SIZE / 2)

  const pan = Gesture.Pan()
    .onBegin(() => {
      'worklet'
      isDragging.value = true
    })
    .onChange((event) => {
      'worklet'
      const len = layoutLengthSV.value
      const change = isHorizontal ? event.changeX : event.changeY
      const minVal = isHorizontal ? 0 : VERTICAL_OFFSET
      const maxVal = isHorizontal ? len : VERTICAL_OFFSET + len
      translateValue.value = Math.max(minVal, Math.min(maxVal, translateValue.value + change))

      if (onValueChange && len > 0) {
        const offset = isHorizontal ? 0 : VERTICAL_OFFSET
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

  const thumbCenter = useDerivedValue(() => translateValue.value + THUMB_SIZE / 2)

  const fillRect = useDerivedValue(() => {
    let x, y, w, h

    if (isHorizontal) {
      w = Math.max(0, thumbCenter.value - TRACK_SURFACE_INSET)
      h = Math.max(0, trackLayout.height - TRACK_SURFACE_INSET * 2)
      x = TRACK_SURFACE_INSET
      y = TRACK_SURFACE_INSET
    } else if (isSplit) {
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

    if (w <= 0 || h <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }

    return rrect(Skia.XYWHRect(x, y, w, h), RECT_RADIUS, RECT_RADIUS)
  })

  return (
    <View
      style={{
        width: isVertical ? THUMB_SIZE : '100%',
        height: isVertical ? '100%' : THUMB_SIZE,
        alignItems: 'center',
        justifyContent: isHorizontal ? 'center' : undefined,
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
              width: THUMB_SIZE,
              height: THUMB_SIZE,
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
            >
              <BlurMask blur={1} style="normal" />
            </Circle>
          </Canvas>
        </Animated.View>
      </GestureDetector>
    </View>
  )
}

export default SoftSlider
