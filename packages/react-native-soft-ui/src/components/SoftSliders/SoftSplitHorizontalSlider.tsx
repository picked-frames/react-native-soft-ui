import { memo } from 'react'
import SoftSlider, { type SoftSliderPublicProps } from './SoftSlider'

/**
 * Thin wrapper around `SoftSlider` that fixes `orientation="horizontal"` and
 * `split`. Fill grows outward from the track's horizontal midpoint toward the
 * thumb, useful for balance-style controls centered on a midpoint value.
 *
 * @example
 * ```tsx
 * import { SoftSplitHorizontalSlider } from 'react-native-soft-ui'
 *
 * <SoftSplitHorizontalSlider
 *   value={balance}
 *   onValueChange={setBalance}
 *   min={-1}
 *   max={1}
 *   accessibilityLabel='Balance'
 * />
 * ```
 */
const SoftSplitHorizontalSlider = (props: SoftSliderPublicProps) => {
  return <SoftSlider {...props} orientation="horizontal" split />
}

export default memo(SoftSplitHorizontalSlider)
