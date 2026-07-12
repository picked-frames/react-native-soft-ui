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
  label: string
  /** Optional leading icon, as a render prop receiving the current label color so
   *  it recolors with state (contrasting on the accent fill, accent/font otherwise).
   *  Kept when fill-selected — the check moves to the trailing side, not replacing it. */
  icon?: (color: string) => ReactNode
  selected?: boolean
  /**
   * How the selected state reads:
   * - `fill` (default): accent-filled chip + AA-contrasting label + a check icon.
   *   More accessible (guaranteed text contrast, bold non-subtle selection cue).
   * - `inset`: recessed chip + accent-colored label (softer, but the accent label
   *   isn't guaranteed to meet text contrast, and the depth cue is subtle).
   */
  selectedVariant?: 'inset' | 'fill'
  onPress?: () => void
  /** When provided, renders a trailing × that calls this instead of onPress. */
  onRemove?: () => void
  height?: number
  disabled?: boolean
  accessibilityLabel?: string
}

/**
 * A small neumorphic chip. Raised when idle; on select it either fills with the
 * accent (default, most accessible) or insets with an accent label. Small-shadow
 * language since chips are compact.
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
  // onLayout (not useCanvasSize) so the outline re-measures when the chip's width
  // changes — e.g. the checkmark being added/removed on select.
  const [size, setSize] = useState({ width: 0, height: 0 })
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })
  const radius = height / 2
  const { lip, gap, surface } = useSoftLayers(size, radius, 'small')

  // Pad small controls up to the minimum touch target via hitSlop rather than
  // growing their visual size.
  const chipHitSlop = Math.max(0, (MIN_TOUCH_TARGET - height) / 2)
  const removeHitSlop = Math.max(0, (MIN_TOUCH_TARGET - REMOVE_ICON_SIZE) / 2)

  // A full palette derived from the accent, so a filled chip gets an
  // AA-compliant contrasting label (accents aren't tuned for text contrast).
  const accentPalette = useMemo(
    () => getColorsFromRootAndAccent(colorAccent, colorAccent),
    [colorAccent]
  )

  const isFill = selected && selectedVariant === 'fill'
  const isInset = selected && selectedVariant === 'inset'

  // The chip face uses the accent palette when filled, the theme palette otherwise.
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
        {/* Raised chips (idle + fill-selected) get the drop shadow; inset doesn't.
            The drop shadow stays theme-colored (it's cast on the background). */}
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
        {/* Leading: the caller's icon (recolored to the label), if any. */}
        {icon ? icon(labelColor) : null}
        <SoftText
          variant="bold"
          numberOfLines={1}
          style={{ color: labelColor, fontSize: 13, maxWidth: 200 }}
        >
          {label}
        </SoftText>
        {/* Fill-selected always shows a trailing check — the non-color selection
            cue — whether or not a leading icon is present. */}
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
