import { useCallback, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'

export interface MeasuredSize {
  width: number
  height: number
}

/**
 * Measures a View via `onLayout` and returns its size plus the handler to attach.
 *
 * Prefer this over Skia's `useCanvasSize` for content-sized neumorphic components:
 * `useCanvasSize` measures once and goes stale after navigation or a content-size
 * change, whereas `onLayout` re-fires. The setter no-ops when the size is
 * unchanged, so it won't cause render churn on every layout pass.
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
