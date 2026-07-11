import OuterShadows, { OuterShadowsProps } from '../OuterShadows/OuterShadows'

export type SmallOuterShadowsProps = Omit<OuterShadowsProps, 'variant'>

/**
 * Outer drop shadows for small controls — thin wrapper over `OuterShadows` with
 * the tighter `small` tier set. Kept as its own component so call sites read
 * clearly (and existing imports keep working).
 */
const SmallOuterShadows = (props: SmallOuterShadowsProps) => (
  <OuterShadows {...props} variant="small" />
)

export default SmallOuterShadows
