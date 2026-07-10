import MaskedView from '@react-native-masked-view/masked-view'
import { LinearGradient } from 'expo-linear-gradient'
import { ReactNode, useState } from 'react'
import { LayoutChangeEvent, StyleSheet, View, ViewStyle } from 'react-native'

export interface ScrollFadeProps {
  children: ReactNode
  /** Fade depth at each edge, in px. */
  fade?: number
  /** Which edges to fade (default both). */
  edges?: { top?: boolean; bottom?: boolean }
  style?: ViewStyle
}

/**
 * Fades scroll content to transparent at the top/bottom edges by masking it with
 * a vertical gradient — the content dissolves to reveal the background as it
 * scrolls off (no blur/glass). Wrap a ScrollView (or FlatList); scrolling and
 * touches pass straight through the mask.
 *
 * Uses `@react-native-masked-view/masked-view` (already bundled via expo-router /
 * React Navigation, so it works in Expo Go). The mask reads the gradient's alpha:
 * `transparent` hides, `black` shows.
 */
export default function ScrollFade({
  children,
  fade = 32,
  edges,
  style,
}: ScrollFadeProps) {
  const [height, setHeight] = useState(0)
  const onLayout = (e: LayoutChangeEvent) =>
    setHeight(e.nativeEvent.layout.height)

  const fadeTop = edges?.top ?? true
  const fadeBottom = edges?.bottom ?? true
  // Convert the px fade depth into gradient stops; clamp so the two never cross.
  const f = height > 0 ? Math.min(fade / height, 0.5) : 0
  const topStop = fadeTop ? f : 0
  const bottomStop = fadeBottom ? 1 - f : 1

  return (
    <View style={[styles.fill, style]} onLayout={onLayout}>
      {height > 0 ? (
        <MaskedView
          style={styles.fill}
          maskElement={
            <LinearGradient
              style={styles.fill}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              colors={['transparent', 'black', 'black', 'transparent']}
              locations={[0, topStop, bottomStop, 1]}
            />
          }
        >
          {children}
        </MaskedView>
      ) : (
        children
      )}
    </View>
  )
}

const styles = StyleSheet.create({ fill: { flex: 1 } })
