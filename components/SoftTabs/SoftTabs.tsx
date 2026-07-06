import { Canvas } from '@shopify/react-native-skia'
import { ReactNode, useState } from 'react'
import { LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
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

/** Inset (carved) background for the active tab — small-shadow neumorphism. */
const TabInsetBg = ({ radius }: { radius: number }) => {
  const { colorRoot, colorLight, colorDark, lightFromDirection } = useSoftTheme()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const { surface } = useSoftLayers(size, radius, 'small')
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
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

/**
 * A segmented tab bar: an extruded SoftCard container with the active tab carved
 * in (inset) and its label/icon switched to the accent color.
 */
const SoftTabs = ({
  tabs,
  value,
  onValueChange,
  height = 72,
  borderRadius = 20,
}: SoftTabsProps) => {
  const { colorAccent, colorFont } = useSoftTheme()
  const insetRadius = Math.max(4, borderRadius - 6)

  return (
    <SoftCard height={height} borderRadius={borderRadius}>
      <View style={styles.row}>
        {tabs.map((tab) => {
          const selected = tab.key === value
          const color = (
            selected ? colorAccent : withOpacity(colorFont, 0.5)
          ).toString()
          return (
            <Pressable
              key={tab.key}
              onPress={() => onValueChange(tab.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.accessibilityLabel ?? tab.label}
              style={styles.cell}
            >
              {selected && <TabInsetBg radius={insetRadius} />}
              <View style={styles.cellContent}>
                {tab.icon?.(color)}
                {tab.label ? (
                  <SoftText variant="bold" style={{ color }}>
                    {tab.label}
                  </SoftText>
                ) : null}
              </View>
            </Pressable>
          )
        })}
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
    paddingHorizontal: 8,
  },
})

export default SoftTabs
