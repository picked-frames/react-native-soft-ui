import OuterShadows, {
  type OuterShadowsProps,
} from '../OuterShadows/OuterShadows'

export type SmallOuterShadowsProps = Omit<OuterShadowsProps, 'variant'>

const SmallOuterShadows = (props: SmallOuterShadowsProps) => (
  <OuterShadows {...props} variant="small" />
)

export default SmallOuterShadows
