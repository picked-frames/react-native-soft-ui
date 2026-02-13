import SoftSlider from './SoftSlider'

export interface SoftSplitVerticalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
}

const SoftSplitVerticalSlider = (props: SoftSplitVerticalSliderProps) => {
  return <SoftSlider {...props} variant="split-vertical" />
}

export default SoftSplitVerticalSlider
