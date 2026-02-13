import { rect, rrect, SkRRect, SkSize } from '@shopify/react-native-skia'
import { DerivedValue, useDerivedValue } from 'react-native-reanimated'
import {
  CORNER_RADIUS,
  GAP_WIDTH,
  LIP_WIDTH,
  SMALL_SHADOW_OFFSET,
} from '../constants'

export const useSmallSoftLayers = (
  size: SkSize,
  cornerRadius?: number
): {
  lip: DerivedValue<SkRRect>
  gap: DerivedValue<SkRRect>
  surface: DerivedValue<SkRRect>
} => {
  const effectiveRadius = cornerRadius || CORNER_RADIUS

  // Layer 1: Lip (base layer with outer shadows)
  const lip = useDerivedValue(
    () =>
      rrect(
        rect(
          SMALL_SHADOW_OFFSET,
          SMALL_SHADOW_OFFSET,
          size.width - SMALL_SHADOW_OFFSET * 2,
          size.height - SMALL_SHADOW_OFFSET * 2
        ),
        effectiveRadius,
        effectiveRadius
      ),
    [size, effectiveRadius]
  )

  const gap = useDerivedValue(
    () =>
      rrect(
        rect(
          SMALL_SHADOW_OFFSET + LIP_WIDTH,
          SMALL_SHADOW_OFFSET + LIP_WIDTH,
          size.width - (SMALL_SHADOW_OFFSET + LIP_WIDTH) * 2,
          size.height - (SMALL_SHADOW_OFFSET + LIP_WIDTH) * 2
        ),
        effectiveRadius - LIP_WIDTH,
        effectiveRadius - LIP_WIDTH
      ),
    [size, effectiveRadius]
  )

  // Layer 3: Main surface (with inner shines)
  const surface = useDerivedValue(
    () =>
      rrect(
        rect(
          SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH,
          SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH,
          size.width - (SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH) * 2,
          size.height - (SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH) * 2
        ),
        effectiveRadius - LIP_WIDTH - GAP_WIDTH,
        effectiveRadius - LIP_WIDTH - GAP_WIDTH
      ),
    [size, effectiveRadius]
  )

  return { lip, gap, surface }
}
