import { rect, rrect, SkRRect, SkSize } from '@shopify/react-native-skia'
import { DerivedValue, useDerivedValue } from 'react-native-reanimated'
import {
  CORNER_RADIUS,
  GAP_WIDTH,
  LIP_WIDTH,
  SHADOW_OFFSET,
  SMALL_SHADOW_OFFSET,
} from '../constants'

/**
 * Builds the three concentric rounded-rect layers used by every neumorphic
 * component: `lip` (outer drop shadows), `gap` (outline ring) and `surface`
 * (the face). Pass `variant: 'small'` for tighter shadows on small controls
 * (checkbox, radio, switch thumb, slider thumb).
 */
export const useSoftLayers = (
  size: SkSize,
  cornerRadius?: number,
  variant: 'default' | 'small' = 'default'
): {
  lip: DerivedValue<SkRRect>
  gap: DerivedValue<SkRRect>
  surface: DerivedValue<SkRRect>
} => {
  // Use ?? not || so an explicit cornerRadius of 0 (square corners) is honored.
  const effectiveRadius = cornerRadius ?? CORNER_RADIUS
  const baseOffset = variant === 'small' ? SMALL_SHADOW_OFFSET : SHADOW_OFFSET
  // On a very small control (e.g. a thin SoftProgress), the full
  // shadow + lip + gap inset can exceed half the cross-axis and collapse the
  // surface to nothing. Shrink the offset so a visible surface always remains.
  // No-op at normal sizes, where baseOffset already fits.
  const minSide = Math.min(size.width, size.height)
  const offset = Math.min(
    baseOffset,
    Math.max(0, minSide / 2 - LIP_WIDTH - GAP_WIDTH - 1)
  )

  // Layer 1: Lip (base layer with outer shadows)
  const lip = useDerivedValue(
    () =>
      rrect(
        rect(
          offset,
          offset,
          Math.max(0, size.width - offset * 2),
          Math.max(0, size.height - offset * 2)
        ),
        Math.max(0, effectiveRadius),
        Math.max(0, effectiveRadius)
      ),
    [size, effectiveRadius, offset]
  )

  const gap = useDerivedValue(
    () =>
      rrect(
        rect(
          offset + LIP_WIDTH,
          offset + LIP_WIDTH,
          Math.max(0, size.width - (offset + LIP_WIDTH) * 2),
          Math.max(0, size.height - (offset + LIP_WIDTH) * 2)
        ),
        Math.max(0, effectiveRadius - LIP_WIDTH),
        Math.max(0, effectiveRadius - LIP_WIDTH)
      ),
    [size, effectiveRadius, offset]
  )

  // Layer 3: Main surface (with inner shines)
  const surface = useDerivedValue(
    () =>
      rrect(
        rect(
          offset + LIP_WIDTH + GAP_WIDTH,
          offset + LIP_WIDTH + GAP_WIDTH,
          Math.max(0, size.width - (offset + LIP_WIDTH + GAP_WIDTH) * 2),
          Math.max(0, size.height - (offset + LIP_WIDTH + GAP_WIDTH) * 2)
        ),
        Math.max(0, effectiveRadius - LIP_WIDTH - GAP_WIDTH),
        Math.max(0, effectiveRadius - LIP_WIDTH - GAP_WIDTH)
      ),
    [size, effectiveRadius, offset]
  )

  return { lip, gap, surface }
}
