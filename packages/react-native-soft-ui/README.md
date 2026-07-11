# react-native-soft-ui

[![npm](https://img.shields.io/npm/v/react-native-soft-ui.svg)](https://www.npmjs.com/package/react-native-soft-ui)
[![license](https://img.shields.io/npm/l/react-native-soft-ui.svg)](./LICENSE)

A neumorphic (soft UI) component library for **React Native & Expo**, rendered with [Skia](https://shopify.github.io/react-native-skia/) and animated with [Reanimated](https://docs.swmansion.com/react-native-reanimated/). Every surface is drawn as a real light-and-shadow object, so the whole set re-themes live — including runtime theme switching and scoped per-subtree overrides.

## Features

- **Skia-drawn neumorphism** — extruded and recessed surfaces with directional lighting, not faked with box-shadows.
- **Live theming** — swap the whole palette at runtime; recolor any subtree with `SoftThemeScope`.
- **A full component set** — buttons, cards, inputs, selects, switches, checkboxes, radios, chips, dividers, linear + circular progress, tabs, a rotary knob, and a slider family.
- **Accessible by default** — roles, states, and required labels on interactive controls; respects reduced-motion.
- **Typed** — written in TypeScript with exported prop types.

## Installation

```sh
npm install react-native-soft-ui
```

### Peer dependencies

This library draws with Skia and animates with Reanimated, and uses a few Expo modules. Install the peers into your app (they're listed as `peerDependencies`, so your app owns the versions):

```sh
npx expo install @shopify/react-native-skia react-native-reanimated react-native-gesture-handler expo-blur expo-linear-gradient @expo/vector-icons
```

Follow each library's own setup (notably the Reanimated Babel plugin and wrapping your app in `GestureHandlerRootView`).

> Built and tested against Expo SDK 56 / React Native 0.85. Because it renders with Skia, it runs in a development build or a Skia-enabled Expo Go, not the stock App Store Expo Go.

## Quick start

Wrap your app in a `SoftThemeProvider` (and a `GestureHandlerRootView`), then use components anywhere beneath it:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import {
  SoftThemeProvider,
  SoftBackground,
  SoftButton,
  SoftText,
  SoftThemeDeusEx,
} from 'react-native-soft-ui'

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SoftThemeProvider defaultTheme={SoftThemeDeusEx}>
        <SoftBackground>
          <SoftButton accessibilityLabel="Say hi" onPress={() => {}}>
            <SoftText>Press me</SoftText>
          </SoftButton>
        </SoftBackground>
      </SoftThemeProvider>
    </GestureHandlerRootView>
  )
}
```

`SoftBackground` paints the themed gradient backdrop that the neumorphic surfaces sit on — components read as neumorphic when placed over it.

## Theming

### Switching themes at runtime

`useSoftTheme()` exposes the resolved theme plus `updateTheme(theme)`. Bundled themes are exported individually and as the ordered `softThemes` array:

```tsx
import { useSoftTheme, softThemes } from 'react-native-soft-ui'

function ThemeCycleButton() {
  const { name, updateTheme } = useSoftTheme()
  const next = () => {
    const i = softThemes.findIndex((t) => t.name === name)
    updateTheme(softThemes[(i + 1) % softThemes.length])
  }
  // ...render a button that calls next()
}
```

Build your own with `makeTheme(name, rootColor, accentColor)` — the rest of the palette (shadows, gap, on-accent text, light direction) is derived and contrast-checked for you.

### Scoped overrides

`SoftThemeScope` re-provides a patched theme to a subtree without touching the global theme — ideal for multi-colored indicators:

```tsx
import { SoftThemeScope, SoftCircularProgress } from 'react-native-soft-ui'

<SoftThemeScope override={{ colorAccent: '#22c55e' }}>
  <SoftCircularProgress value={0.72} accessibilityLabel="Protein" />
</SoftThemeScope>
```

## Components

- **Surfaces:** `SoftBackground`, `SoftCard`, `SoftGlassCard`
- **Actions:** `SoftButton`
- **Text:** `SoftText`
- **Inputs:** `SoftInput`, `SoftSelect`, `SoftSwitch`, `SoftCheckbox`, `SoftRadioButton` + `SoftRadioGroup`, `SoftKnob`
- **Sliders:** `SoftHorizontalSlider`, `SoftVerticalSlider`, `SoftSplitHorizontalSlider`, `SoftSplitVerticalSlider`
- **Feedback / nav:** `SoftChip`, `SoftDivider`, `SoftProgress`, `SoftCircularProgress`, `SoftTabs`
- **Theming:** `SoftThemeProvider`, `SoftThemeScope`, `useSoftTheme`, `makeTheme`, `softThemes`, the bundled `SoftTheme*` themes, and design-token/constant exports
- **Performance:** `useSoftUIPrewarm()` — mounts the Skia primitives offscreen once after launch so the first navigation into a Soft UI screen doesn't stutter (most of that first-mount cost is dev-only; measure a release build before reaching for it)

Prop types are exported alongside each component (e.g. `SoftButtonProps`).

## Example app

The [`example/`](https://github.com/picked-frames/react-native-soft-ui/tree/main/example) Expo app is a full showcase — a music player, an EQ, a Git-style project dashboard, a fitness tracker, a form, and a screen per component, all re-theming live.

## Contributing

See [CONTRIBUTING.md](https://github.com/picked-frames/react-native-soft-ui/blob/main/CONTRIBUTING.md).

## License

MIT © [Bryce McMath](https://github.com/picked-frames)
