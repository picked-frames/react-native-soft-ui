import { Box, rrect, Skia } from '@shopify/react-native-skia'

const DEFAULT_THICKNESS = 1.5
const DEFAULT_SPACING = 6
const DEFAULT_LENGTH = 9

export interface GripLinesProps {
  cx: number
  cy: number
  orientation: 'vertical' | 'horizontal'
  color: string
  thickness?: number
  spacing?: number
  length?: number
}

const GripLines = ({
  cx,
  cy,
  orientation,
  color,
  thickness = DEFAULT_THICKNESS,
  spacing = DEFAULT_SPACING,
  length = DEFAULT_LENGTH,
}: GripLinesProps) => {
  const isVertical = orientation === 'vertical'

  return (
    <>
      {[-1, 0, 1].map((i) => {
        const x = isVertical
          ? cx - length / 2
          : cx + i * spacing - thickness / 2
        const y = isVertical
          ? cy + i * spacing - thickness / 2
          : cy - length / 2
        const w = isVertical ? length : thickness
        const h = isVertical ? thickness : length
        return (
          <Box
            key={i}
            box={rrect(Skia.XYWHRect(x, y, w, h), thickness / 2, thickness / 2)}
            color={color}
          />
        )
      })}
    </>
  )
}

export default GripLines
