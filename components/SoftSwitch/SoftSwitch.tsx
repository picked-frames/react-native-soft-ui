import {
  BlurMask,
  Box,
  Canvas,
  rrect,
  Skia,
  useCanvasSize,
} from '@shopify/react-native-skia'
import { memo, useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import {
  GAP_WIDTH,
  LIP_WIDTH,
  SHADOW_OFFSET,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import Gap from '../art-components/Gap/Gap'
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
const THUMB_TOTAL_INSET = SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const MINIMAL_THUMB_TOTAL_INSET = LIP_WIDTH
const THUMB_CANVAS_HEIGHT = THUMB_HEIGHT + THUMB_TOTAL_INSET * 2
const THUMB_CANVAS_WIDTH = THUMB_WIDTH + THUMB_TOTAL_INSET * 2
const THUMB_OFF_POSITION = THUMB_INSET - THUMB_TOTAL_INSET
const THUMB_ON_POSITION = WIDTH - THUMB_WIDTH - THUMB_INSET - THUMB_TOTAL_INSET
const GLOW_EXTENT = THUMB_WIDTH * 0.9
const GLOW_START_Y = THUMB_INSET
const GLOW_HEIGHT = THUMB_HEIGHT

export interface SoftSwitchProps {
  value: boolean
  variant?: 'soft' | 'minimal'
  showLabels?: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
  accessibilityLabel: string
}

const SoftSwitch = ({
  value,
  onValueChange,
  disabled,
  variant = 'soft',
  showLabels = true,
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

  const { ref: trackRef, size: trackSize } = useCanvasSize()
  const {
    lip: trackLip,
    surface: trackSurface,
  } = useSoftLayers(trackSize, TRACK_RADIUS)

  // Thumb canvas with small shadows
  const { ref: thumbRef, size: thumbSize_ } = useCanvasSize()
  const {
    lip: thumbLip,
    gap: thumbGap,
    surface: thumbSurface,
  } = useSoftLayers(thumbSize_, THUMB_RADIUS, 'small')

  const translateX = useSharedValue(value ? THUMB_ON_POSITION : THUMB_OFF_POSITION)

  useEffect(() => {
    translateX.value = withTiming(value ? THUMB_ON_POSITION : THUMB_OFF_POSITION, {
      duration: 200,
    })
  }, [value, THUMB_ON_POSITION, THUMB_OFF_POSITION, translateX])

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  const glowOpacity = useDerivedValue(() =>
    value
      ? withTiming(0.7, { duration: 200 })
      : withTiming(0, { duration: 200 })
  )

  const glowRect = useDerivedValue(() => {
    const thumbCenterX = translateX.value + THUMB_TOTAL_INSET + THUMB_WIDTH / 2

    
    const glowStartX = thumbCenterX - GLOW_EXTENT
    const glowWidth = GLOW_EXTENT


    if (glowWidth <= 0 || GLOW_HEIGHT <= 0 || trackSize.width <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }

    return rrect(
      Skia.XYWHRect(glowStartX, GLOW_START_Y, glowWidth, GLOW_HEIGHT),
      THUMB_RADIUS,
      THUMB_RADIUS
    )
  })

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
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {/* Track */}
      <View
        style={{
          width: WIDTH,
          height: HEIGHT,
          position: 'absolute',
        }}
      >
        <Canvas
          ref={trackRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        >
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
          {/* Glow effect beneath thumb */}
          <Box box={glowRect} color={colorAccent} opacity={glowOpacity}>
            <BlurMask blur={6} style="normal" />
          </Box>
        </Canvas>

        {showLabels && !isMinimal ? (
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-around',
              paddingHorizontal: 12,
            }}
            pointerEvents="none"
          >
            <SoftText
              maxFontSizeMultiplier={1}
              style={{ fontSize: 10, fontWeight: '600' }}
            >
              OFF
            </SoftText>
            <SoftText
              maxFontSizeMultiplier={1}
              style={{ fontSize: 10, fontWeight: '600' }}
            >
              ON
            </SoftText>
          </View>

        ) : (
          null
        )}
      </View>

      {/* Thumb */}
      <Animated.View
        style={[
          {
            width: THUMB_CANVAS_WIDTH,
            height: THUMB_CANVAS_HEIGHT,
            position: 'absolute',
            top: (isMinimal ? MINIMAL_THUMB_INSET : THUMB_INSET) - (isMinimal ? MINIMAL_THUMB_TOTAL_INSET : THUMB_TOTAL_INSET),
          },
          animatedThumbStyle,
        ]}
      >
        <Canvas
          ref={thumbRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        >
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
          <GripLines
            cx={THUMB_CANVAS_WIDTH / 2}
            cy={THUMB_CANVAS_HEIGHT / 2}
            orientation="horizontal"
            color={colorAccent}
            spacing={4}
          />
        </Canvas>
      </Animated.View>
    </Pressable>
  )
}

export default memo(SoftSwitch)
