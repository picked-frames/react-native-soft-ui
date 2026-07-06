import SoftSlider from './SoftSlider'

export interface SoftVerticalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  thumbVariant?: 'default' | 'long'
  disabled?: boolean
  accessibilityLabel: string
}

const SoftVerticalSlider = (props: SoftVerticalSliderProps) => {
  return <SoftSlider {...props} orientation="vertical" />
}

export default SoftVerticalSlider
