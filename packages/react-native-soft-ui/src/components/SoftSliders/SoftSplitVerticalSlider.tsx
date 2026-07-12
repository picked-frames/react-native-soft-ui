import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

const SoftSplitVerticalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="vertical" split />
}

export default memo(SoftSplitVerticalSlider)
