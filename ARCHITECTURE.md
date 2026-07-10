# react-native-soft-ui — Architecture & Functionality Reference

A Skia-based **neumorphic** (with optional **glassmorphic**) UI component library for React Native, built on Expo. This document is a complete map of how the library works, intended as a fast-onboarding reference for development.

> Status: ~60% complete, active development. Expo SDK 56 (RN 0.85 / React 19.2), pure CNG/managed project, runs in Expo Go.

---

## 1. Tech stack & big picture

- **Rendering:** `@shopify/react-native-skia` draws every neumorphic effect via stacked `Box`/`BoxShadow` nodes. `SoftGlassCard` is the one exception — it uses a custom SkSL runtime shader + `expo-blur`.
- **Animation:** `react-native-reanimated` (v4 + `react-native-worklets`) shared/derived values; geometry is computed in `useDerivedValue` so it stays on the UI thread.
- **Gestures:** `react-native-gesture-handler` (`Gesture.Pan`) powers sliders.
- **Color math:** `tinycolor2` for HSL manipulation and WCAG contrast.
- **Navigation (example app):** `expo-router` (file-based, `Slot`-only).

**Core idea:** every neumorphic element is the same "onion" of three concentric rounded rects — an outer **lip** (carries drop shadows), a thin **gap** (outline ring), and a **surface** (the face, carries inner shadows). A single `pressed` boolean flips the surface's inner shadows to switch between raised and inset looks. A virtual light direction controls all shadow offsets.

---

## 2. Project structure

```
theming/
  constants.ts                 all magic numbers (widths, shadow tiers, light multipliers)
  themes.ts                    6 predefined ISoftTheme palettes
  contexts/SoftThemeProvider   theme context + updateTheme
  hooks/useSoftTheme           consume theme (dev fallback to DeusEx)
  hooks/useSoftLayers          lip/gap/surface geometry (variant: 'default' | 'small')
  util/colors.ts               getColorsFromRootAndAccent, getMinimallyCompliant, withOpacity
components/
  art-components/              Skia primitives: Surface, OuterShadows, SmallOuterShadows, Gap, GripLines, GripDots, KnobShadow, KnobFace, KnobDimple, KnobHandle
  SoftButton/ (+ LoadingProgress)
  SoftCard/  SoftGlassCard/  SoftText/  SoftBackground/
  SoftSwitch/  SoftCheckbox/  SoftRadioButton/  SoftRadioGroup/
  SoftSliders/                SoftSlider (base) + 4 thin orientation/split wrappers
  SoftKnob/                   rotary knob (tap / drag / two-finger rotation)
utils/shader.ts                glsl tagged-template helper
app/                           expo-router demo app (menu, per-component demos, 2 layouts)
```

---

## 3. The neumorphic system (foundation)

### 3.1 Theme model — `theming/contexts/SoftThemeProvider.tsx`

`ISoftTheme` (the resolved theme) fields:

| Field | Meaning |
|---|---|
| `name` | Theme identifier |
| `colorRoot` | Base surface color; everything derives from it |
| `colorAccent` | Brand/accent color; derives `colorGap`, used for active states |
| `colorFont` | Text color, WCAG-AA tuned against root |
| `colorLight` / `colorDark` | Highlight / shadow shades (root ±5% lightness, −10% saturation) |
| `colorSlightLight` / `colorSlightDark` | Subtle ±2.5% shades for gradients |
| `colorGap` | Soft decorative edge ring — a desaturated accent tint kept just above 3:1 against colorLight |
| `lightFromDirection` | `LightDirection` enum: `TOP_LEFT \| TOP_RIGHT \| BOTTOM_LEFT \| BOTTOM_RIGHT` |
| `lightAngle` (optional) | Arbitrary light angle in degrees (0 = from top, clockwise +); overrides `lightFromDirection`. Non-finite → falls back to the corner preset + a `__DEV__` warning. |
| `isDark` | Whether root is dark (recomputed on update) |

`ISoftThemeInput` requires only `name`, `colorRoot`, `colorAccent`; the rest are optional and derived.

`SoftThemeProvider({ defaultTheme, children })` holds the theme in state. `updateTheme(input)` derives a palette from `input.colorRoot/colorAccent`, then overlays any explicit fields from `input` (input wins), and recomputes `isDark`. Runtime theme switching is a first-class feature (see radio-demo).

`useSoftTheme()` returns `{ ...theme, updateTheme }`. In `__DEV__` it falls back to `SoftThemeDeusEx` + no-op if used outside a provider (survives hot reload); in production it throws.

**`<SoftThemeScope override={Partial<ISoftThemeInput>}>`** — one-off colouring of a subtree without touching the global theme. It reads the parent theme from context, merges the partial override (re-deriving shadows/gap/font/slights via `getColorsFromRootAndAccent` when `colorRoot`/`colorAccent` change, re-running the accent 3:1 nudge and on-accent-font derivation, and re-resolving light only if the override touches it), and re-provides the merged theme. Because it works through context it **cascades to nested and composed components for free** (e.g. a `SoftChip` inside a red scope gets the red fill automatically) and the accessibility guardrails/resolution apply to the override too. `updateTheme` still targets the root theme. The shared resolution helpers `ensureAccentContrast`/`deriveOnAccentColor` (in `colors.ts`) are used by both the provider and the scope so they stay in sync.

**Predefined themes** (`theming/themes.ts`), all `TOP_LEFT` + `lightAngle: -20`. Each is now built by a `makeTheme(name, root, accent)` helper that spreads `getColorsFromRootAndAccent(root, accent)` — so a theme is defined by just its two meaningful colors and the whole neumorphic shadow/gap/font palette is derived (roots kept in a comfortable lightness range, accents ≥3:1 vs root). The set (6, alternating dark/light in cycle order): `SoftThemeDeusEx` (dark charcoal/gold — the example app's default + dev fallback), `SoftThemeFlume` (light airy blue), `SoftThemeAmped` (dark indigo/electric-cyan), `SoftThemeLinen` (light warm cream/amber), `SoftThemeNocturne` (dark navy/violet), `SoftThemeSage` (light sage/emerald). Exported as an ordered `softThemes[]` which `DemoHeader`/`amped-layout` cycle via the top-right palette button. (July 2026 overhaul: removed `Sierra117`; renamed `*Accessible`→clean names; retuned + added Linen/Nocturne/Sage.)

### 3.2 Color derivation — `theming/util/colors.ts`

- `getColorsFromRootAndAccent(colorRoot, colorAccent)` → returns all color fields + `isDark` (NOT `name`/`lightFromDirection`). Math: `colorLight` = root +5% L / −10% S; `colorDark` = root −5% L / −10% S; `colorSlight*` = ±2.5% L at full saturation; `colorFont` = WCAG-compliant black/white pulled toward root; `colorGap` = soft desaturated accent tint (`softenToContrast`) kept just above 3:1 against `colorLight` — a gentle decorative seam, not a hard outline. A `__DEV__` guardrail warns if the root lightness is < 0.05 or > 0.95, where the ±0.05 shadow derivation clamps at black/white and one shadow side can't reach full strength (fires for custom `SoftButton color=` and `updateTheme` roots; bundled roots are all in range — Flume is closest at 0.949).
- `getMinimallyCompliant(target, bg, minContrast = 4.5)` → nudges target's lightness in 1% steps (darkening first, then lightening) until WCAG contrast is met; falls back to pure black/white. Used widely to keep icons/text legible over accent/custom fills.
- `withOpacity(color, opacity)` → sets alpha via `toHex8String()`, preserving the alpha channel. Used by the slider fill gradient and the glass-card border.

### 3.3 Layer geometry — `useSoftLayers`

Takes a Skia `SkSize`, an optional `cornerRadius` (default `CORNER_RADIUS = 12`), and a `variant` (`'default'` | `'small'`, default `'default'`); returns three `DerivedValue<SkRRect>`:

- **`lip`** — outer, inset by `SHADOW_OFFSET` (8) / `SMALL_SHADOW_OFFSET` (5). Hosts outer drop shadows.
- **`gap`** — inset `+LIP_WIDTH` (2). Outline ring.
- **`surface`** — inset `+LIP_WIDTH + GAP_WIDTH` (2+1). The face.

`variant: 'small'` swaps `SHADOW_OFFSET` (8) for `SMALL_SHADOW_OFFSET` (5) — used by checkbox, radio, switch thumb, and slider thumb — and all widths/heights/radii are clamped to ≥ 0. Consumption: `const { lip, gap, surface } = useSoftLayers(size, radius)` (append `, 'small'` for small controls), then render `<OuterShadows lip>` → `<Gap gap>` → `<Surface surface>` in a Skia `<Canvas>`.

### 3.4 Skia primitives — `components/art-components/`

- **`Surface`** — the face. `Box` filled `colorRoot` + two **inner** `BoxShadow`s (highlight on the lit side, shadow on the far side) for a raised look. **`pressed` swaps those colors** → inset look. When not pressed, adds two 1px inner "shine" shadows for a crisp bevel. This single prop drives raised vs inset everywhere.
- **`OuterShadows`** — `Box` filled `colorRoot` + six outer `BoxShadow`s (3 dark tiers toward the shadow corner, 3 light tiers toward the lit corner) for the floating/extruded look.
- **`SmallOuterShadows`** — same but 2 tiers × `shadowScale 0.5` for small controls.
- **`Gap`** — single `Box` filled `colorGap` (the outline ring).

Light direction: `resolveLightVector(lightFromDirection)` → a normalized `{dx, dy}` pointing toward the light; its signs flip highlight vs shadow offsets. A theme's `lightFromDirection` is either a `LightDirection` corner preset OR — when the theme sets `lightAngle` (degrees, 0 = from top, clockwise +) — a raw unit vector the provider derives via `getLightVector`. Corner presets map to angles (∓45 / ∓135). Vectors are unit length (the old `LIGHT_DIRECTION_MULTIPLIERS` ±1 map was √2 too long on the diagonals and was removed). `Gap` is direction-agnostic; only `Surface` reacts to `pressed`.

### 3.5 Constants — `theming/constants.ts`

`GAP_WIDTH=1`, `LIP_WIDTH=2`, `SHINE_WIDTH=1`, `CORNER_RADIUS=12`; outer shadow tiers length `2/3/5` & blur `1/2/3`; inner shadow length/blur `4/4`; `SHADOW_OFFSET=8` (=tier3 len+blur), `SMALL_SHADOW_OFFSET=5` (=tier2 len+blur); `CONTENT_SHADOW_MARGIN=SHADOW_OFFSET+LIP_WIDTH` (=10 — margin to align plain sibling content, e.g. a label, with a default-offset component's gap edge) & `SMALL_CONTENT_SHADOW_MARGIN=SMALL_SHADOW_OFFSET+LIP_WIDTH` (=7 — same for `small`-offset components: chip/divider/progress); `PRESSED_SCALE=0.95`, `PRESSED_OPACITY=0.85`, `DISABLED_OPACITY=0.4`. Also `DURATION={fast:150,base:200,slow:300,loop:1200}` (shared animation timing tokens — use these, not inline ms), `MIN_TOUCH_TARGET=44`, `SMALL_SHADOW_SCALE=0.5`. Light is resolved to unit `{dx, dy}` via `getLightVector`/`resolveLightVector` (in SoftThemeProvider), not a constants map.

### 3.6 Shared conventions (follow these for new components)

- **Timing:** animate with the `DURATION` tokens (fast/base/slow/loop), never inline millisecond literals.
- **Measurement:** for content-sized Skia components use `useMeasuredSize()` (`theming/hooks/useMeasuredSize` — onLayout + state, with an equality guard), NOT Skia's `useCanvasSize` (it measures once and goes stale after navigation).
- **Motion:** gate any infinite/looping animation on reanimated's `useReducedMotion()` and `cancelAnimation()` when the loop stops.
- **Touch targets:** pad small controls to `MIN_TOUCH_TARGET` (44) via `hitSlop`, not by growing their visual size.
- **Sizing vocabulary (three shape categories):** BOX components expose `width`, `height`, `fullWidth`, `borderRadius` (Button/Card/Input/Select/Tabs/GlassCard); BAR components `orientation`, `length`, `thickness`, `borderRadius` (Divider/Progress); RADIAL components `size`, `thickness` (CircularProgress/Knob). `borderRadius` defaults to `CORNER_RADIUS` in the destructure.
- **Native-prop passthrough:** container/leaf components extend the underlying RN prop type and spread `...rest` AFTER their fixed props so callers can override — SoftText`extends TextProps`, Button `PressableProps`, Input `TextInputProps`, and Card/GlassCard/Tabs/Progress/CircularProgress/Divider `ViewProps`. Gesture/handler-heavy controls (Switch/Checkbox/Radio/Chip/Slider/Knob/Select trigger) deliberately do NOT, to avoid clobbering internal handlers.
- **Shader color uniforms:** parse colors with `hexToRgb` (`theming/util/colors`) → normalized `[r,g,b]`.
- **Shadows:** `OuterShadows` takes `variant?: 'default'|'small'`; `SmallOuterShadows` is a thin delegate.

---

## 4. Glassmorphism — `SoftGlassCard`

The only component that doesn't use the neumorphic layer system. It achieves real frosted glass via:
1. `expo-blur` `<BlurView>` (prop `intensity`, default 40) for an actual backdrop blur of content behind it.
2. A procedural **SkSL runtime shader** (`liquidGlassSource`, built with the `glsl` helper from `utils/shader.ts`) drawn in a Skia `<Canvas><Fill><Shader>`: rounded-box SDF clip + surface normal → Fresnel rim + specular highlight + edge glow, tinted by the theme's `colorLight`.
3. A 1px hairline `RoundedRect` stroke border.

Props: `children`, `style`, `borderRadius` (24), `intensity` (40). `pointerEvents="none"` on the canvas so it never blocks touches. Static (no time uniform / animation). The shader string is assembled with the `glsl` helper from `utils/shader.ts`.

---

## 5. Component catalog

All interactive components are `memo`-ized; layout-only ones are not. **`accessibilityLabel` is a required prop** on SoftSwitch, SoftCheckbox, SoftRadioButton, and the sliders (they have no text to derive an accessible name from); it stays optional on SoftButton, which derives its name from text children. **Switch/Checkbox/RadioGroup are fully controlled** (no internal value state). The "active" state of Switch(minimal)/Checkbox/RadioButton is a **color swap** (passing the accent palette into `Surface`), not a transition — the only animated selection is the switch thumb slide + glow.

| Component | Key props | Notes |
|---|---|---|
| **SoftButton** (+ LoadingProgress) | `children`, `color`, `borderRadius` (12), `height`/`width`/`fullWidth`, `pulse`, `disabled`, + all `PressableProps` | Skia canvas (OuterShadows→Gap→[LoadingProgress]→Surface) + `Pressable` overlay. Press: Reanimated scale `0.95`/opacity `0.85` + re-renders `Surface pressed`. `color` derives a full custom palette. `pulse` = accent glow ring (loading). Disabled hides canvas, flat `colorLight` fill. |
| **SoftCard** | `width`/`height` (100%), `borderRadius` (12), `inset`, `children` | Non-interactive container. `inset` → concave `Surface`; otherwise `OuterShadows`. Used as a general container (and as a circular photo frame in flume). |
| **SoftGlassCard** | `borderRadius` (24), `intensity` (40), `style`, `children` | See §4. |
| **SoftText** | `variant` (`normal`/`bold`/`italic`/`heading`/`subtext`/`caption`), + `TextProps` | Theme `colorFont`; size/weight per variant (heading 24/500, normal 16/300, caption 12/300 italic, etc.); caps Dynamic Type at 1.1×. |
| **SoftBackground** | `children` (required) | Full-screen `expo-linear-gradient` from `colorSlightLight`→`colorSlightDark`, direction derived from the resolved light vector (corner or angle). |
| **SoftSwitch** | `value` (required), `onValueChange`, `variant` (`soft`/`minimal`/`rectangular`), `showLabels` (true), `disabled`, `onGlowColor`, `offGlowColor` | Fixed 90×48. Track = a raised `OuterShadows` lip around an inset (`Surface pressed`) channel (both variants), + a raised thumb that animates (translate 200ms) with accent glow when on. `minimal` drops the thumb shadows and fills the channel with the accent when on. `rectangular` renders identically to `soft` but with lightly-rounded (not pill) corners — `RECTANGULAR_TRACK_RADIUS` / `RECTANGULAR_THUMB_RADIUS` instead of the half-height pill radii — a **square** thumb (`thumbWidth = THUMB_HEIGHT` vs the soft `THUMB_HEIGHT*1.5` rectangle), and a 2×2 grip of raised bumps (`GripDots`) instead of the knurled `GripLines` — each bump is a `colorRoot` `Circle` with two inner `Shadow`s (light toward the light source, dark away) so it reads as a convex, extruding neumorphic surface. `GripDots` takes a pre-resolved `light` vector (SoftSwitch resolves `lightFromDirection` and passes it in) rather than resolving the theme itself; its inner-shadow `len`/`blur` (radius·1.1 / radius·0.45) are tuned so the bump reads clearly convex. The OFF/ON track labels animate opacity (`withTiming` 200ms) and follow the standard convention — the label shows the CURRENT state on the exposed side of the track: ON sits left (shown when on / thumb right), OFF sits right (shown when off / thumb left); each fades out while the thumb covers it so it never peeks around the narrower thumbs. Accent backlight glow beneath the thumb: `colorAccent` `Box` + `BlurMask` (blur 10), opacity eased 0→0.9 when on, sized `glowExtent` as a fixed multiple of `THUMB_WIDTH` (the *default* thumb width, not the per-variant `thumbWidth`, so the trail reaches the same distance for every variant) and `GLOW_HEIGHT = THUMB_HEIGHT+8` for a broad bloom, and wrapped in a `<Group clip={trackSurface}>` so the light is bounded by the inset channel's walls (no bleed over the raised lip or outside the switch) — it's a backlight recessed in the track. `onGlowColor` (default = accent) sets the on-state glow; `offGlowColor` (default none = no glow while off) adds an off-state glow — the two are separate clipped `Box`es whose opacities cross-fade on toggle. Each trails into the EXPOSED side of the channel (opposite the thumb): the on-glow extends left of the thumb center (`onGlowRect`), the off-glow extends right (`offGlowRect`), so the light is always visible beside the thumb rather than hidden behind it. Per-variant values (`trackRadius`, `thumbRadius`, `thumbWidth`, and its derived `thumbCanvasWidth`/`thumbOnPosition`/`glowExtent`) are resolved in the component and feed `useSoftLayers`, the thumb canvas, the ON translate, and the glow rrect. |
| **SoftCheckbox** | `checked` (required), `onValueChange`, `disabled` | 32px, radius 8. Accent fill + Ionicons checkmark when checked. |
| **SoftRadioButton** | `value` (required), `selected`, `onValueChange(value)`, `disabled` | 32px circle. Accent fill + inner dot when selected. `selected`/`onValueChange` are normally injected by the group. (`onValueChange(value)` replaced the old bare `onPress()` — consistent with Checkbox/Slider.) `hitSlop` pads to a 44pt target. |
| **SoftRadioGroup** | `value` (required), `onValueChange`, `direction` (`column`), `gap` (12), `disabled`, `style`, `children` | Clones children that carry a `value` prop, injecting `selected`/`onPress`/`disabled` (recurses through wrappers). Duck-types on presence of `value`. |
| **SoftKnob** (flagship) | `value` (tick index, required), `onValueChange`, `ticks` (≥2, required), `startAngle` (-135), `endAngle` (135), `size` (220), `showTicks` (default true — set false to hide the tick marks), `tickContent` (optional `ReactNode[]`, one per tick — rendered as a radially-positioned RN overlay in place of the ticks, e.g. `[<Sun/>,<Moon/>]` for a light/dark selector; auto-hides ticks unless `showTicks` is set), `litTicks`, `variant` (`dimple`\|`handle`), `liveUpdate` (default true), `disabled`, `accessibilityLabel` (required) | Rotary knob with its own physical shadow language (not the button's flush neumorphism): `KnobShadow` (dark-only drop shadow, background canvas, real z-height), `KnobFace` (flat solid top face + a thick beveled rim that lightens toward the light and darkens on the far side), `KnobDimple` (deep recess). No gap/outline ring. Radial tick arc (~270° default, bottom gap). `variant='dimple'` (default) = a deeply recessed dimple indicator plus a small accent value dot on the flat face (between the dimple and the rim) as a redundant color cue for accessibility; `variant='handle'` = a raised capsule bar (grip/pointer, the `KnobHandle` art-component) with an accent tick at its tip; both rotate via a `Group` transform. Because the handle's neumorphic shading lives inside that rotated group, `KnobHandle` counter-rotates the world light into the bar's local frame (a Reanimated derived vector = light rotated by −angle) so the highlight/shadow stay pinned to the real light as the bar spins, instead of rotating with it (the dimple sidesteps this by being radially symmetric). Tap-to-set, single-finger drag, and two-finger rotation (RNGH `Gesture.Simultaneous(rotation, Exclusive(pan, tap))`); snaps to nearest tick on release. By default (`liveUpdate`) `onValueChange` fires continuously during the spin — the nearest tick, de-duped so it emits only when crossing into a new one — via a shared `emittedTick`; `liveUpdate={false}` reports only the final value on release. `litTicks` lights passed ticks (≤ value) with accent. `adjustable` a11y role with increment/decrement. Angle convention: 0 = up, clockwise positive. |

| **SoftChip** | `label`, `icon`, `selected`, `selectedVariant` (`fill`\|`inset`, default `fill`), `onPress`, `onRemove`, `height` (40), `disabled` | Small chip (small-shadow language). Raised when idle. `selectedVariant='fill'` (default, more accessible) = accent-filled face (palette from `getColorsFromRootAndAccent(accent, accent)`, drop shadow stays theme-colored); the label/icon/check use the theme's resolved `colorAccentFont` (an AA-computed on-accent color, overridable per theme — Flume forces white), plus a trailing checkmark (accents aren't tuned for text contrast, so accent-as-label can fail AA — the fill puts a guaranteed-contrasting color on top, plus a non-color cue). `selectedVariant='inset'` = recessed `Surface` + accent gap ring + accent label (softer, but lower text contrast). Optional leading `icon` as a render prop `(color) => node` (like SoftTabs) so it recolors per state — contrasting on the fill, accent/font otherwise; a leading icon is kept on select, and the selection checkmark always sits trailing (right side), icon or not. Trailing × (`onRemove`). Sizes to content (via `onLayout`, so the outline re-measures when the check toggles). |
| **SoftDivider** | `orientation` (`horizontal`), `thickness` (14, clamped ≥12), `length` (100%), `inset`, `borderRadius` | Decorative separator, small shadows. Raised ridge or `inset` groove; horizontal or vertical. Not interactive (a11y-hidden). Both variants draw on the outer `lip` layer (the deeply-inset `surface` layer collapses at thin sizes). Min thickness ~12 (clamped); same default for both orientations. |
| **SoftProgress** | `value` (0–1), `indeterminate`, `orientation` (`horizontal`), `thickness` (22), `length` (100%), `borderRadius`, `accessibilityLabel` | Inset (recessed) track + accent fill `Box` (with a soft top sheen). Determinate eases the fill via a shared value; `indeterminate` loops a ~35%-wide sweep. Horizontal fills left→right; vertical fills bottom→up. `role="progressbar"`. |
| **SoftCircularProgress** | `value` (0–1), `indeterminate`, `size` (120), `thickness` (14), `children`, `accessibilityLabel` | Recessed ring (`Circle` stroke in `colorRoot` carved with two opposing inner `Shadow`s along the light axis — a real inset trough) + accent arc. Arc = a full-circle `Path` (built via `Skia.PathBuilder.Make().addArc(oval,-90,360).build()` — the non-deprecated builder API; `SkPath.addArc()` is deprecated) trimmed via animated `end` (determinate) or a fixed 0.25 arc in a spinning `Group` (indeterminate); `BlurMask style="solid"` glow. Centered `children` slot. |
| **SoftTabs** | `tabs` (`{key,label?,icon?(color)}[]`), `value`, `onValueChange`, `height` (64), `borderRadius` (18), `fillSelected` (default `false`) | **Segmented control** — "SoftButtons joined at the sides" (rebuilt July 2026 from the old floating-carve model). One extruded pill (`OuterShadows` + `Gap` + raised `Surface` via `useSoftLayers`) divided into N equal segments. `TabsCanvas` draws it all in a single `onLayout`-sized Skia canvas: the raised base (unselected tabs read against it), thin `colorGap` seam `Rect`s (width `GAP_WIDTH`) at each internal boundary, and the **selected** tab as a key *pressed into* the surface. That key is a per-corner rounded `Path` (`makeSegmentPath` via `arcToTangent` — radius 0 = square corner) so **end** segments round only their outer corners (`surfaceRadius = borderRadius − LIP − GAP`, concentric with the pill) while inner edges stay square; middle segments are fully square → they "join". Two inner `Shadow`s (along the light vector) give the carved look, drawn **last** so the key covers its own adjoining seams (its edges become the division). `fillSelected` toggles the key's treatment: **false** (default) = a plain `colorRoot` carve with the theme's `colorLight`/`colorDark` inset shadows and an **accent** label/icon; **true** = an accent-filled key (`colorAccent` + accent-derived `darken/lighten(9)` shadows) with the on-accent `colorAccentFont` label/icon. Content row is `position:absolute` inset by `SURFACE_INSET` (=`SHADOW_OFFSET+LIP+GAP`) so flex cells overlay the segments; the active label/icon scale to `PRESSED_SCALE` (0.95, 150ms). `icon` is a render prop so it recolors per state. |
| **SoftInput** | `height` (52), `fullWidth`, `borderRadius` (12), `accessibilityLabel`, + `TextInputProps` | Inset field: `Gap` **then** `Surface pressed` (order matters — Gap is a filled rrect and must sit *behind* the surface), with a `TextInput` overlaid inset by SHADOW_OFFSET+LIP+GAP. The gap ring switches to accent while focused. |
| **SoftSelect** | `options` (`{label,value}[]`), `value`, `onValueChange`, `placeholder`, `height` (52), `fullWidth`, `borderRadius`, `accessibilityLabel` | Raised neumorphic trigger (label + chevron; gap→accent while open) whose options open in a frosted-glass panel inside a `Modal` — a `BlurView` + the shared `liquidGlassSource` SkSL shader (exported from `SoftGlassCard`) for real liquid-glass highlights/fresnel, same as SoftGlassCard. Anchored to the trigger's outer visible edge (inset by `SHADOW_OFFSET`) via `measureInWindow` so the panel fully covers the control; flips above if it would overflow the screen bottom. Selected row shows accent text + checkmark. Glass options over a neumorphic trigger. |

Icons come from `@expo/vector-icons` (Ionicons / FontAwesome5).

---

## 6. Slider family — `components/SoftSliders/`

**One base + four 12–16 line wrappers.** `SoftSlider.tsx` (322 lines) holds all logic; `SoftHorizontalSlider`, `SoftVerticalSlider`, `SoftSplitHorizontalSlider`, `SoftSplitVerticalSlider` just hard-code `orientation` and (for split) `split` and spread the rest.

Base `SoftSliderProps`: `value` (0), `onValueChange`, `min` (0), `max` (1), `orientation` (required), `split` (false), `thumbVariant` (`default` | `long`), `disabled` (false), `accessibilityLabel`. Wrappers expose `value`/`onValueChange`/`min`/`max`/`thumbVariant`/`disabled`/`accessibilityLabel`.

- **Gestures:** `Gesture.Pan` on the **thumb only** (no tap-to-seek). Delta-based (`changeX`/`changeY`) in worklets; clamps and maps pixels→value; vertical is inverted (drag up = higher). `runOnJS(onValueChange)` fires continuously.
- **Controlled-ish:** thumb position is internal during drag; a sync effect aligns it to the `value` prop when not dragging — works controlled (feed value back) or uncontrolled (ignore the callback).
- **Split:** fill grows from the track **center** toward the thumb (bipolar values like pan/EQ).
- **Rendering:** track canvas (`Surface pressed` groove + accent fill `Box` with `BlurMask` glow + `LinearGradient` fill). Thumb canvas: `default` = round knob (`SmallOuterShadows` + `Surface pressed`) with accent dot; `long` = raised pill (`SmallOuterShadows` + `Gap` + `Surface`) **without** the accent dot.
- **A11y / value model:** `accessibilityRole="adjustable"` with `accessibilityValue` + increment/decrement actions; `disabled` blocks the gesture, dims to `DISABLED_OPACITY`, and sets the a11y disabled state. Travel is edge-based on both axes (thumb stays within the track). Continuous — no `step`, range, or two-thumb yet.

---

## 7. Example app — `app/` (expo-router)

- **`_layout.tsx`:** `GestureHandlerRootView` → `Suspense` → `SoftThemeProvider defaultTheme={SoftThemeDeusEx}` → `StatusBar` (driven by `isDark`) → `<Slot/>`. File-based routing, `router.push`/`router.back`.
- **`index.tsx`:** `SoftBackground` → `SafeAreaView` → a `ScrollFade` wrapping the `ScrollView` (two `MenuSection`s: Layout Examples Flume/Amped; Components), so content fades to transparent at the top/bottom edges. `SoftButton` rows navigate.
- **`DemoHeader`** (`app/components/DemoHeader`): `{ title }` — circular back button (Ionicons chevron + `router.back()`), centered bold title, spacer. Shared chrome for most screens.
- **`ScrollFade`** (`app/components/ScrollFade`): `{ children, fade=32, edges?:{top?,bottom?}, style? }` — fades scroll content to **transparent** at the top/bottom edges (gradual transparency revealing the background — no blur/glass). Wraps a `ScrollView`/`FlatList` in a `MaskedView` whose `maskElement` is a vertical `expo-linear-gradient` (`transparent → black → black → transparent`); the mask reads the gradient's alpha, so content dissolves at the edges. Measures its own height (`onLayout`) to convert the px `fade` depth into gradient stops (clamped ≤0.5 so the bands can't cross); renders children unmasked until measured to avoid a flash. Theme-agnostic (it just reveals whatever's behind — no tint needed); scrolling/touches pass through. Uses `@react-native-masked-view/masked-view` (already bundled via expo-router / React Navigation → works in Expo Go). **Applied to every demo screen that has a scroll view** (index + all the `*-demo` screens); each screen's content style also gets `paddingTop: 32` (= the fade depth) so the first item is fully opaque when scrolled to the top. (Superseded an earlier `ScrollEdgeFade` that stacked `expo-blur` bands — the frost read poorly.)
- **Demo screens:** `text-demo` (all 6 variants), `button-demo` (sizes, disabled, custom color, pulse, split rows), `card-demo` (geometries, inset, nested raised+inset), `glass-card-demo` (over a photo background, animated glass), `switch-demo` (soft/minimal × disabled), `checkbox-demo`, `radio-demo` (**live theme switching** via `updateTheme`), and four slider demos.
- **Layout showcases:** `amped-layout` (EQ "MODIFY SOUND" — split vertical long-thumb sliders, minimal switch, save/preview), `flume-layout` (music player "PLAYING NOW" — circular SoftCard photo frame, horizontal slider, accented play button).

**Patterns to copy:** the provider order; the screen scaffold (`SoftBackground` → `SafeAreaView` → `DemoHeader` → `ScrollView`); `getMinimallyCompliant(fg, bg)` for legible icons/text over accent/custom surfaces; runtime theming via `updateTheme(SoftTheme*)`; aligning layout to `SHADOW_OFFSET`.

---

## 8. Known issues, rough edges & improvement opportunities

Consolidated from a full read of the source, then updated after the June 2026 polish pass.

**Done in the June 2026 pass:**
- **Accessibility** — `accessibilityRole`/`accessibilityState` on button, switch, checkbox, radio(+group); sliders are `adjustable` with `accessibilityValue` + increment/decrement actions. `accessibilityLabel` is now **required** (TypeScript) on switch/checkbox/radio/sliders, optional on button. A `__DEV__` WCAG guardrail in `SoftThemeProvider` warns when a theme's text contrast (`colorFont`/`colorRoot` < 4.5:1), gap-outline contrast (`colorGap`/`colorLight` < 3:1), or **accent-fill contrast** (`colorAccent`/`colorRoot` < 3:1) is too low. The accent/root 3:1 rule (WCAG 1.4.11) keeps accent fills — button `color=`, chip fill, progress, active states — perceivable against the surface; the provider also auto-nudges the exposed `colorAccent` to ≥ 3:1 via `getMinimallyCompliant` (a no-op when a theme already complies, a safety net for custom/`updateTheme` themes). Separately, **on-accent text/icons** (chip `fill` label/check/icon) use `colorAccentFont` — an optional per-theme override, else an auto-derived AA (4.5:1) color against the resolved accent; a fourth `__DEV__` check warns if a theme-supplied `colorAccentFont` is < 4.5:1 on its accent. FlumeAccessible's accent was deepened `#759bff` → `#3069ff` (2.32 → 3.99:1 vs root) so that its chosen white on-accent color clears AA (4.57:1); the other three themes already passed and derive their on-accent color automatically.
- **Bugs fixed** — `withOpacity` preserves alpha; layer geometry clamps to ≥ 0; vertical slider travel is edge-based so `long` thumbs stay within the track.
- **API** — radius prop unified to `borderRadius` everywhere; `disabled` added to all sliders.
- **Cleanup** — `useSoftLayers`/`useSmallSoftLayers` consolidated into one `variant`-parameterized hook; removed dead `frag` + unused `OuterShadows` import + stale comments + unused demo imports + demo `console.log`s.

**Remaining / known:**
- `long` thumb lacks the accent indicator the `default` thumb has.
- Sliders are continuous only — no `step`, range, or two-thumb support; no tap-to-seek (drag the thumb).
- `updateTheme` can't update a single color without re-supplying `colorRoot`/`colorAccent` (contradicts the `ISoftThemeInput` "rest are derived" contract).
- The hand-tuned predefined themes won't exactly match `getColorsFromRootAndAccent` output.

**Planned / unstarted components**: `SoftBadge` (only one left). `SoftCircularProgress`, `SoftDivider`, `SoftInput`, `SoftProgress`, `SoftSelect`, `SoftTabs` were all built July 2026, plus a new `SoftChip` (see §5). (`SoftKnob` is the flagship.)
