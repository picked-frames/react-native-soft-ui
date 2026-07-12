# react-native-soft-ui

## 0.1.1

### Patch Changes

- [`ea48e22`](https://github.com/picked-frames/react-native-soft-ui/commit/ea48e220e284b33a5d3a394af904125a6970a5ff) Thanks [@picked-frames](https://github.com/picked-frames)! - Add TSDoc documentation across the public API — component descriptions, `@example` usage blocks, and per-prop docs (with defaults, units, and ranges) for every exported component, hook, type, and theming utility. This improves editor IntelliSense and autocompletion.

  Also removes two props that were declared but had no effect: `SoftGlassCard`'s `intensity` (the blur uses the platform default on both platforms) and `SoftKnob`'s `litTicks` (present ticks are always lit).

## 0.1.0

### Minor Changes

- [`46b7e8f`](https://github.com/picked-frames/react-native-soft-ui/commit/46b7e8ff8a02a9a79145fcc4845b8aa4a33f7902) Thanks [@bryce-mcmath](https://github.com/bryce-mcmath)! - Initial release of `react-native-soft-ui` — a neumorphic (soft UI) component library for React Native & Expo, rendered with Skia and animated with Reanimated.

  Includes `SoftButton`, `SoftCard`, `SoftGlassCard`, `SoftInput`, `SoftSelect`, `SoftSwitch`, `SoftCheckbox`, `SoftRadioButton`/`SoftRadioGroup`, `SoftChip`, `SoftDivider`, `SoftProgress`, `SoftCircularProgress`, `SoftTabs`, `SoftKnob`, the slider family (`SoftHorizontalSlider`, `SoftVerticalSlider`, split variants), `SoftText`, and `SoftBackground` — plus a theming system with a bundled theme set, runtime theme switching (`SoftThemeProvider` / `updateTheme`), scoped per-subtree overrides (`SoftThemeScope`), and a `useSoftUIPrewarm` hook.
