import { BlurMask, Box, Canvas, rrect, Skia, useCanvasSize } from '@shopify/react-native-skia'
import { memo, useEffect } from 'react'
import { Pressable, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { GAP_WIDTH, LIP_WIDTH, SHADOW_OFFSET, SMALL_SHADOW_OFFSET } from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSmallSoftLayers } from '../../theming/hooks/useSmallSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import Gap from '../art-components/Gap/Gap'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'
import SoftText from '../SoftText/SoftText'

const HEIGHT = 60
const WIDTH = 120

export interface SoftSwitchProps {
  value: boolean
  onValueChange?: (value: boolean) => void
  disabled?: boolean
}

const SoftSwitch = ({
  value,
  onValueChange,
  disabled,
}: SoftSwitchProps) => {
  const {
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()

  const trackRadius = HEIGHT / 2
  
  // Calculate thumb dimensions with proper spacing
  // Track visual inset: SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
  // Additional spacing between track and thumb: GAP_WIDTH
  const trackInset = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
  const thumbInset = trackInset + (GAP_WIDTH + LIP_WIDTH + SMALL_SHADOW_OFFSET)
  const thumbHeight = HEIGHT - thumbInset * 2
  const thumbWidth = thumbHeight * 1.5
  const thumbRadius = trackRadius
  
  // Thumb needs its own smaller shadow offset
  const thumbTotalInset = SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
  const thumbCanvasHeight = thumbHeight + thumbTotalInset * 2
  const thumbCanvasWidth = thumbWidth + thumbTotalInset * 2

  // Track canvas
  const { ref: trackRef, size: trackSize } = useCanvasSize()
  const { lip: trackLip, gap: trackGap, surface: trackSurface } = useSoftLayers(trackSize, trackRadius)

  // Thumb canvas with small shadows
  const { ref: thumbRef, size: thumbSize_ } = useCanvasSize()
  const {
    lip: thumbLip,
    gap: thumbGap,
    surface: thumbSurface,
  } = useSmallSoftLayers(thumbSize_, thumbRadius)

  // Animated thumb position
  // The canvas is larger than the visual thumb due to shadow offset
  // Off position: thumbInset - thumbTotalInset (to position the visual thumb at thumbInset)
  // On position: WIDTH - thumbWidth - thumbInset - thumbTotalInset
  const thumbOffPosition = thumbInset - thumbTotalInset
  const thumbOnPosition = WIDTH - thumbWidth - thumbInset - thumbTotalInset
  
  const translateX = useSharedValue(value ? thumbOnPosition : thumbOffPosition)

  useEffect(() => {
    translateX.value = withTiming(
      value ? thumbOnPosition : thumbOffPosition,
      {
        duration: 200,
      }
    )
  }, [value, thumbOnPosition, thumbOffPosition, translateX])

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  const glowOpacity = useDerivedValue(() => 
    value ? withTiming(0.7, { duration: 200 }) : withTiming(0, { duration: 200 })
  )

  const glowRect = useDerivedValue(() => {
    const thumbCenterX = translateX.value + thumbTotalInset + thumbWidth / 2
    
    const glowExtent = thumbWidth * 0.9
    const glowStartX = thumbCenterX - glowExtent
    const glowWidth = glowExtent
    const glowStartY = thumbInset
    const glowHeight = thumbHeight
    
    if (glowWidth <= 0 || glowHeight <= 0 || trackSize.width <= 0) {
      return rrect(Skia.XYWHRect(0, 0, 0, 0), 0, 0)
    }
    
    return rrect(
      Skia.XYWHRect(glowStartX, glowStartY, glowWidth, glowHeight),
      thumbRadius,
      thumbRadius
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
          <Surface
            surface={trackSurface}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
            pressed={true}
          />
          {/* Glow effect beneath thumb */}
          <Box box={glowRect} color={colorAccent} opacity={glowOpacity}>
            <BlurMask blur={6} style="normal" />
          </Box>
        </Canvas>

        {/* Text labels */}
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
          <SoftText maxFontSizeMultiplier={1} style={{ fontSize: 14, fontWeight: '600' }}>
            ON
          </SoftText>
          <SoftText maxFontSizeMultiplier={1} style={{ fontSize: 14, fontWeight: '600' }}>
            OFF
          </SoftText>
        </View>
      </View>

      {/* Thumb */}
      <Animated.View
        style={[
          {
            width: thumbCanvasWidth,
            height: thumbCanvasHeight,
            position: 'absolute',
            top: thumbInset - thumbTotalInset,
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
          <SmallOuterShadows
            lip={thumbLip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
          <Gap gap={thumbGap} colorGap={colorGap} />
          <Surface
            surface={thumbSurface}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
            pressed={false}
          />
        </Canvas>
      </Animated.View>
    </Pressable>
  )
}

export default memo(SoftSwitch)
