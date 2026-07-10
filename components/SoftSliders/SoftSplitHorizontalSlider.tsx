import { memo } from 'react'
import SoftSlider, { SoftSliderPublicProps } from './SoftSlider'

const SoftSplitHorizontalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="horizontal" split />
}

export default memo(SoftSplitHorizontalSlider)
