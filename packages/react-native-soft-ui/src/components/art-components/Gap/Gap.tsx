import { Box, type Color, type SkRRect } from '@shopify/react-native-skia'
import type { DerivedValue } from 'react-native-reanimated'

export interface GapProps {
  gap: DerivedValue<SkRRect>
  colorGap: Color
}

const Gap = ({ gap, colorGap }: GapProps) => {
  return <Box box={gap} color={colorGap} />
}

export default Gap
