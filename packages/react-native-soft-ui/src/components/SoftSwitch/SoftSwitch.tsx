import {
  BlurMask,
  Box,
  Canvas,
  Group,
  rrect,
  Skia,
} from '@shopify/react-native-skia'
import { memo, useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import {
  DISABLED_OPACITY,
  DURATION,
  GAP_WIDTH,
  LIP_WIDTH,
  SHADOW_OFFSET,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useMeasuredSize } from '../../theming/hooks/useMeasuredSize'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import Gap from '../art-components/Gap/Gap'
import GripDots from '../art-components/GripDots/GripDots'
import GripLines from '../art-components/GripLines/GripLines'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'
import SoftText from '../SoftText/SoftText'

const HEIGHT = 48
const WIDTH = 90
const TRACK_RADIUS = HEIGHT / 2
const TRACK_INSET = SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const THUMB_INSET = TRACK_INSET + (GAP_WIDTH + LIP_WIDTH + SMALL_SHADOW_OFFSET)
const MINIMAL_THUMB_INSET = TRACK_INSET + LIP_WIDTH
const THUMB_HEIGHT = HEIGHT - THUMB_INSET * 2
const MINIMAL_THUMB_HEIGHT = HEIGHT - MINIMAL_THUMB_INSET * 2
const THUMB_WIDTH = THUMB_HEIGHT * 1.5
const THUMB_RADIUS = TRACK_RADIUS
// 'rectangular' variant: same soft look, just lightly rounded (not pill) corners.
const RECTANGULAR_TRACK_RADIUS = 8
const RECTANGULAR_THUMB_RADIUS = 4
const THUMB_TOTAL_INSET = SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const MINIMAL_THUMB_TOTAL_INSET = LIP_WIDTH
const THUMB_CANVAS_HEIGHT = THUMB_HEIGHT + THUMB_TOTAL_INSET * 2
const THUMB_OFF_POSITION = THUMB_INSET - THUMB_TOTAL_INSET
const GLOW_START_Y = THUMB_INSET - 4
const GLOW_HEIGHT = THUMB_HEIGHT + 8
// Width is per-variant (rectangular is square) — resolved in the component.

export interface SoftSwitchProps {
  value: boolean
  variant?: 'soft' | 'minimal' | 'rectangular'
  showLabels?: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  /** Backlight color when on (defaults to the theme accent). */
  onGlowColor?: string
  /** Backlight color when off. Omit for no glow while off (the default). */
  offGlowColor?: string
  accessibilityLabel: string
}

const SoftSwitch = ({
  value,
  onValueChange,
  disabled,
  variant = 'soft',
  showLabels = true,
  onGlowColor,
  offGlowColor,
  accessibilityLabel,
}: SoftSwitchProps) => {
  const {
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()
  const isMinimal = variant === 'minimal'
  const isRectangular = variant === 'rectangular'
  const trackRadius = isRectangular ? RECTANGULAR_TRACK_RADIUS : TRACK_RADIUS
  const thumbRadius = isRectangular ? RECTANGULAR_THUMB_RADIUS : THUMB_RADIUS
  // Rectangular thumb is square (width = height); soft/minimal keep the wide rectangle.
  const thumbWidth = isRectangular ? THUMB_HEIGHT : THUMB_WIDTH
  const thumbCanvasWidth = thumbWidth + THUMB_TOTAL_INSET * 2
  const thumbOnPosition = WIDTH - thumbWidth - THUMB_INSET - THUMB_TOTAL_INSET
  // Fixed reach (based on the default thumb width, not the per-variant one) so the
  // glow trails the same distance for every variant regardless of thumb size.
  const glowExtent = THUMB_WIDTH * 1.1

  const { size: trackSize, onLayout: onTrackLayout } = useMeasuredSize()
  const {
    lip: trackLip,
    surface: trackSurface,
  } = useSoftLayers(trackSize, trackRadius)

  // Thumb canvas with small shadows
  const { size: thumbSize_, onLayout: onThumbLayout } = useMeasuredSize()
  const {
    lip: thumbLip,
    gap: thumbGap,
    surface: thumbSurface,
  } = useSoftLayers(thumbSize_, thumbRadius, 'small')

  const translateX = useSharedValue(value ? thumbOnPosition : THUMB_OFF_POSITION)

  useEffect(() => {
    translateX.value = withTiming(value ? thumbOnPosition : THUMB_OFF_POSITION, {
      duration: DURATION.base,
    })
  }, [value, thumbOnPosition, THUMB_OFF_POSITION, translateX])

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  // Backlight colors: on defaults to the accent; off is unset (no glow) unless given.
  const onGlow = onGlowColor ?? colorAccent.toString()
  const onGlowOpacity = useDerivedValue(() =>
    value
      ? withTiming(0.9, { duration: DURATION.base })
      : withTiming(0, { duration: DURATION.base })
  )
  const offGlowOpacity = useDerivedValue(() =>
    value
      ? withTiming(0, { duration: DURATION.base })
      : withTiming(0.9, { duration: DURATION.base })
  )

  // The glow trails into the EXPOSED side of the channel (opposite the thumb):
  // on = thumb right, glow trails left; off = thumb left, glow trails right.
  const onGlowRect = useDerivedValue(() => {
    const thumbCenterX = translateX.value + THUMB_TOTAL_INSET + thumbWidth / 2
    if (glowExtent <= 0 || GLOW_HEIGHT <= 0 || trackSize.width <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }
    return rrect(
      Skia.XYWHRect(thumbCenterX - glowExtent, GLOW_START_Y, glowExtent, GLOW_HEIGHT),
      thumbRadius,
      thumbRadius
    )
  })

  const offGlowRect = useDerivedValue(() => {
    const thumbCenterX = translateX.value + THUMB_TOTAL_INSET + thumbWidth / 2
    if (glowExtent <= 0 || GLOW_HEIGHT <= 0 || trackSize.width <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }
    return rrect(
      Skia.XYWHRect(thumbCenterX, GLOW_START_Y, glowExtent, GLOW_HEIGHT),
      thumbRadius,
      thumbRadius
    )
  })

  // The visible label reflects the CURRENT state, shown on the exposed side of
  // the track (opposite the thumb): ON sits left and shows when on (thumb right),
  // OFF sits right and shows when off (thumb left). Each fades out while the thumb
  // covers it, so it never peeks around the narrower thumbs.
  const onLabelStyle = useAnimatedStyle(
    () => ({ opacity: withTiming(value ? 1 : 0, { duration: DURATION.base }) }),
    [value]
  )
  const offLabelStyle = useAnimatedStyle(
    () => ({ opacity: withTiming(value ? 0 : 1, { duration: DURATION.base }) }),
    [value]
  )

  const handlePress = () => {
    if (disabled) return
    onValueChange?.(!value)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: WIDTH,
        height: HEIGHT,
        opacity: disabled ? DISABLED_OPACITY : 1,
      }}
    >
      {/* Track */}
      <View
        onLayout={onTrackLayout}
        style={{
          width: WIDTH,
          height: HEIGHT,
          position: 'absolute',
        }}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          {/* Raised lip around the recessed channel (both variants) */}
          <OuterShadows
            lip={trackLip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
          <Surface
            surface={trackSurface}
            colorRoot={isMinimal ? value ? colorAccent : colorDark : colorRoot}
            colorLight={isMinimal ? value ? colorAccent : colorDark : colorLight}
            colorDark={isMinimal ? value ? colorAccent : colorDark : colorDark}
            lightFromDirection={lightFromDirection}
            pressed={true}
          />
          {/* Backlight glow beneath the thumb — clipped to the inset channel so
              the light stops at the track walls (no bleed over the lip/outside). */}
          <Group clip={trackSurface}>
            <Box box={onGlowRect} color={onGlow} opacity={onGlowOpacity}>
              <BlurMask blur={10} style="normal" />
            </Box>
            {offGlowColor ? (
              <Box box={offGlowRect} color={offGlowColor} opacity={offGlowOpacity}>
                <BlurMask blur={10} style="normal" />
              </Box>
            ) : null}
          </Group>
        </Canvas>

        {showLabels && !isMinimal ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-around',
                paddingHorizontal: 12,
              },
            ]}
            pointerEvents="none"
          >
            <Animated.View style={onLabelStyle}>
              <SoftText
                maxFontSizeMultiplier={1}
                style={{ fontSize: 10, fontWeight: '600' }}
              >
                ON
              </SoftText>
            </Animated.View>
            <Animated.View style={offLabelStyle}>
              <SoftText
                maxFontSizeMultiplier={1}
                style={{ fontSize: 10, fontWeight: '600' }}
              >
                OFF
              </SoftText>
            </Animated.View>
          </View>

        ) : (
          null
        )}
      </View>

      {/* Thumb */}
      <Animated.View
        onLayout={onThumbLayout}
        style={[
          {
            width: thumbCanvasWidth,
            height: THUMB_CANVAS_HEIGHT,
            position: 'absolute',
            top: (isMinimal ? MINIMAL_THUMB_INSET : THUMB_INSET) - (isMinimal ? MINIMAL_THUMB_TOTAL_INSET : THUMB_TOTAL_INSET),
          },
          animatedThumbStyle,
        ]}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          {isMinimal ? null : (
            <SmallOuterShadows
              lip={thumbLip}
              colorRoot={colorRoot}
              colorDark={colorDark}
              colorLight={colorLight}
              lightFromDirection={lightFromDirection}
            />
          )}
          {/* Gap ring renders in both variants so the minimal thumb stays distinguishable when off */}
          <Gap gap={thumbGap} colorGap={colorGap} />
          <Surface
            surface={thumbSurface}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
            pressed={false}
          />
          {isRectangular ? (
            <GripDots
              cx={THUMB_CANVAS_HEIGHT / 2}
              cy={THUMB_CANVAS_HEIGHT / 2}
              colorRoot={colorRoot}
              colorLight={colorLight}
              colorDark={colorDark}
              lightFromDirection={lightFromDirection}
            />
          ) : (
            <GripLines
              cx={thumbCanvasWidth / 2}
              cy={THUMB_CANVAS_HEIGHT / 2}
              orientation="horizontal"
              color={colorAccent}
              spacing={4}
            />
          )}
        </Canvas>
      </Animated.View>
    </Pressable>
  )
}

export default memo(SoftSwitch)
