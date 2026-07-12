import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

const SoftVerticalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="vertical" />
}

export default memo(SoftVerticalSlider)
