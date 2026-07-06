import { ReactElement, ReactNode, Children, cloneElement, isValidElement } from 'react'
import { View, ViewStyle } from 'react-native'
import { SoftRadioButtonProps } from '../SoftRadioButton/SoftRadioButton'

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

    // Check if this is a SoftRadioButton by checking for the value prop
    const childProps = child.props as any
    if (childProps && 'value' in childProps && typeof childProps.value !== 'undefined') {
      const radioProps = childProps as SoftRadioButtonProps
      return cloneElement(child as ReactElement<SoftRadioButtonProps>, {
        selected: radioProps.value === value,
        onPress: () => {
          if (!disabled && !radioProps.disabled) {
            onValueChange?.(radioProps.value)
          }
        },
        disabled: disabled || radioProps.disabled,
      })
    }

    // If it has children, recursively process them
    if (childProps && childProps.children) {
      return cloneElement(child as ReactElement<any>, {
        ...childProps,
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

export default SoftRadioGroup
