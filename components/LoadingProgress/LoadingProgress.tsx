import {
  BlurMask,
  Color,
  DashPathEffect,
  Path,
  Skia,
  SkRRect,
} from '@shopify/react-native-skia'
import { DerivedValue, useDerivedValue } from 'react-native-reanimated'
import { GAP_WIDTH } from '../../constants'

export interface LoadingProgressProps {
  gap: DerivedValue<SkRRect>
  progress: DerivedValue<number>
  colorAccent: Color
}

const LoadingProgress = ({
  gap,
  progress,
  colorAccent,
}: LoadingProgressProps) => {
  // Create path from the gap
  const fullPath = useDerivedValue(() => {
    const path = Skia.Path.Make()
    path.addRRect(gap.value)
    return path
  })

  // Calculate the perimeter length
  const pathLength = useDerivedValue(() => {
    const { rect, rx } = gap.value
    const w = rect.width
    const h = rect.height
    // Approximate perimeter: straight edges + corner arcs
    const straightEdges = 2 * (w + h) - 8 * rx
    const cornerArcs = 2 * Math.PI * rx
    return straightEdges + cornerArcs
  })

  // Create a fixed-length dash that moves around via phase
  const segmentLength = 0.5 // 25% of the path

  const dashInterval = useDerivedValue(() => {
    const total = pathLength.value
    const dashLength = total * segmentLength
    // [dash, gap] - dash is 25%, gap is the rest
    return [dashLength, total - dashLength]
  })

  const phase = useDerivedValue(() => {
    // Move the dash around by animating the phase
    // Negative phase moves the dash forward
    return -pathLength.value * progress.value
  })

  return (
    <>
      {/* Glow layer - blurred */}
      <Path
        path={fullPath}
        color={colorAccent}
        style="stroke"
        strokeWidth={GAP_WIDTH * 2}
        strokeCap={'round'}
        strokeJoin={'round'}
        opacity={0.3}
      >
        <DashPathEffect intervals={dashInterval} phase={phase} />
        <BlurMask blur={2} style="normal" />
      </Path>

      {/* Main stroke */}
      <Path
        path={fullPath}
        color={colorAccent}
        style="stroke"
        strokeWidth={GAP_WIDTH}
        strokeCap={'round'}
        strokeJoin={'round'}
      >
        <DashPathEffect intervals={dashInterval} phase={phase} />
      </Path>
    </>
  )
}

export default LoadingProgress
