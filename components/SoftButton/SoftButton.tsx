import { Canvas, useCanvasSize } from '@shopify/react-native-skia'
import { memo, useMemo, useState } from 'react'
import { GestureResponderEvent, Pressable, PressableProps, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'
import {
  CORNER_RADIUS,
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  PRESSED_OPACITY,
  PRESSED_SCALE,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { getColorsFromRootAndAccent } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import LoadingProgress from './LoadingProgress'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'

export interface SoftButtonProps extends Omit<PressableProps, 'style'> {
  accessibilityLabel?: string
  testID?: string
  height?: number
  width?: number
  fullWidth?: boolean
  color?: string
  pulse?: boolean
  disabled?: boolean
  borderRadius?: number
  children: React.ReactNode
}

const SoftButton = ({
  accessibilityLabel,
  testID,
  onPress,
  pulse,
  disabled,
  color,
  height,
  width,
  fullWidth,
  borderRadius,
  children,
  ...pressableProps
}: SoftButtonProps) => {
  const {
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()
  const { ref, size } = useCanvasSize()
  const { lip, gap, surface } = useSoftLayers(size, borderRadius)

  const customColors = useMemo(() => {
    if (!color) return null
    const colors = getColorsFromRootAndAccent(color, colorAccent)
    return colors
  }, [color, colorAccent])

  const pressedShared = useSharedValue(false)
  const [pressedState, setPressedState] = useState(false)

  const onPressIn = () => {
    setPressedState(true)
    pressedShared.value = true
  }

  const onPressOut = (e: GestureResponderEvent) => {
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
        {pulse && (
          <LoadingProgress
            gap={gap}
            colorAccent={colorAccent}
          />
        )}
        <Surface
          surface={surface}
          colorRoot={customColors?.colorRoot || colorRoot}
          colorLight={customColors?.colorLight || colorLight}
          colorDark={customColors?.colorDark || colorDark}
          lightFromDirection={lightFromDirection}
          pressed={disabled || pressedState}
        />
      </Canvas>
      <Pressable
        style={{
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
          borderRadius: (borderRadius || CORNER_RADIUS) - LIP_WIDTH - GAP_WIDTH,
          overflow: 'hidden',
          backgroundColor: disabled ? colorLight.toString() : 'transparent',
          padding: 8,
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={(e) => onPress?.(e)}
        disabled={disabled}
        aria-disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: !!disabled, busy: !!pulse }}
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

export default memo(SoftButton)
