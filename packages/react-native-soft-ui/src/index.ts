// ─── Components ──────────────────────────────────────────────────────────────

// ─── Blur target (glass backdrop) ────────────────────────────────────────────
// Re-export expo-blur's BlurTargetView: wrap the backdrop a SoftGlassCard should
// blur in one of these and pass the ref to the card's `blurTarget` (required for
// the blur to work on Android).
export { BlurTargetView } from 'expo-blur'
export { default as SoftBackground } from './components/SoftBackground/SoftBackground'
export type { LoadingProgressProps } from './components/SoftButton/LoadingProgress'
export { default as LoadingProgress } from './components/SoftButton/LoadingProgress'
export type { SoftButtonProps } from './components/SoftButton/SoftButton'
export { default as SoftButton } from './components/SoftButton/SoftButton'
export type { SoftCardProps } from './components/SoftCard/SoftCard'
export { default as SoftCard } from './components/SoftCard/SoftCard'
export type { SoftCheckboxProps } from './components/SoftCheckbox/SoftCheckbox'
export { default as SoftCheckbox } from './components/SoftCheckbox/SoftCheckbox'
export type { SoftChipProps } from './components/SoftChip/SoftChip'
export { default as SoftChip } from './components/SoftChip/SoftChip'
export type { SoftCircularProgressProps } from './components/SoftCircularProgress/SoftCircularProgress'
export { default as SoftCircularProgress } from './components/SoftCircularProgress/SoftCircularProgress'
export type { SoftDividerProps } from './components/SoftDivider/SoftDivider'
export { default as SoftDivider } from './components/SoftDivider/SoftDivider'
export type { SoftGlassCardProps } from './components/SoftGlassCard/SoftGlassCard'
export { default as SoftGlassCard } from './components/SoftGlassCard/SoftGlassCard'
export type { SoftInputProps } from './components/SoftInput/SoftInput'
export { default as SoftInput } from './components/SoftInput/SoftInput'
export type { SoftKnobProps } from './components/SoftKnob/SoftKnob'
export { default as SoftKnob } from './components/SoftKnob/SoftKnob'
export type { SoftProgressProps } from './components/SoftProgress/SoftProgress'
export { default as SoftProgress } from './components/SoftProgress/SoftProgress'
export type { SoftRadioButtonProps } from './components/SoftRadioButton/SoftRadioButton'
export { default as SoftRadioButton } from './components/SoftRadioButton/SoftRadioButton'
export type { SoftRadioGroupProps } from './components/SoftRadioGroup/SoftRadioGroup'
export { default as SoftRadioGroup } from './components/SoftRadioGroup/SoftRadioGroup'
export type {
  SoftSelectOption,
  SoftSelectProps,
} from './components/SoftSelect/SoftSelect'
export { default as SoftSelect } from './components/SoftSelect/SoftSelect'
export { default as SoftHorizontalSlider } from './components/SoftSliders/SoftHorizontalSlider'
export type {
  SoftSliderProps,
  SoftSliderPublicProps,
} from './components/SoftSliders/SoftSlider'
// ─── Sliders ─────────────────────────────────────────────────────────────────
export { default as SoftSlider } from './components/SoftSliders/SoftSlider'
export { default as SoftSplitHorizontalSlider } from './components/SoftSliders/SoftSplitHorizontalSlider'
export { default as SoftSplitVerticalSlider } from './components/SoftSliders/SoftSplitVerticalSlider'
export { default as SoftVerticalSlider } from './components/SoftSliders/SoftVerticalSlider'
export type { SoftSwitchProps } from './components/SoftSwitch/SoftSwitch'
export { default as SoftSwitch } from './components/SoftSwitch/SoftSwitch'
export type { SoftTab, SoftTabsProps } from './components/SoftTabs/SoftTabs'
export { default as SoftTabs } from './components/SoftTabs/SoftTabs'
export type { SoftTextProps } from './components/SoftText/SoftText'
export {
  default as SoftText,
  SoftTextVariant,
} from './components/SoftText/SoftText'
export * from './theming/constants'
// ─── Theming & Hooks ─────────────────────────────────────────────────────────────────
export * from './theming/contexts/SoftThemeProvider'
export * from './theming/hooks/useMeasuredSize'
export * from './theming/hooks/useSoftLayers'
export * from './theming/hooks/useSoftTheme'
export * from './theming/hooks/useSoftUIPrewarm'
export * from './theming/themes'
export * from './theming/util/colors'
