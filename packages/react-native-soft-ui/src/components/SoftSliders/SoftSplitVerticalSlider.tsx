import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

/**
 * Thin wrapper around `SoftSlider` that fixes `orientation="vertical"` and
 * `split`. Fill grows outward from the track's vertical midpoint toward the
 * thumb, useful for balance-style controls centered on a midpoint value.
 *
 * @example
 * ```tsx
 * import { SoftSplitVerticalSlider } from 'react-native-soft-ui'
 *
 * <SoftSplitVerticalSlider
 *   value={balance}
 *   onValueChange={setBalance}
 *   min={-1}
 *   max={1}
 *   accessibilityLabel='Balance'
 * />
 * ```
 */
const SoftSplitVerticalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="vertical" split />
}

export default memo(SoftSplitVerticalSlider)
