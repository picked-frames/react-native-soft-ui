import { Canvas } from '@shopify/react-native-skia'
import { useState } from 'react'
import {
  type LayoutChangeEvent,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native'
import {
  CORNER_RADIUS,
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import Surface from '../art-components/Surface/Surface'

const INPUT_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

/** Props for {@link SoftInput}. Extends `TextInputProps` (minus `style`). */
export interface SoftInputProps extends Omit<TextInputProps, 'style'> {
  /** Height of the input in px. @default 52 */
  height?: number
  /** Stretches the input to 100% of the parent's width. @default true */
  fullWidth?: boolean
  /** Fixed width in px. Only applied when `fullWidth` is `false`. */
  width?: number
  /** Corner radius in px. @default 12 */
  borderRadius?: number
  /** Accessible label for screen readers. */
  accessibilityLabel?: string
}

/**
 * Soft-UI text input with a recessed, neumorphic surface. Drop-in replacement
 * for React Native's `TextInput` wherever a themed single- or multi-line
 * text field is needed.
 *
 * @example
 * ```tsx
 * import { SoftInput } from 'react-native-soft-ui'
 *
 * <SoftInput
 *   placeholder="Email"
 *   value={email}
 *   onChangeText={setEmail}
 *   accessibilityLabel="Email"
 * />
 * ```
 */
const SoftInput = ({
  height = 52,
  fullWidth = true,
  width,
  borderRadius = CORNER_RADIUS,
  accessibilityLabel,
  onFocus,
  onBlur,
  ...textInputProps
}: SoftInputProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    colorGap,
    colorFont,
    colorAccent,
    lightFromDirection,
  } = useSoftTheme()

  const [size, setSize] = useState({ width: 0, height: 0 })
  const [focused, setFocused] = useState(false)
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })

  const { gap, surface } = useSoftLayers(size, borderRadius)

  const disabled = textInputProps.editable === false

  return (
    <View
      onLayout={onLayout}
      style={{
        width: fullWidth ? '100%' : width,
        height,
        opacity: disabled ? DISABLED_OPACITY : 1,
      }}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        <Gap gap={gap} colorGap={focused ? colorAccent : colorGap} />
        <Surface
          surface={surface}
          pressed
          colorRoot={colorRoot}
          colorLight={colorLight}
          colorDark={colorDark}
          lightFromDirection={lightFromDirection}
        />
      </Canvas>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        placeholderTextColor={withOpacity(colorFont, 0.4)}
        onFocus={(e) => {
          setFocused(true)
          onFocus?.(e)
        }}
        onBlur={(e) => {
          setFocused(false)
          onBlur?.(e)
        }}
        style={{
          position: 'absolute',
          top: INPUT_INSET,
          left: INPUT_INSET,
          right: INPUT_INSET,
          bottom: INPUT_INSET,
          color: colorFont.toString(),
          fontSize: 16,
          paddingVertical: 0,
          paddingHorizontal: 12,
        }}
        {...textInputProps}
      />
    </View>
  )
}

export default SoftInput
