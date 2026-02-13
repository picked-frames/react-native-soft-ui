import SoftSlider from './SoftSlider'

export interface SoftVerticalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
}

const SoftVerticalSlider = (props: SoftVerticalSliderProps) => {
  return <SoftSlider {...props} variant="vertical" />
}

export default SoftVerticalSlider
