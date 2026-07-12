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

export interface SoftTab {
  key: string
  label?: string
  /** Render prop so the icon can recolor with the tab's active/inactive state. */
  icon?: (color: string) => ReactNode
  accessibilityLabel?: string
}

export interface SoftTabsProps extends ViewProps {
  tabs: SoftTab[]
  value: string
  onValueChange: (key: string) => void
  height?: number
  /** Explicit width. Ignored when `fullWidth` (the default) is true. */
  width?: number
  /** Stretch to the parent's width (default). Set false to size to `width`. */
  fullWidth?: boolean
  borderRadius?: number
  /** Fill the selected tab with the accent color (on-accent label). Default
   *  false = a plain pressed (root-colored) key with an accent label. */
  fillSelected?: boolean
  /** Dim and disable interaction for the whole tab bar. */
  disabled?: boolean
}

// The surface (inner face) sits this far inside the canvas — the same inset the
// neumorphic onion uses (drop-shadow offset + lip + gap). Every segment lives in
// this region, so the content row is inset by the same amount to line up.
const SURFACE_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

/**
 * Build a rounded-rect path with per-corner control, so an end segment can round
 * its outer corners (to match the container) while its inner edge stays square —
 * the "joined at the sides" look. `arcToTangent` with radius 0 yields a sharp
 * corner, so square edges just pass 0.
 */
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
  // Build via PathBuilder (the SkPath mutation API — moveTo/close/etc. — is
  // deprecated in newer react-native-skia).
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

/**
 * The Skia layer: an extruded pill (outer shadows + gap + raised surface), thin
 * gap-color seams dividing it into equal segments, and — for the selected tab —
 * an accent-filled segment pressed into the surface with inner shadows.
 */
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

  // Inner-face geometry (matches the surface rrect from useSoftLayers).
  const left = SURFACE_INSET
  const right = size.width - SURFACE_INSET
  const top = SURFACE_INSET
  const bottom = size.height - SURFACE_INSET
  const surfaceRadius = Math.max(0, borderRadius - LIP_WIDTH - GAP_WIDTH)
  const segWidth = count > 0 ? (right - left) / count : 0

  // The selected key: an accent fill (on-accent shadows) when `fillSelected`, else
  // a plain root-colored carve using the theme's own light/dark inset shadows.
  const keyColor = fillSelected ? colorAccent : colorRoot
  // Only derive the accent-tinted inset shadows when the selected key is actually
  // accent-filled; otherwise the theme's own light/dark are used as-is.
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

  // Internal seam lines (skip the boundary that the selected key covers anyway).
  const seams = useMemo(() => {
    const xs: number[] = []
    for (let i = 1; i < count; i += 1) xs.push(left + i * segWidth)
    return xs
  }, [count, segWidth])

  if (size.width === 0) return null

  return (
    <Canvas style={StyleSheet.absoluteFill}>
      {/* Extruded pill: raised base the unselected tabs read against. */}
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

      {/* Thin gap-color seams between segments. */}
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

      {/* Selected: accent key pressed into the surface. Drawn last so it covers
          its own adjoining seams — its edges become the division. */}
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

/** One tab cell's content. Shrinks slightly when selected — the same depth cue
 *  as a pressed SoftButton — so it reads as pushed into the accent key. */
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
  // On an accent fill use the on-accent color; on a plain carve use the accent.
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

/**
 * A segmented tab bar: one extruded pill divided into equal segments that meet at
 * thin gap-color seams (SoftButtons joined at the sides). The active segment is an
 * accent-filled key pressed into the surface; its label/icon use the on-accent color.
 */
// Dev-only guard so the a11y warning fires at most once, not every render.
let warnedMissingTabLabel = false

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
