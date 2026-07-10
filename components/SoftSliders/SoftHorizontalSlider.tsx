import { memo } from 'react'
import SoftSlider, { SoftSliderPublicProps } from './SoftSlider'

const SoftHorizontalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="horizontal" />
}

export default memo(SoftHorizontalSlider)
