import SoftSlider from './SoftSlider'

export interface SoftSplitVerticalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  thumbVariant?: 'default' | 'long'
  disabled?: boolean
  accessibilityLabel: string
}

const SoftSplitVerticalSlider = (props: SoftSplitVerticalSliderProps) => {
  return <SoftSlider {...props} orientation="vertical" split />
}

export default SoftSplitVerticalSlider
