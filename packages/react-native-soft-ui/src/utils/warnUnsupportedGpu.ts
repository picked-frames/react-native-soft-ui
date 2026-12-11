import { Platform } from 'react-native'
import { Skia } from 'react-native-skia'

let warned = false

/**
 * Dev-only, once per app: warns when Skia has no usable GPU on Android.
 * React Native Skia 3 renders with Vulkan 1.1, and many Android emulators
 * offer none, or only SwiftShader (a software Vulkan that can stop
 * redrawing after the first frame). Soft UI components then draw without
 * their Skia shadows and fills, and nothing else in the logs says why.
 */
export const warnUnsupportedGpu = () => {
  if (!__DEV__ || warned || Platform.OS !== 'android') return

  let reason: string | null = null
  try {
    const gpu = Skia.gpu
    if (!gpu.isAvailable) {
      // Skia logs its own error with the details (gpu.error).
      reason = 'Skia found no usable GPU'
    } else if (/swiftshader/i.test(gpu.device)) {
      reason = `Skia is rendering on ${gpu.device}, a software Vulkan that can stop redrawing after the first frame`
    }
  } catch {
    return
  }
  if (reason == null) return

  warned = true
  console.warn(
    `[soft-ui] ${reason}. Soft UI components may draw without their shadows and fills on this device. React Native Skia 3 needs a Vulkan 1.1 GPU on Android, which many emulators lack: test on a physical device, or on an emulator whose Vulkan runs on the host GPU. To support devices without Vulkan, stay on @shopify/react-native-skia 2.x and react-native-soft-ui 0.1.x.`
  )
}
