// ─── Components ──────────────────────────────────────────────────────────────
export { default as SoftBackground } from './components/SoftBackground/SoftBackground'

export { default as SoftButton } from './components/SoftButton/SoftButton'
export type { SoftButtonProps } from './components/SoftButton/SoftButton'
export { default as LoadingProgress } from './components/SoftButton/LoadingProgress'
export type { LoadingProgressProps } from './components/SoftButton/LoadingProgress'

export { default as SoftCard } from './components/SoftCard/SoftCard'
export type { SoftCardProps } from './components/SoftCard/SoftCard'

export { default as SoftGlassCard } from './components/SoftGlassCard/SoftGlassCard'
export type { SoftGlassCardProps } from './components/SoftGlassCard/SoftGlassCard'

export { default as SoftText } from './components/SoftText/SoftText'
export { SoftTextVariant } from './components/SoftText/SoftText'
export type { SoftTextProps } from './components/SoftText/SoftText'

export { default as SoftSwitch } from './components/SoftSwitch/SoftSwitch'
export type { SoftSwitchProps } from './components/SoftSwitch/SoftSwitch'

export { default as SoftCheckbox } from './components/SoftCheckbox/SoftCheckbox'
export type { SoftCheckboxProps } from './components/SoftCheckbox/SoftCheckbox'

export { default as SoftRadioButton } from './components/SoftRadioButton/SoftRadioButton'
export type { SoftRadioButtonProps } from './components/SoftRadioButton/SoftRadioButton'
export { default as SoftRadioGroup } from './components/SoftRadioGroup/SoftRadioGroup'
export type { SoftRadioGroupProps } from './components/SoftRadioGroup/SoftRadioGroup'

export { default as SoftChip } from './components/SoftChip/SoftChip'
export type { SoftChipProps } from './components/SoftChip/SoftChip'

export { default as SoftDivider } from './components/SoftDivider/SoftDivider'
export type { SoftDividerProps } from './components/SoftDivider/SoftDivider'

export { default as SoftProgress } from './components/SoftProgress/SoftProgress'
export type { SoftProgressProps } from './components/SoftProgress/SoftProgress'
export { default as SoftCircularProgress } from './components/SoftCircularProgress/SoftCircularProgress'
export type { SoftCircularProgressProps } from './components/SoftCircularProgress/SoftCircularProgress'

export { default as SoftTabs } from './components/SoftTabs/SoftTabs'
export type { SoftTab, SoftTabsProps } from './components/SoftTabs/SoftTabs'

export { default as SoftInput } from './components/SoftInput/SoftInput'
export type { SoftInputProps } from './components/SoftInput/SoftInput'

export { default as SoftSelect } from './components/SoftSelect/SoftSelect'
export type { SoftSelectOption, SoftSelectProps } from './components/SoftSelect/SoftSelect'

export { default as SoftKnob } from './components/SoftKnob/SoftKnob'
export type { SoftKnobProps } from './components/SoftKnob/SoftKnob'

// ─── Sliders ─────────────────────────────────────────────────────────────────
export { default as SoftSlider } from './components/SoftSliders/SoftSlider'
export type {
  SoftSliderProps,
  SoftSliderPublicProps,
} from './components/SoftSliders/SoftSlider'
export { default as SoftVerticalSlider } from './components/SoftSliders/SoftVerticalSlider'
export { default as SoftHorizontalSlider } from './components/SoftSliders/SoftHorizontalSlider'
export { default as SoftSplitVerticalSlider } from './components/SoftSliders/SoftSplitVerticalSlider'
export { default as SoftSplitHorizontalSlider } from './components/SoftSliders/SoftSplitHorizontalSlider'

// ─── Theming ─────────────────────────────────────────────────────────────────
// Provider, scope, light-vector helpers, and the theme types.
export * from './theming/contexts/SoftThemeProvider'
// Bundled themes + the ordered `softThemes` array.
export * from './theming/themes'
// Hooks.
export * from './theming/hooks/useSoftTheme'
export * from './theming/hooks/useSoftLayers'
export * from './theming/hooks/useMeasuredSize'
export * from './theming/hooks/useSoftUIPrewarm'
// Color derivation / contrast helpers.
export * from './theming/util/colors'
// Design tokens & neumorphic geometry constants.
export * from './theming/constants'
