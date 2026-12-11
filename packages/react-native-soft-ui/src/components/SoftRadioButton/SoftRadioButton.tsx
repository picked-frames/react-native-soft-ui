import { memo, useMemo } from 'react'
import { Pressable } from 'react-native'
import { Canvas, Circle, useCanvasSize } from 'react-native-skia'
import { MIN_TOUCH_TARGET } from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import {
  getColorsFromRootAndAccent,
  getMinimallyCompliant,
} from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'

const RADIO_SIZE = 32
const RADIO_RADIUS = RADIO_SIZE / 2
const INNER_CIRCLE_RADIUS = 4

/**
 * Props for {@link SoftRadioButton}. When used inside a
 * {@link SoftRadioGroup}, `selected`, `onValueChange`, and `disabled` are
 * injected automatically and don't need to be set manually.
 */
export interface SoftRadioButtonProps {
  /** Whether this radio is the selected one. @default false */
  selected?: boolean
  /** Called with this radio's `value` when it's pressed. */
  onValueChange?: (value: string | number) => void
  /** Disables selection and dims the radio. */
  disabled?: boolean
  /** Value identifying this radio within its group. */
  value: string | number
  /** Accessible label for screen readers. Required. */
  accessibilityLabel: string
}

/**
 * Single soft-UI radio button with a neumorphic recessed surface and
 * accent-colored inner dot when selected. Typically used as a child of
 * {@link SoftRadioGroup}, which manages selection state for you.
 *
 * @example
 * ```tsx
 * import { SoftRadioButton } from 'react-native-soft-ui'
 *
 * <SoftRadioButton
 *   value="small"
 *   selected={size === 'small'}
 *   onValueChange={setSize}
 *   accessibilityLabel="Small"
 * />
 * ```
 */
const SoftRadioButton = ({
  selected = false,
  onValueChange,
  disabled,
  value,
  accessibilityLabel,
}: SoftRadioButtonProps) => {
  const {
    colorFont,
    colorRoot,
    colorGap,
    colorLight,
    colorDark,
    lightFromDirection,
    colorAccent,
  } = useSoftTheme()

  const { size, onLayout } = useCanvasSize()
  const { lip, gap, surface } = useSoftLayers(size, RADIO_RADIUS, 'small')

  const customColors = useMemo(() => {
    if (!selected) return null
    return getColorsFromRootAndAccent(colorAccent, colorAccent)
  }, [selected, colorAccent])

  const handlePress = () => {
    if (disabled) return
    onValueChange?.(value)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      hitSlop={(MIN_TOUCH_TARGET - RADIO_SIZE) / 2}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: RADIO_SIZE,
        height: RADIO_SIZE,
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
        {selected && (
          <Circle
            cx={RADIO_SIZE / 2}
            cy={RADIO_SIZE / 2}
            r={INNER_CIRCLE_RADIUS}
            color={getMinimallyCompliant(colorFont, colorAccent)}
          />
        )}
      </Canvas>
    </Pressable>
  )
}

export default memo(SoftRadioButton)
