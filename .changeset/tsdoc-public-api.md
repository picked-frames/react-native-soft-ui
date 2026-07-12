---
"react-native-soft-ui": patch
---

Add TSDoc documentation across the public API — component descriptions, `@example` usage blocks, and per-prop docs (with defaults, units, and ranges) for every exported component, hook, type, and theming utility. This improves editor IntelliSense and autocompletion.

Also removes two props that were declared but had no effect: `SoftGlassCard`'s `intensity` (the blur uses the platform default on both platforms) and `SoftKnob`'s `litTicks` (present ticks are always lit).
