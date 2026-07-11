# react-native-soft-ui

A neumorphic (soft UI) component library for **React Native & Expo**, rendered with [Skia](https://shopify.github.io/react-native-skia/) and animated with [Reanimated](https://docs.swmansion.com/react-native-reanimated/) — with live, runtime-switchable theming.

This is the monorepo. It contains:

- **[`packages/react-native-soft-ui`](./packages/react-native-soft-ui)** — the published library. **[See its README](./packages/react-native-soft-ui/README.md)** for installation, usage, and the component list.
- **[`example`](./example)** — an Expo showcase app (music player, EQ, Git-style dashboard, fitness tracker, form, and a screen per component), all re-theming live.

## Install (in your app)

```sh
npm install react-native-soft-ui
```

Then install the peer dependencies and follow the [package README](./packages/react-native-soft-ui/README.md#installation).

## Develop

```sh
npm install            # install workspaces
npm run build          # type-build the library (src → lib)
npm run example ios    # run the example app (or: android)
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). AI assistants may help write code changes, but **pull request and issue descriptions must be written by a human.**

## License

MIT © [Bryce McMath](https://github.com/picked-frames) — see [LICENSE](./LICENSE).
