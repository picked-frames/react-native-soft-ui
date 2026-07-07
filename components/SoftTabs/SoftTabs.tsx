import { Canvas, rect, rrect } from '@shopify/react-native-skia'
import { ReactNode, useState } from 'react'
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from 'react-native-reanimated'
import { LIP_WIDTH, PRESSED_SCALE } from '../../theming/constants'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Surface from '../art-components/Surface/Surface'
import SoftCard from '../SoftCard/SoftCard'
import SoftText from '../SoftText/SoftText'

export interface SoftTab {
  key: string
  label?: string
  /** Render prop so the icon can recolor with the tab's active/inactive state. */
  icon?: (color: string) => ReactNode
  accessibilityLabel?: string
}

export interface SoftTabsProps {
  tabs: SoftTab[]
  value: string
  onValueChange: (key: string) => void
  height?: number
  borderRadius?: number
}

// Small pad between the carved pill and the cell edge. Inset (pressed) surfaces
// shade inward, so they don't need the usual outer shadow padding — this keeps
// the carve close to the extruded container's edge.
const TAB_INSET_PAD = 5

/** Inset (carved) background for the active tab — small-shadow neumorphism. */
const TabInsetBg = ({ radius }: { radius: number }) => {
  const { colorRoot, colorLight, colorDark, lightFromDirection } = useSoftTheme()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })
  const surface = useDerivedValue(() => {
    const i = TAB_INSET_PAD
    return rrect(
      rect(i, i, Math.max(0, size.width - i * 2), Math.max(0, size.height - i * 2)),
      Math.max(0, radius - i),
      Math.max(0, radius - i)
    )
  })

  return (
    <View style={StyleSheet.absoluteFill} onLayout={onLayout} pointerEvents="none">
      <Canvas style={StyleSheet.absoluteFill}>
        <Surface
          surface={surface}
          pressed
          colorRoot={colorRoot}
          colorLight={colorLight}
          colorDark={colorDark}
          lightFromDirection={lightFromDirection}
        />
      </Canvas>
    </View>
  )
}

/** One tab cell. Its content shrinks slightly when selected — the same depth cue
 *  as a pressed SoftButton — so it reads as pushed into the inset. */
const TabCell = ({
  tab,
  selected,
  insetRadius,
  onPress,
}: {
  tab: SoftTab
  selected: boolean
  insetRadius: number
  onPress: () => void
}) => {
  const { colorAccent, colorFont } = useSoftTheme()
  const color = (selected ? colorAccent : withOpacity(colorFont, 0.5)).toString()

  const contentStyle = useAnimatedStyle(
    () => ({
      transform: [
        { scale: withTiming(selected ? PRESSED_SCALE : 1, { duration: 150 }) },
      ],
    }),
    [selected]
  )

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={tab.accessibilityLabel ?? tab.label}
      style={styles.cell}
    >
      {selected && <TabInsetBg radius={insetRadius} />}
      <Animated.View style={[styles.cellContent, contentStyle]}>
        {tab.icon?.(color)}
        {tab.label ? (
          <SoftText variant="bold" style={{ color }}>
            {tab.label}
          </SoftText>
        ) : null}
      </Animated.View>
    </Pressable>
  )
}

/**
 * A segmented tab bar: an extruded SoftCard container with the active tab carved
 * in (inset) and its label/icon switched to the accent color.
 */
const SoftTabs = ({
  tabs,
  value,
  onValueChange,
  height = 64,
  borderRadius = 18,
}: SoftTabsProps) => {
  // Concentric with the container's corner: the SoftCard content sits LIP_WIDTH
  // inside the lip, so matching arc centers means insetRadius = borderRadius −
  // LIP_WIDTH (independent of TAB_INSET_PAD, which only sets the uniform gap).
  const insetRadius = Math.max(0, borderRadius - LIP_WIDTH)

  return (
    <SoftCard height={height} borderRadius={borderRadius}>
      <View style={styles.row}>
        {tabs.map((tab) => (
          <TabCell
            key={tab.key}
            tab={tab}
            selected={tab.key === value}
            insetRadius={insetRadius}
            onPress={() => onValueChange(tab.key)}
          />
        ))}
      </View>
    </SoftCard>
  )
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  cell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 4,
  },
})

export default SoftTabs
