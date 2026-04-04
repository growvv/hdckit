# Capture Screen Notes

## Background

`UiDriver.startCaptureScreen()` ultimately calls the device-side `copyScreen` path exposed by the OpenHarmony `uitest` agent.

In real-device verification on HarmonyOS / OpenHarmony 6 devices, we observed that passing a fractional `scale` directly to the agent could produce broken frames:

- the output frame width/height no longer matched the real display size ratio
- the right edge could contain duplicated or wrapped content
- the same corruption appeared in both single-frame capture and live stream first frame

The issue did not reproduce with `hdc snapshot_display`, which pointed to the `uitest` `copyScreen(scale < 1)` path rather than MJPEG rendering or downstream frame handling.

## Library Behavior

To avoid that device-side scaling bug, `hdckit` now normalizes capture options before starting screen capture:

1. if the caller already provides `width/height`, `hdckit` forwards them as-is
2. if the caller only provides a valid fractional `scale`, `hdckit` first reads `getDisplaySize()`
3. `hdckit` converts the requested scale into explicit target `width/height`
4. `hdckit` sends those explicit dimensions to the agent instead of the original `scale`

If `getDisplaySize()` is unavailable, `hdckit` drops `scale` and falls back to the agent default capture size instead of forwarding a potentially unsafe scaling request.

## Recommended Usage

Prefer explicit dimensions when the caller can compute them:

```js
const displaySize = await uiDriver.getDisplaySize()

await uiDriver.startCaptureScreen(onFrame, {
  width: Math.round(displaySize.width * 0.3),
  height: Math.round(displaySize.height * 0.3),
})
```

Passing `scale` is still supported for compatibility, but it should now be understood as a convenience input that `hdckit` resolves into `width/height` before talking to the device agent.

## Scope

This change is a compatibility workaround in the client library. It does not change the underlying device-side `uitest` agent behavior. If a future agent release fixes `copyScreen(scale < 1)` directly, this normalization remains harmless because explicit `width/height` is already a stable capture contract.
