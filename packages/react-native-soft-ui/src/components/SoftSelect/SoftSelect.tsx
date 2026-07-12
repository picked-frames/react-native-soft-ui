import { Ionicons } from '@expo/vector-icons'
import { Canvas } from '@shopify/react-native-skia'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import {
  CORNER_RADIUS,
  DISABLED_OPACITY,
  GAP_WIDTH,
  LIP_WIDTH,
  PRESSED_OPACITY,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'
import SoftText from '../SoftText/SoftText'

const TRIGGER_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

/** A single selectable choice in a {@link SoftSelect}. */
export interface SoftSelectOption {
  /** Text shown in the trigger and in the options list. */
  label: string
  /** Value passed to `onValueChange` when this option is chosen. */
  value: string | number
}

/** Props for {@link SoftSelect}. */
export interface SoftSelectProps {
  /** Choices shown in the dropdown menu. */
  options: SoftSelectOption[]
  /** Currently selected value. Matched against `options[].value`. */
  value?: string | number
  /** Called with the chosen option's value when the user picks one. */
  onValueChange?: (value: string | number) => void
  /** Text shown in the trigger when nothing is selected. @default 'Select…' */
  placeholder?: string
  /** Height of the trigger in px. @default 52 */
  height?: number
  /** Stretches the trigger to 100% of the parent's width. @default true */
  fullWidth?: boolean
  /** Fixed width in px. Only applied when `fullWidth` is `false`. */
  width?: number
  /** Corner radius of the trigger in px. @default 12 */
  borderRadius?: number
  /** Accessible label for the trigger. Falls back to the selected label or placeholder. */
  accessibilityLabel?: string
  /** Disables opening the menu and dims the trigger. @default false */
  disabled?: boolean
}

type Anchor = { x: number; y: number; width: number; height: number }

/**
 * Soft-UI styled dropdown select. Renders a themed trigger and opens a
 * modal menu of options, flipping above the trigger when there isn't room
 * below. Use for choosing one value from a short-to-medium list of options.
 *
 * @example
 * ```tsx
 * import { SoftSelect } from 'react-native-soft-ui'
 *
 * <SoftSelect
 *   options={[
 *     { label: 'Small', value: 'sm' },
 *     { label: 'Medium', value: 'md' },
 *     { label: 'Large', value: 'lg' },
 *   ]}
 *   value={size}
 *   onValueChange={setSize}
 *   accessibilityLabel="Size"
 * />
 * ```
 */
const SoftSelect = ({
  options,
  value,
  onValueChange,
  placeholder = 'Select…',
  height = 52,
  fullWidth = true,
  width,
  borderRadius = CORNER_RADIUS,
  accessibilityLabel,
  disabled = false,
}: SoftSelectProps) => {
  const {
    colorRoot,
    colorLight,
    colorDark,
    colorGap,
    colorFont,
    colorAccent,
    lightFromDirection,
  } = useSoftTheme()

  const triggerRef = useRef<View>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<Anchor | null>(null)

  const { width: screenW, height: screenH } = useWindowDimensions()

  // biome-ignore lint/correctness/useExhaustiveDependencies: screenW/screenH are listed only to re-run this effect on rotation/resize; the body intentionally doesn't read them.
  useEffect(() => {
    setOpen(false)
  }, [screenW, screenH])

  const { lip, gap, surface } = useSoftLayers(size, borderRadius)
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })

  const selected = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  )

  const openMenu = () => {
    if (disabled) return
    triggerRef.current?.measureInWindow((x, y, w, h) => {
      setAnchor({ x, y, width: w, height: h })
      setOpen(true)
    })
  }

  const choose = (v: string | number) => {
    onValueChange?.(v)
    setOpen(false)
  }

  const GAP = 6
  const MARGIN = 24
  const contentHeight = options.length * 52 + 8

  const visibleBottom = anchor ? anchor.y + anchor.height - SHADOW_OFFSET : 0
  const visibleTop = anchor ? anchor.y + SHADOW_OFFSET : 0
  const below = visibleBottom + GAP

  const spaceBelow = screenH - below - MARGIN
  const spaceAbove = visibleTop - GAP - MARGIN
  const fitsBelow = spaceBelow >= contentHeight
  const fitsAbove = spaceAbove >= contentHeight
  const flip = !fitsBelow && (fitsAbove || spaceAbove > spaceBelow)
  const available = flip ? spaceAbove : spaceBelow
  const panelMax = Math.max(48, Math.min(contentHeight, available))

  const panelWidth = anchor ? anchor.width - SHADOW_OFFSET * 2 : 0
  const panelLeft = anchor
    ? Math.min(Math.max(8, anchor.x + SHADOW_OFFSET), screenW - panelWidth - 8)
    : 0

  return (
    <>
      <View
        ref={triggerRef}
        onLayout={onLayout}
        style={{
          width: fullWidth ? '100%' : width,
          height,
          opacity: disabled ? DISABLED_OPACITY : 1,
        }}
      >
        <Canvas style={StyleSheet.absoluteFill}>
          <OuterShadows
            lip={lip}
            colorRoot={colorRoot}
            colorDark={colorDark}
            colorLight={colorLight}
            lightFromDirection={lightFromDirection}
          />
          <Gap gap={gap} colorGap={open ? colorAccent : colorGap} />
          <Surface
            surface={surface}
            pressed={false}
            colorRoot={colorRoot}
            colorLight={colorLight}
            colorDark={colorDark}
            lightFromDirection={lightFromDirection}
          />
        </Canvas>
        <Pressable
          onPress={openMenu}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ expanded: open, disabled }}
          accessibilityLabel={
            accessibilityLabel ?? selected?.label ?? placeholder
          }
          style={({ pressed }) => ({
            position: 'absolute',
            top: TRIGGER_INSET,
            left: TRIGGER_INSET,
            right: TRIGGER_INSET,
            bottom: TRIGGER_INSET,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 12,
            opacity: pressed && !disabled ? PRESSED_OPACITY : 1,
          })}
        >
          <SoftText
            numberOfLines={1}
            style={{
              flex: 1,
              color: (selected
                ? colorFont
                : withOpacity(colorFont, 0.45)
              ).toString(),
            }}
          >
            {selected?.label ?? placeholder}
          </SoftText>
          <Ionicons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={colorFont.toString()}
          />
        </Pressable>
      </View>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        // Without this, iOS Modal defaults to portrait-only and rotates the
        // whole UI to portrait when opened in landscape.
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setOpen(false)}
          accessibilityRole="button"
          accessibilityLabel="Close menu"
        />
        {anchor && (
          <View
            accessibilityViewIsModal
            style={{
              position: 'absolute',
              left: panelLeft,
              width: panelWidth,
              ...(flip
                ? { bottom: screenH - visibleTop + GAP }
                : { top: below }),
            }}
          >
            <View
              style={[
                styles.panel,
                {
                  backgroundColor: colorRoot.toString(),
                  borderColor: withOpacity(colorLight, 0.3),
                },
              ]}
            >
              <ScrollView
                style={{ maxHeight: panelMax }}
                bounces={false}
                keyboardShouldPersistTaps="handled"
              >
                {options.map((opt) => {
                  const active = opt.value === value
                  return (
                    <Pressable
                      key={String(opt.value)}
                      onPress={() => choose(opt.value)}
                      accessibilityRole="menuitem"
                      accessibilityState={{ selected: active }}
                      style={styles.row}
                    >
                      <SoftText
                        numberOfLines={1}
                        style={{
                          color: (active ? colorAccent : colorFont).toString(),
                        }}
                      >
                        {opt.label}
                      </SoftText>
                      {active && (
                        <Ionicons
                          name="checkmark"
                          size={18}
                          color={colorAccent.toString()}
                        />
                      )}
                    </Pressable>
                  )
                })}
              </ScrollView>
            </View>
          </View>
        )}
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
})

export default SoftSelect
