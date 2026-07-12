import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

/**
 * Thin wrapper around `SoftSlider` that fixes `orientation="vertical"`.
 * Fill grows from the bottom edge toward the thumb.
 *
 * @example
 * ```tsx
 * import { SoftVerticalSlider } from 'react-native-soft-ui'
 *
 * <SoftVerticalSlider
 *   value={volume}
 *   onValueChange={setVolume}
 *   min={0}
 *   max={100}
 *   accessibilityLabel='Volume'
 * />
 * ```
 */
const SoftVerticalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="vertical" />
}

export default memo(SoftVerticalSlider)
