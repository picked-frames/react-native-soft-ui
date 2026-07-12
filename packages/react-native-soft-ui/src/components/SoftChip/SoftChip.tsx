import { Ionicons } from '@expo/vector-icons'
import { Canvas } from '@shopify/react-native-skia'
import { type ReactNode, useMemo, useState } from 'react'
import { type LayoutChangeEvent, Pressable, View } from 'react-native'
import {
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  MIN_TOUCH_TARGET,
  PRESSED_OPACITY,
  SMALL_SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { getColorsFromRootAndAccent } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import SmallOuterShadows from '../art-components/SmallOuterShadows/SmallOuterShadows'
import Surface from '../art-components/Surface/Surface'
import SoftText from '../SoftText/SoftText'

const CHIP_INSET = SMALL_SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH
const REMOVE_ICON_SIZE = 14

export interface SoftChipProps {
  /** Text label. */
  label: string
  /** Icon renderer, called with the current label color. */
  icon?: (color: string) => ReactNode
  /** Whether the chip is in its selected state. @default false */
  selected?: boolean
  /** How selection is rendered: recessed inset or accent fill. @default 'fill' */
  selectedVariant?: 'inset' | 'fill'
  /** Called when the chip body is pressed. Omit for a non-interactive chip. */
  onPress?: () => void
  /** Shows a trailing remove (×) button, called when it's pressed. */
  onRemove?: () => void
  /** Chip height (px); also drives the pill's corner radius. @default 40 */
  height?: number
  /** Disables press handlers and dims the chip. @default false */
  disabled?: boolean
  /** Accessibility label for the chip's press target; falls back to `label`. */
  accessibilityLabel?: string
}

/**
 * Small neumorphic pill for filter/tag selection, with an optional leading
 * icon and trailing remove button. Selection can render as a recessed inset
 * or an accent-filled key via `selectedVariant`.
 *
 * @example
 * ```tsx
 * import { useState } from 'react'
 * import { SoftChip } from 'react-native-soft-ui'
 *
 * const TagChip = () => {
 *   const [selected, setSelected] = useState(false)
 *   return (
 *     <SoftChip
 *       label="Vegan"
 *       selected={selected}
 *       onPress={() => setSelected((s) => !s)}
 *     />
 *   )
 * }
 * ```
 */
const SoftChip = ({
  label,
  icon,
  selected = false,
  selectedVariant = 'fill',
  onPress,
  onRemove,
  height = 40,
  disabled = false,
  accessibilityLabel,
}: SoftChipProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    colorGap,
    colorFont,
    colorAccent,
    colorAccentFont,
    lightFromDirection,
  } = useSoftTheme()
  const [size, setSize] = useState({ width: 0, height: 0 })
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })
  const radius = height / 2
  const { lip, gap, surface } = useSoftLayers(size, radius, 'small')

  const chipHitSlop = Math.max(0, (MIN_TOUCH_TARGET - height) / 2)
  const removeHitSlop = Math.max(0, (MIN_TOUCH_TARGET - REMOVE_ICON_SIZE) / 2)

  const accentPalette = useMemo(
    () => getColorsFromRootAndAccent(colorAccent, colorAccent),
    [colorAccent]
  )

  const isFill = selected && selectedVariant === 'fill'
  const isInset = selected && selectedVariant === 'inset'

  const faceRoot = isFill ? accentPalette.colorRoot : colorRoot
  const faceLight = isFill ? accentPalette.colorLight : colorLight
  const faceDark = isFill ? accentPalette.colorDark : colorDark

  const labelColor = (
    isFill ? colorAccentFont : selected ? colorAccent : colorFont
  ).toString()
  const gapColor = isFill
    ? accentPalette.colorGap
    : selected
      ? colorAccent
      : colorGap

  return (
    <View
      onLayout={onLayout}
      style={{
        height,
        alignSelf: 'flex-start',
        opacity: disabled ? DISABLED_OPACITY : 1,
      }}
    >
      <Canvas
        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
      >
        {!isInset && (
          <SmallOuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
        )}
        <Gap gap={gap} colorGap={gapColor} />
        <Surface
          surface={surface}
          pressed={isInset}
          colorRoot={faceRoot}
          colorLight={faceLight}
          colorDark={faceDark}
          lightFromDirection={lightFromDirection}
        />
      </Canvas>

      <Pressable
        onPress={onPress}
        disabled={disabled || !onPress}
        hitSlop={chipHitSlop}
        accessibilityRole="button"
        accessibilityState={{ selected, disabled }}
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          marginHorizontal: CHIP_INSET,
          paddingHorizontal: 12,
          opacity: pressed ? PRESSED_OPACITY : 1,
        })}
      >
        {icon ? icon(labelColor) : null}
        <SoftText
          variant="bold"
          numberOfLines={1}
          style={{ color: labelColor, fontSize: 13, maxWidth: 200 }}
        >
          {label}
        </SoftText>
        {isFill ? (
          <Ionicons
            name="checkmark"
            size={REMOVE_ICON_SIZE}
            color={labelColor}
          />
        ) : null}
        {onRemove && (
          <Pressable
            onPress={onRemove}
            disabled={disabled}
            hitSlop={removeHitSlop}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${label}`}
            style={{ marginLeft: 2 }}
          >
            <Ionicons name="close" size={REMOVE_ICON_SIZE} color={labelColor} />
          </Pressable>
        )}
      </Pressable>
    </View>
  )
}

export default SoftChip
