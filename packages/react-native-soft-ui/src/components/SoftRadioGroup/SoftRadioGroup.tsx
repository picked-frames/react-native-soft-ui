import {
  Children,
  cloneElement,
  isValidElement,
  memo,
  type ReactElement,
  type ReactNode,
} from 'react'
import { View, type ViewStyle } from 'react-native'
import SoftRadioButton, {
  type SoftRadioButtonProps,
} from '../SoftRadioButton/SoftRadioButton'

/** Props for {@link SoftRadioGroup}. */
export interface SoftRadioGroupProps {
  /** Value of the currently selected radio, matched against each child's `value`. */
  value: string | number
  /** Called with a radio's `value` when it's selected. */
  onValueChange?: (value: string | number) => void
  /**
   * {@link SoftRadioButton} elements to manage. Can be nested inside other
   * elements (e.g. wrapped in `View`s for layout) — the group searches
   * children recursively and injects `selected`/`onValueChange`/`disabled`
   * into any `SoftRadioButton` it finds.
   */
  children: ReactNode
  /** Layout direction of the radio buttons. @default 'column' */
  direction?: 'row' | 'column'
  /** Gap between radio buttons in px. @default 12 */
  gap?: number
  /** Disables every radio button in the group. */
  disabled?: boolean
  /** Extra style applied to the group's container `View`. */
  style?: ViewStyle
}

/**
 * Manages selection for a set of {@link SoftRadioButton} children, injecting
 * `selected`, `onValueChange`, and `disabled` into each one automatically.
 * Use whenever you need mutually-exclusive selection from several radios.
 *
 * @example
 * ```tsx
 * import { SoftRadioGroup, SoftRadioButton } from 'react-native-soft-ui'
 *
 * <SoftRadioGroup value={size} onValueChange={setSize}>
 *   <SoftRadioButton value="sm" accessibilityLabel="Small" />
 *   <SoftRadioButton value="md" accessibilityLabel="Medium" />
 *   <SoftRadioButton value="lg" accessibilityLabel="Large" />
 * </SoftRadioGroup>
 * ```
 */
const SoftRadioGroup = ({
  value,
  onValueChange,
  children,
  direction = 'column',
  gap = 12,
  disabled,
  style,
}: SoftRadioGroupProps) => {
  const injectProps = (child: ReactNode): ReactNode => {
    if (!isValidElement(child)) {
      return child
    }

    if (child.type === SoftRadioButton) {
      const radio = child as ReactElement<SoftRadioButtonProps>
      const childValue = radio.props.value
      const childDisabled = disabled || radio.props.disabled
      const injected: Partial<SoftRadioButtonProps> = {
        selected: childValue === value,
        onValueChange: () => {
          if (!childDisabled) {
            onValueChange?.(childValue)
          }
        },
        disabled: childDisabled,
      }
      return cloneElement(radio, injected)
    }

    const childProps = child.props as { children?: ReactNode }
    if (childProps?.children) {
      return cloneElement(child as ReactElement<{ children?: ReactNode }>, {
        children: Children.map(childProps.children, injectProps),
      })
    }

    return child
  }

  return (
    <View
      accessibilityRole="radiogroup"
      style={[
        {
          flexDirection: direction,
          gap,
        },
        style,
      ]}
    >
      {Children.map(children, injectProps)}
    </View>
  )
}

export default memo(SoftRadioGroup)
