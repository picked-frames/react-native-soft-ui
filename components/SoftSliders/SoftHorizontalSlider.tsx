import SoftSlider from './SoftSlider'

export interface SoftHorizontalSliderProps {
  value?: number
  onValueChange?: (value: number) => void
  min?: number
  max?: number
  thumbVariant?: 'default' | 'long'
  disabled?: boolean
  accessibilityLabel: string
}

const SoftHorizontalSlider = (props: SoftHorizontalSliderProps) => {
  return <SoftSlider {...props} orientation="horizontal" />
}

export default SoftHorizontalSlider
