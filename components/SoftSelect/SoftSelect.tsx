import { Ionicons } from '@expo/vector-icons'
import { Canvas, Fill, Shader } from '@shopify/react-native-skia'
import { BlurView } from 'expo-blur'
import { useRef, useState } from 'react'
import {
  Dimensions,
  LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import {
  CORNER_RADIUS,
  GAP_WIDTH,
  LIP_WIDTH,
  SHADOW_OFFSET,
} from '../../theming/constants'
import { useSoftLayers } from '../../theming/hooks/useSoftLayers'
import { useSoftTheme } from '../../theming/hooks/useSoftTheme'
import { withOpacity } from '../../theming/util/colors'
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
  const lightRGB = (() => {
    const hex = colorLight.replace('#', '')
    return [
      parseInt(hex.substring(0, 2), 16) / 255,
      parseInt(hex.substring(2, 4), 16) / 255,
      parseInt(hex.substring(4, 6), 16) / 255,
    ]
  })()

  const selected = options.find((o) => o.value === value)

  const openMenu = () => {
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
  // panel fully covers the control), below by default; flip above near the
  // screen bottom.
  const screenH = Dimensions.get('window').height
  const panelMax = Math.min(280, options.length * 52 + 8)
  const visibleBottom = anchor ? anchor.y + anchor.height - SHADOW_OFFSET : 0
  const visibleTop = anchor ? anchor.y + SHADOW_OFFSET : 0
  const below = visibleBottom + 6
  const flip = anchor ? below + panelMax > screenH - 24 : false

  return (
    <>
      <View
        ref={triggerRef}
        onLayout={onLayout}
        style={{ width: fullWidth ? '100%' : width, height }}
      >
        <Canvas
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        >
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
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          accessibilityLabel={accessibilityLabel ?? selected?.label ?? placeholder}
          style={{
            position: 'absolute',
            top: TRIGGER_INSET,
            left: TRIGGER_INSET,
            right: TRIGGER_INSET,
            bottom: TRIGGER_INSET,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 6,
          }}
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
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
        {anchor && (
          <View
            style={{
              position: 'absolute',
              left: anchor.x + SHADOW_OFFSET,
              width: anchor.width - SHADOW_OFFSET * 2,
              ...(flip
                ? { top: Math.max(24, visibleTop - panelMax - 6) }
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
