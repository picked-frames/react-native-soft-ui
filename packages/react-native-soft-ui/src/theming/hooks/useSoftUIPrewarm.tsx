import { useEffect, useState, type ReactNode } from 'react'
import { InteractionManager, StyleSheet, View } from 'react-native'
import SoftButton from '../../components/SoftButton/SoftButton'
import SoftCard from '../../components/SoftCard/SoftCard'
import SoftCircularProgress from '../../components/SoftCircularProgress/SoftCircularProgress'
import SoftGlassCard from '../../components/SoftGlassCard/SoftGlassCard'
import SoftHorizontalSlider from '../../components/SoftSliders/SoftHorizontalSlider'
import SoftSwitch from '../../components/SoftSwitch/SoftSwitch'

export interface SoftUIPrewarmOptions {
  /** Set false to skip prewarming (e.g. behind a feature flag). Default true. */
  enabled?: boolean
  /** Extra delay (ms) after interactions settle before warming. Default 0. */
  delayMs?: number
  /**
   * How long (ms) to keep the hidden components mounted before releasing them.
   * The warm caches persist after unmount; this only bounds the memory held
   * during warm-up. Default 4000.
   */
  holdMs?: number
  /**
   * Custom tree to prewarm instead of the built-in representative set. Render
   * the specific Soft UI components your app leans on most.
   */
  content?: ReactNode
}

/** Representative set that warms the shared Skia / Reanimated machinery. */
const DefaultPrewarmSet = () => (
  <>
    <SoftButton>
      <View style={styles.dot} />
    </SoftButton>
    <SoftCard width={40} height={40} />
    <SoftCard width={40} height={40} inset />
    <SoftGlassCard width={40} height={40} />
    <SoftSwitch value={false} accessibilityLabel="prewarm" />
    <SoftCircularProgress value={0.5} accessibilityLabel="prewarm" />
    <SoftHorizontalSlider value={0.5} accessibilityLabel="prewarm" />
  </>
)

/**
 * Pays the one-time, first-mount cost of the Skia-based Soft UI components up
 * front — after the app's initial interactions settle — by mounting a
 * representative set offscreen. This warms first-time JS module evaluation,
 * Reanimated worklet installation, and component construction, so the user's
 * first navigation into a Soft UI screen no longer stutters.
 *
 * Call it inside a `SoftThemeProvider` (the warmed components read theme
 * context) and render the returned node near your app root:
 *
 * ```tsx
 * function Root() {
 *   const prewarm = useSoftUIPrewarm()
 *   return (
 *     <SoftThemeProvider>
 *       {prewarm}
 *       <App />
 *     </SoftThemeProvider>
 *   )
 * }
 * ```
 *
 * Note: most of the first-mount delay visible in development (Expo Go / Metro)
 * is dev-bundle overhead that largely disappears in a release build. Measure a
 * production build before deciding you need this.
 */
export function useSoftUIPrewarm(options: SoftUIPrewarmOptions = {}): ReactNode {
  const { enabled = true, delayMs = 0, holdMs = 4000, content } = options
  const [warming, setWarming] = useState(false)

  useEffect(() => {
    if (!enabled) return

    let delayTimer: ReturnType<typeof setTimeout> | undefined
    let holdTimer: ReturnType<typeof setTimeout> | undefined

    // Wait for the app's initial mount / navigation to settle so prewarming
    // never competes with the work the user is actually waiting on.
    const task = InteractionManager.runAfterInteractions(() => {
      delayTimer = setTimeout(() => {
        setWarming(true)
        holdTimer = setTimeout(() => setWarming(false), holdMs)
      }, delayMs)
    })

    return () => {
      task.cancel()
      if (delayTimer) clearTimeout(delayTimer)
      if (holdTimer) clearTimeout(holdTimer)
    }
  }, [enabled, delayMs, holdMs])

  if (!warming) return null

  return (
    <View
      style={styles.offscreen}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      collapsable={false}
    >
      {content ?? <DefaultPrewarmSet />}
    </View>
  )
}

const styles = StyleSheet.create({
  // Rendered far offscreen so it never affects layout or is visible, while
  // still mounting (which is what pays the first-mount cost).
  offscreen: {
    position: 'absolute',
    left: -9999,
    top: -9999,
  },
  dot: {
    width: 1,
    height: 1,
  },
})
