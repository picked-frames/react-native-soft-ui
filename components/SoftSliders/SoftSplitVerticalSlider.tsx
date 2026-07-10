import { memo } from 'react'
import SoftSlider, { SoftSliderPublicProps } from './SoftSlider'

const SoftSplitVerticalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="vertical" split />
}

export default memo(SoftSplitVerticalSlider)
