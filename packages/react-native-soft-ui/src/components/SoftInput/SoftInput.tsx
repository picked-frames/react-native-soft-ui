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

export interface SoftInputProps extends Omit<TextInputProps, 'style'> {
  height?: number
  fullWidth?: boolean
  width?: number
  borderRadius?: number
  accessibilityLabel?: string
}

/**
 * A neumorphic text field: the surface is inset (recessed, like a pressed
 * SoftButton) and the gap ring switches to the accent color while focused.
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
