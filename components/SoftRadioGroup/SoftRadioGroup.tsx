import { ReactElement, ReactNode, Children, cloneElement, isValidElement, memo } from 'react'
import { View, ViewStyle } from 'react-native'
import SoftRadioButton, { SoftRadioButtonProps } from '../SoftRadioButton/SoftRadioButton'

export interface SoftRadioGroupProps {
  value: string | number
  onValueChange?: (value: string | number) => void
  children: ReactNode
  direction?: 'row' | 'column'
  gap?: number
  disabled?: boolean
  style?: ViewStyle
}

const SoftRadioGroup = ({
  value,
  onValueChange,
  children,
  direction = 'column',
  gap = 12,
  disabled,
  style,
}: SoftRadioGroupProps) => {
  // Recursively inject props into SoftRadioButton components
  const injectProps = (child: ReactNode): ReactNode => {
    if (!isValidElement(child)) {
      return child
    }

    // Only treat a child as a radio when it is an actual SoftRadioButton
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

    // Recurse into non-radio wrapper elements to find nested radios
    const childProps = child.props as { children?: ReactNode }
    if (childProps && childProps.children) {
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
