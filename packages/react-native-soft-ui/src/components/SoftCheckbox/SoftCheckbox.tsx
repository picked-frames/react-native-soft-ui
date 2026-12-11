import { Ionicons } from '@expo/vector-icons'
import { memo, useMemo } from 'react'
import { Pressable, View } from 'react-native'
import { Canvas, useCanvasSize } from 'react-native-skia'
import {
  GAP_WIDTH,
  LIP_WIDTH,
  MIN_TOUCH_TARGET,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import {
  getColorsFromRootAndAccent,
  getMinimallyCompliant,
} from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

const CHECKBOX_SIZE = 32
const CORNER_RADIUS = 8

/** Props for {@link SoftCheckbox}. */
export interface SoftCheckboxProps {
  /** Whether the checkbox is checked. */
  checked: boolean
  /** Called with the new checked state when the checkbox is pressed. */
  onValueChange?: (checked: boolean) => void
  /** Disables toggling and dims the checkbox. */
  disabled?: boolean
  /** Accessible label for screen readers. Required. */
  accessibilityLabel: string
}

/**
 * Soft-UI checkbox with a neumorphic recessed surface and accent-colored
 * checkmark. Use for standalone boolean choices, e.g. "I agree to terms".
 *
 * @example
 * ```tsx
 * import { SoftCheckbox } from 'react-native-soft-ui'
 *
 * <SoftCheckbox
 *   checked={agreed}
 *   onValueChange={setAgreed}
 *   accessibilityLabel="I agree to the terms"
 * />
 * ```
 */
const SoftCheckbox = ({
  checked,
  onValueChange,
  disabled,
  accessibilityLabel,
}: SoftCheckboxProps) => {
  const {
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
    colorFont,
  } = useSoftTheme()

  const { size, onLayout } = useCanvasSize()
  const { lip, gap, surface } = useSoftLayers(size, CORNER_RADIUS, 'small')

  const customColors = useMemo(() => {
    if (!checked) return null
    return getColorsFromRootAndAccent(colorAccent, colorAccent)
  }, [checked, colorAccent])

  const handlePress = () => {
    if (disabled) return
    onValueChange?.(!checked)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={(MIN_TOUCH_TARGET - CHECKBOX_SIZE) / 2}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: CHECKBOX_SIZE,
        height: CHECKBOX_SIZE,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <Canvas
        onLayout={onLayout}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        <SmallOuterShadows
          lip={lip}
          colorRoot={colorRoot}
          colorDark={colorDark}
          colorLight={colorLight}
          lightFromDirection={lightFromDirection}
        />
        <Gap gap={gap} colorGap={colorGap} />
        <Surface
          surface={surface}
          colorRoot={customColors?.colorRoot || colorRoot}
          colorLight={customColors?.colorLight || colorLight}
          colorDark={customColors?.colorDark || colorDark}
          lightFromDirection={lightFromDirection}
          pressed={false}
        />
      </Canvas>
      {checked && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: 'center',
            alignItems: 'center',
            margin: SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH,
          }}
          pointerEvents="none"
        >
          <Ionicons
            name="checkmark"
            size={16}
            color={getMinimallyCompliant(colorFont, colorAccent)}
          />
        </View>
      )}
    </Pressable>
  )
}

export default memo(SoftCheckbox)
