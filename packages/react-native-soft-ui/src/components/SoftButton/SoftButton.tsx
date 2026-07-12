import { Canvas } from '@shopify/react-native-skia'
import { memo, useMemo, useState } from 'react'
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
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
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'
import LoadingProgress from './LoadingProgress'

export interface SoftButtonProps extends Omit<PressableProps, 'style'> {
  /** Accessible label read by screen readers. */
  accessibilityLabel?: string
  /** Identifier used to locate this button in tests. */
  testID?: string
  /** Fixed height in px. Omit to size to content. */
  height?: number
  /** Fixed width in px. Ignored when `fullWidth` is set. */
  width?: number
  /** Stretch to 100% of the parent's width, overriding `width`. */
  fullWidth?: boolean
  /** Custom root color (hex) overriding the theme's `colorRoot` for this button. */
  color?: string
  /** Shows an animated pulsing glow in the gap and marks the button as busy. */
  pulse?: boolean
  /** Dims the button and blocks presses. @default false */
  disabled?: boolean
  /** Corner radius in px. @default CORNER_RADIUS (12) */
  borderRadius?: number
  children: React.ReactNode
}

/**
 * Neumorphic pressable button with carved-surface shading that reacts to the
 * theme's light direction, plus a pressed-scale animation. Use for primary
 * and secondary actions anywhere a raised, tactile control fits the UI.
 *
 * @example
 * ```tsx
 * import { SoftButton, SoftText } from 'react-native-soft-ui'
 *
 * const SubmitButton = () => (
 *   <SoftButton onPress={() => {}} accessibilityLabel="Submit">
 *     <SoftText>Submit</SoftText>
 *   </SoftButton>
 * )
 * ```
 */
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
        {pulse && <LoadingProgress gap={gap} colorAccent={colorAccent} />}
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
