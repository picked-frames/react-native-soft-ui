import { Canvas, Color, useCanvasSize } from '@shopify/react-native-skia'
import { useEffect, useMemo, useState } from 'react'
import { Pressable, PressableProps, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import {
  CORNER_RADIUS,
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  PRESSED_OPACITY,
  PRESSED_SCALE,
  SHADOW_OFFSET,
} from '../../constants'
import { useSoftTheme } from '../../contexts/SoftThemeProvider'
import { useSoftLayers } from '../../hooks/useSoftLayers'
import { getBaseColorsFromRootColor } from '../../util/colors'
import Gap from '../Gap/Gap'
import LoadingProgress from '../LoadingProgress/LoadingProgress'
import OuterShadows from '../OuterShadows/OuterShadows'
import Surface from '../Surface/Surface'

export interface SoftButtonProps extends Omit<PressableProps, 'style'> {
  accessibilityLabel: string
  testID?: string
  height?: number
  width?: number
  fullWidth?: boolean
  color?: Color
  loading?: boolean
  disabled?: boolean
  cornerRadius?: number
  children: React.ReactNode
}

const SoftButton = ({
  accessibilityLabel,
  testID,
  onPress,
  loading,
  disabled,
  color,
  height,
  width,
  fullWidth,
  cornerRadius,
  children,
  ...pressableProps
}: SoftButtonProps) => {
  const {
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorPositiveAccent,
  } = useSoftTheme()
  const { ref, size } = useCanvasSize()
  const { lip, gap, surface } = useSoftLayers(size, cornerRadius)

  const customColors = useMemo(() => {
    if (!color) return null
    const colors = getBaseColorsFromRootColor(color)
    console.log('customColors', JSON.stringify(colors))
    return colors
  }, [color])

  const pressedShared = useSharedValue(false)
  const [pressedState, setPressedState] = useState(false)

  // Loading animation
  const loadingProgress = useSharedValue(0)

  useEffect(() => {
    if (loading) {
      // Animate to a large number to avoid visible resets
      loadingProgress.value = 0
      loadingProgress.value = withRepeat(
        withTiming(100, { duration: 200000, easing: Easing.linear }),
        -1,
        false
      )
    } else {
      loadingProgress.value = withTiming(0, { duration: 300 })
    }
  }, [loading, loadingProgress])

  // Use modulo to keep progress in 0-1 range for the phase calculation
  const progressDerived = useDerivedValue(() => loadingProgress.value % 1)

  const onPressIn = (e) => {
    if (loading) return
    setPressedState(true)
    pressedShared.value = true
    onPress?.(e)
  }

  const onPressOut = () => {
    setPressedState(false)
    pressedShared.value = false
  }

  const animatedStyle = useAnimatedStyle(() => {
    if (disabled) {
      return {
        transform: [{ scale: 1 }],
        opacity: DISABLED_OPACITY,
      }
    }

    return {
      transform: [
        {
          scale: pressedShared.value ? PRESSED_SCALE : 1,
        },
      ],
      opacity: pressedShared.value ? PRESSED_OPACITY : 1,
    }
  }, [pressedShared, disabled])

  return (
    <View
      style={{
        width: fullWidth ? '100%' : width,
        height,
      }}
    >
      <Canvas
        ref={ref}
        style={{
          display: disabled ? 'none' : 'flex',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        <OuterShadows
          lip={lip}
          colorRoot={colorRoot}
          colorDark={colorDark}
          colorLight={colorLight}
          lightFromDirection={lightFromDirection}
        />
        <Gap gap={gap} colorGap={customColors?.colorGap || colorGap} />
        {loading && (
          <LoadingProgress
            gap={gap}
            progress={progressDerived}
            colorAccent={colorPositiveAccent}
          />
        )}
        <Surface
          surface={surface}
          colorRoot={customColors?.colorRoot || colorRoot}
          colorLight={customColors?.colorLight || colorLight}
          colorDark={customColors?.colorDark || colorDark}
          lightFromDirection={lightFromDirection}
          pressed={pressedState || loading}
        />
      </Canvas>
      <Pressable
        style={{
          padding: 16,
          margin: SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH,
          width:
            fullWidth || !width
              ? undefined
              : width - (SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH) * 2,
          height: height
            ? height - (SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH) * 2
            : undefined,
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: (cornerRadius || CORNER_RADIUS) - LIP_WIDTH - GAP_WIDTH,
          overflow: 'hidden',
          backgroundColor: disabled ? colorLight.toString() : 'transparent',
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled}
        accessibilityLabel={accessibilityLabel}
        testID={testID}
        {...pressableProps}
      >
        <Animated.View
          style={[
            { justifyContent: 'center', alignItems: 'center' },
            animatedStyle,
          ]}
        >
          {children}
        </Animated.View>
      </Pressable>
    </View>
  )
}

export default SoftButton
