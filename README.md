# React Native Soft UI

A neumorphic UI component library built with [`expo-router`](https://docs.expo.dev/router/introduction/) and [`@shopify/react-native-skia`](https://shopify.github.io/react-native-skia/) for iOS and Android.

## 🚀 How to use

```sh
npm install
npx expo prebuild
npx expo run:ios
# or
npx expo run:android
```

## Components

- **SoftButton** - Neumorphic button with press animations
- **SoftSlider** - Horizontal slider with neumorphic styling
- **SoftCard** - Non-interactive neumorphic container
- **SoftText** - Themed text component
- **SoftBackground** - Neumorphic background with light direction

## ⚡ Performance Optimization

When rendering multiple neumorphic components in a ScrollView, use `removeClippedSubviews={true}` to prevent off-screen Skia Canvas elements from being composited. This avoids hitting GPU compositor layer limits (typically 4-6 layers on mobile devices).

```tsx
<ScrollView removeClippedSubviews={true}>
  {/* Multiple skia Canvas based react-native-soft-ui components */}
</ScrollView>
```

Without this optimization, having 6 or more visible Canvas elements can cause severe performance degradation as the GPU exceeds its compositor layer capacity.

## 📝 Notes

- [Expo Router: Docs](https://docs.expo.dev/router/introduction/)
- [React Native Skia: Docs](https://shopify.github.io/react-native-skia/)

