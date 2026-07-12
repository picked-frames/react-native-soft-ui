import {
  Canvas,
  Path,
  Rect,
  Shadow,
  Skia,
  type SkPath,
} from '@shopify/react-native-skia'
import { memo, type ReactNode, useMemo, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'
import tinycolor from 'tinycolor2'
import {
  DISABLED_OPACITY,
  DURATION,
  GAP_WIDTH,
  INNER_SHADOW_BLUR,
  INNER_SHADOW_LENGTH,
  LIP_WIDTH,
  PRESSED_OPACITY,
  PRESSED_SCALE,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { resolveLightVector } from '../../theming/contexts/SoftThemeProvider'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'
import SoftText from '../SoftText/SoftText'

/** A single segment in a {@link SoftTabsProps.tabs} list. */
export interface SoftTab {
  /** Unique identifier, matched against `SoftTabsProps.value`. */
  key: string
  /** Text label. Omit only if `icon` is present and `accessibilityLabel` is set. */
  label?: string
  /** Icon renderer, called with the current label/icon color. */
  icon?: (color: string) => ReactNode
  /** Accessibility label override; falls back to `label`. */
  accessibilityLabel?: string
}

export interface SoftTabsProps extends ViewProps {
  /** Segments to render, in order. */
  tabs: SoftTab[]
  /** Key of the currently selected tab. */
  value: string
  /** Called with a tab's `key` when it's pressed. */
  onValueChange: (key: string) => void
  /** Overall control height (px). @default 64 */
  height?: number
  /** Fixed width (px) when `fullWidth` is false. */
  width?: number
  /** Stretch to 100% of the parent's width, ignoring `width`. @default true */
  fullWidth?: boolean
  /** Corner radius (px) of the pill. @default 18 */
  borderRadius?: number
  /** Fill the selected segment with the accent color instead of an inset. @default false */
  fillSelected?: boolean
  /** Disables all tab presses and dims the control. @default false */
  disabled?: boolean
}

const SURFACE_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

const makeSegmentPath = (
  x0: number,
  x1: number,
  top: number,
  bottom: number,
  radius: number,
  roundLeft: boolean,
  roundRight: boolean
): SkPath => {
  const rl = roundLeft ? radius : 0
  const rr = roundRight ? radius : 0

  return Skia.PathBuilder.Make()
    .moveTo(x0 + rl, top)
    .lineTo(x1 - rr, top)
    .arcToTangent(x1, top, x1, bottom, rr) // top-right
    .lineTo(x1, bottom - rr)
    .arcToTangent(x1, bottom, x0, bottom, rr) // bottom-right
    .lineTo(x0 + rl, bottom)
    .arcToTangent(x0, bottom, x0, top, rl) // bottom-left
    .lineTo(x0, top + rl)
    .arcToTangent(x0, top, x1, top, rl) // top-left
    .close()
    .build()
}

const TabsCanvas = ({
  size,
  count,
  selectedIndex,
  borderRadius,
  fillSelected,
}: {
  size: { width: number; height: number }
  count: number
  selectedIndex: number
  borderRadius: number
  fillSelected: boolean
}) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    colorGap,
    colorAccent,
    lightFromDirection,
  } = useSoftTheme()
  const { lip, gap, surface } = useSoftLayers(size, borderRadius)
  const { dx, dy } = resolveLightVector(lightFromDirection)

  const left = SURFACE_INSET
  const right = size.width - SURFACE_INSET
  const top = SURFACE_INSET
  const bottom = size.height - SURFACE_INSET
  const surfaceRadius = Math.max(0, borderRadius - LIP_WIDTH - GAP_WIDTH)
  const segWidth = count > 0 ? (right - left) / count : 0

  const keyColor = fillSelected ? colorAccent : colorRoot
  const keyDark = fillSelected
    ? tinycolor(colorAccent.toString()).darken(9).toString()
    : colorDark
  const keyLight = fillSelected
    ? tinycolor(colorAccent.toString()).lighten(9).toString()
    : colorLight

  const selectedPath = useMemo(() => {
    if (selectedIndex < 0 || size.width === 0 || segWidth <= 0) return null
    const x0 = left + selectedIndex * segWidth
    const x1 = x0 + segWidth
    return makeSegmentPath(
      x0,
      x1,
      top,
      bottom,
      surfaceRadius,
      selectedIndex === 0,
      selectedIndex === count - 1
    )
  }, [selectedIndex, count, segWidth, bottom, surfaceRadius, size.width])

  const seams = useMemo(() => {
    const xs: number[] = []
    for (let i = 1; i < count; i += 1) xs.push(left + i * segWidth)
    return xs
  }, [count, segWidth])

  if (size.width === 0) return null

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      {/* Extruded pill */}
      <OuterShadows
        lip={lip}
        colorRoot={colorRoot}
        colorDark={colorDark}
        colorLight={colorLight}
        lightFromDirection={lightFromDirection}
      />
      <Gap gap={gap} colorGap={colorGap} />
      <Surface
        surface={surface}
        pressed={false}
        colorRoot={colorRoot}
        colorLight={colorLight}
        colorDark={colorDark}
        lightFromDirection={lightFromDirection}
      />

      {/* Thin gap-color seams between segments */}
      {seams.map((x, i) => (
        <Rect
          // biome-ignore lint/suspicious/noArrayIndexKey: seams are a fixed-length positional list that never reorders
          key={`seam-${i}`}
          x={x - GAP_WIDTH / 2}
          y={top}
          width={GAP_WIDTH}
          height={bottom - top}
          color={colorGap}
        />
      ))}

      {selectedPath && (
        <Path path={selectedPath} color={keyColor}>
          <Shadow
            dx={-dx * INNER_SHADOW_LENGTH}
            dy={-dy * INNER_SHADOW_LENGTH}
            blur={INNER_SHADOW_BLUR}
            color={keyDark}
            inner
          />
          <Shadow
            dx={dx * INNER_SHADOW_LENGTH}
            dy={dy * INNER_SHADOW_LENGTH}
            blur={INNER_SHADOW_BLUR}
            color={keyLight}
            inner
          />
        </Path>
      )}
    </Canvas>
  )
}

const TabCell = ({
  tab,
  selected,
  fillSelected,
  onPress,
  disabled,
}: {
  tab: SoftTab
  selected: boolean
  fillSelected: boolean
  onPress: () => void
  disabled?: boolean
}) => {
  const { colorAccent, colorAccentFont, colorFont } = useSoftTheme()
  const selectedColor = fillSelected ? colorAccentFont : colorAccent
  const color = (
    selected ? selectedColor : withOpacity(colorFont, 0.5)
  ).toString()

  const contentStyle = useAnimatedStyle(
    () => ({
      transform: [
        {
          scale: withTiming(selected ? PRESSED_SCALE : 1, {
            duration: DURATION.fast,
          }),
        },
      ],
    }),
    [selected]
  )

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="tab"
      accessibilityState={{ selected, disabled: !!disabled }}
      accessibilityLabel={tab.accessibilityLabel ?? tab.label}
      style={({ pressed }) => [
        styles.cell,
        pressed && { opacity: PRESSED_OPACITY },
      ]}
    >
      <Animated.View style={[styles.cellContent, contentStyle]}>
        {tab.icon?.(color)}
        {tab.label ? (
          <SoftText variant="bold" numberOfLines={1} style={{ color }}>
            {tab.label}
          </SoftText>
        ) : null}
      </Animated.View>
    </Pressable>
  )
}

// Dev-only guard so the a11y warning fires at most once, not every render.
let warnedMissingTabLabel = false

/**
 * Joined segmented control rendered as a single extruded neumorphic pill,
 * with the selected segment shown as a recessed (or accent-filled) key.
 *
 * @example
 * ```tsx
 * import { useState } from 'react'
 * import { SoftTabs } from 'react-native-soft-ui'
 *
 * const Filters = () => {
 *   const [value, setValue] = useState('day')
 *   return (
 *     <SoftTabs
 *       value={value}
 *       onValueChange={setValue}
 *       tabs={[
 *         { key: 'day', label: 'Day' },
 *         { key: 'week', label: 'Week' },
 *       ]}
 *     />
 *   )
 * }
 * ```
 */
const SoftTabs = ({
  tabs,
  value,
  onValueChange,
  height = 64,
  width,
  fullWidth = true,
  borderRadius = 18,
  fillSelected = false,
  disabled = false,
  style,
  ...rest
}: SoftTabsProps) => {
  const [size, setSize] = useState({ width: 0, height: 0 })
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })

  if (__DEV__ && !warnedMissingTabLabel) {
    if (tabs.some((t) => !t.label && !t.accessibilityLabel)) {
      console.warn(
        'SoftTabs: a tab has neither `label` nor `accessibilityLabel` — it will be unreadable to screen readers.'
      )
      warnedMissingTabLabel = true
    }
  }

  const selectedIndex = tabs.findIndex((t) => t.key === value)

  return (
    <View
      style={[
        {
          height,
          width: fullWidth ? '100%' : width,
          opacity: disabled ? DISABLED_OPACITY : 1,
        },
        style,
      ]}
      onLayout={onLayout}
      {...rest}
    >
      <TabsCanvas
        size={size}
        count={tabs.length}
        selectedIndex={selectedIndex}
        borderRadius={borderRadius}
        fillSelected={fillSelected}
      />
      <View style={styles.row} accessibilityRole="tablist">
        {tabs.map((tab) => (
          <TabCell
            key={tab.key}
            tab={tab}
            selected={tab.key === value}
            fillSelected={fillSelected}
            disabled={disabled}
            onPress={() => onValueChange(tab.key)}
          />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: SURFACE_INSET,
    right: SURFACE_INSET,
    top: SURFACE_INSET,
    bottom: SURFACE_INSET,
    flexDirection: 'row',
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

export default memo(SoftTabs)
