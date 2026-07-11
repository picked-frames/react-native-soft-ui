import { Ionicons } from '@expo/vector-icons'
import { Canvas, Fill, Shader } from '@shopify/react-native-skia'
import { BlurView } from 'expo-blur'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  LayoutChangeEvent,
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
import { hexToRgb, withOpacity } from '../../theming/util/colors'
import Gap from '../art-components/Gap/Gap'
import OuterShadows from '../art-components/OuterShadows/OuterShadows'
import Surface from '../art-components/Surface/Surface'
import { liquidGlassSource } from '../SoftGlassCard/SoftGlassCard'
import SoftText from '../SoftText/SoftText'

const PANEL_RADIUS = 16

const TRIGGER_INSET = SHADOW_OFFSET + LIP_WIDTH + GAP_WIDTH

export interface SoftSelectOption {
  label: string
  value: string | number
}

export interface SoftSelectProps {
  options: SoftSelectOption[]
  value?: string | number
  onValueChange?: (value: string | number) => void
  placeholder?: string
  height?: number
  fullWidth?: boolean
  width?: number
  borderRadius?: number
  accessibilityLabel?: string
  disabled?: boolean
}

type Anchor = { x: number; y: number; width: number; height: number }

/**
 * A neumorphic select. The trigger is a raised soft control; the options open in
 * a frosted-glass panel anchored just below it (in a Modal so it escapes any
 * parent clipping).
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
    isDark,
  } = useSoftTheme()

  const triggerRef = useRef<View>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<Anchor | null>(null)

  // Reactive so the panel re-positions when the device rotates. A plain
  // Dimensions.get() snapshot would stay stale until some unrelated re-render.
  const { width: screenW, height: screenH } = useWindowDimensions()

  // The open panel is anchored to a one-time measurement of the trigger. Once
  // the window reflows (rotation / split-view resize) that anchor is stale, so
  // dismiss the menu — reopening re-measures against the new layout. Runs a
  // harmless no-op on mount and whenever the menu is already closed.
  useEffect(() => {
    setOpen(false)
  }, [screenW, screenH])

  const { lip, gap, surface } = useSoftLayers(size, borderRadius)
  const onLayout = (e: LayoutChangeEvent) =>
    setSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })

  const [panelSize, setPanelSize] = useState({ width: 0, height: 0 })
  const onPanelLayout = (e: LayoutChangeEvent) =>
    setPanelSize({
      width: e.nativeEvent.layout.width,
      height: e.nativeEvent.layout.height,
    })

  // colorLight → normalized RGB for the liquid-glass shader.
  const lightRGB = useMemo(() => hexToRgb(colorLight), [colorLight])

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

  // Anchor to the trigger's outer visible edge (the shadow-padded lip, so the
  // panel fully covers the control). Open below by default; if the list doesn't
  // fit, use whichever side has more room, and cap the panel's height to the
  // space actually available there so options never run off-screen (it scrolls
  // internally). This matters most in landscape, where vertical room is tight.
  const GAP = 6
  const MARGIN = 24 // stay clear of the very screen edges / insets
  const contentHeight = options.length * 52 + 8

  const visibleBottom = anchor ? anchor.y + anchor.height - SHADOW_OFFSET : 0
  const visibleTop = anchor ? anchor.y + SHADOW_OFFSET : 0
  const below = visibleBottom + GAP

  const spaceBelow = screenH - below - MARGIN
  const spaceAbove = visibleTop - GAP - MARGIN
  const fitsBelow = spaceBelow >= contentHeight
  const fitsAbove = spaceAbove >= contentHeight
  // Prefer below when it fits; otherwise above if it fits; otherwise whichever
  // side has more room.
  const flip = !fitsBelow && (fitsAbove || spaceAbove > spaceBelow)
  const available = flip ? spaceAbove : spaceBelow
  const panelMax = Math.max(48, Math.min(contentHeight, available))

  // Clamp the panel horizontally so it can't run off either screen edge.
  const panelWidth = anchor ? anchor.width - SHADOW_OFFSET * 2 : 0
  const panelLeft = anchor
    ? Math.min(
        Math.max(8, anchor.x + SHADOW_OFFSET),
        screenW - panelWidth - 8
      )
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
          accessibilityLabel={accessibilityLabel ?? selected?.label ?? placeholder}
          style={({ pressed }) => ({
            position: 'absolute',
            top: TRIGGER_INSET,
            left: TRIGGER_INSET,
            right: TRIGGER_INSET,
            bottom: TRIGGER_INSET,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            // Match SoftInput's text padding (same inset + 12) so the two align.
            paddingHorizontal: 12,
            opacity: pressed && !disabled ? PRESSED_OPACITY : 1,
          })}
        >
          <SoftText
            numberOfLines={1}
            style={{
              flex: 1,
              color: (selected ? colorFont : withOpacity(colorFont, 0.45)).toString(),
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
              // Anchor the flipped panel by its BOTTOM edge so the 6px gap above
              // the trigger matches the 6px gap below — independent of the panel's
              // actual height (using panelMax here left a larger gap when the list
              // was shorter than the max).
              ...(flip
                ? { bottom: screenH - visibleTop + GAP }
                : { top: below }),
            }}
          >
            <View
              onLayout={onPanelLayout}
              style={[styles.panel, { borderColor: withOpacity(colorLight, 0.3) }]}
            >
              <BlurView
                intensity={40}
                tint={isDark ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
              {panelSize.width > 0 && (
                <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
                  <Fill>
                    <Shader
                      source={liquidGlassSource}
                      uniforms={{
                        resolution: [panelSize.width, panelSize.height],
                        borderRadius: PANEL_RADIUS,
                        lightColor: lightRGB,
                      }}
                    />
                  </Fill>
                </Canvas>
              )}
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
