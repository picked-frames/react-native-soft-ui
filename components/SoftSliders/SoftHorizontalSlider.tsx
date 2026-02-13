import SoftSlider from './SoftSlider'

export interface SoftHorizontalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
}

const SoftHorizontalSlider = (props: SoftHorizontalSliderProps) => {
  return <SoftSlider {...props} variant="horizontal" />
}

export default SoftHorizontalSlider
