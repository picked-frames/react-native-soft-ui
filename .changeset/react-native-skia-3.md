---
"react-native-soft-ui": minor
---

Move to React Native Skia 3 (Graphite). The Skia peer dependency is now `react-native-skia@>=3.0.0`, replacing `@shopify/react-native-skia`. To upgrade, uninstall `@shopify/react-native-skia`, install `react-native-skia`, and set your Android `minSdkVersion` to 26 or higher (Skia 3 renders with Vulkan on Android). Android devices without a Vulkan 1.1 GPU, including many emulators, draw no Skia surfaces at all, so soft components lose their shadows and fills there; stay on `@shopify/react-native-skia` 2.x and react-native-soft-ui 0.1.x if you need those devices. In development, `SoftThemeProvider` warns once when Skia has no usable GPU on Android or is rendering on SwiftShader. `SoftCheckbox` and `SoftRadioButton` now size their canvas from `onLayout`, following Skia 3's `useCanvasSize`.
