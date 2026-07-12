import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

/**
 * Thin wrapper around `SoftSlider` that fixes `orientation="horizontal"`.
 * Fill grows from the left edge toward the thumb.
 *
 * @example
 * ```tsx
 * import { SoftHorizontalSlider } from 'react-native-soft-ui'
 *
 * <SoftHorizontalSlider
 *   value={volume}
 *   onValueChange={setVolume}
 *   min={0}
 *   max={100}
 *   accessibilityLabel='Volume'
 * />
 * ```
 */
const SoftHorizontalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="horizontal" />
}

export default memo(SoftHorizontalSlider)
