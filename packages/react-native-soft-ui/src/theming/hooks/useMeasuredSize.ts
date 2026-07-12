import { useCallback, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'

/** Dimensions measured via `onLayout`. */
export interface MeasuredSize {
  /** Measured width (px). */
  width: number
  /** Measured height (px). */
  height: number
}

/**
 * Tracks an element's layout size via a memoized `onLayout` handler, only
 * updating state when the size actually changes.
 *
 * @returns `size` (starts at `{ width: 0, height: 0 }` until the first layout)
 * and `onLayout` to spread onto the measured element's `onLayout` prop.
 * @example
 * ```tsx
 * const { size, onLayout } = useMeasuredSize()
 * return <View onLayout={onLayout} style={{ width: size.width }} />
 * ```
 */
export const useMeasuredSize = (): {
  size: MeasuredSize
  onLayout: (e: LayoutChangeEvent) => void
} => {
  const [size, setSize] = useState<MeasuredSize>({ width: 0, height: 0 })

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setSize((prev) =>
      prev.width === width && prev.height === height ? prev : { width, height }
    )
  }, [])

  return { size, onLayout }
}
