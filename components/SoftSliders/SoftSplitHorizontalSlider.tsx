import SoftSlider from './SoftSlider'

export interface SoftSplitHorizontalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  thumbVariant?: 'default' | 'long'
  disabled?: boolean
  accessibilityLabel: string
}

const SoftSplitHorizontalSlider = (props: SoftSplitHorizontalSliderProps) => {
  return <SoftSlider {...props} orientation="horizontal" split />
}

export default SoftSplitHorizontalSlider
