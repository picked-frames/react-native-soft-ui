import { Canvas } from '@shopify/react-native-skia'
import { memo, useMemo, useState } from 'react'
import {
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleSheet,
  View,
} from 'react-native'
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
import { useMeasuredSize } from '../../theming/hooks/useMeasuredSize'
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
  onPress: callerOnPress,
  onPressIn: callerOnPressIn,
  onPressOut: callerOnPressOut,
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
  const { size, onLayout } = useMeasuredSize()
  const { lip, gap, surface } = useSoftLayers(size, borderRadius)

  // Combined inset applied between the outer container and interactive content
  // (outer shadow + raised lip + gap ring).
  const CONTENT_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

  const customColors = useMemo(() => {
    if (!color) return null
    const colors = getColorsFromRootAndAccent(color, colorAccent)
    return colors
  }, [color, colorAccent])

  const pressedShared = useSharedValue(false)
  const [pressedState, setPressedState] = useState(false)

  const onPressIn = (e: GestureResponderEvent) => {
    setPressedState(true)
    pressedShared.value = true
    callerOnPressIn?.(e)
  }

  const onPressOut = (e: GestureResponderEvent) => {
    setPressedState(false)
    pressedShared.value = false
    callerOnPressOut?.(e)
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
      onLayout={onLayout}
      style={{
        width: fullWidth ? '100%' : width,
        height,
      }}
    >
      <Canvas
        style={[
          StyleSheet.absoluteFill,
          { display: disabled ? 'none' : 'flex' },
        ]}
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
          margin: CONTENT_INSET,
          width: fullWidth || !width ? undefined : width - CONTENT_INSET * 2,
          height: height ? height - CONTENT_INSET * 2 : undefined,
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: (borderRadius || CORNER_RADIUS) - LIP_WIDTH - GAP_WIDTH,
          overflow: 'hidden',
          backgroundColor: disabled ? colorLight.toString() : 'transparent',
          padding: 8,
        }}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={(e) => callerOnPress?.(e)}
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
