# Gesture Browser Game Controller (MVP)

A Chrome/Chromium Manifest V3 extension that tracks one hand in its side panel and sends mapped keyboard events into the active browser tab.

## What is included

- Webcam hand tracking with MediaPipe Hand Landmarker.
- Palm horizontal position maps to Left / Right.
- Open palm maps to Arrow Up (accelerate).
- Closed fist maps to Arrow Down (brake).
- Keys are held while the gesture is active and released when it changes or tracking stops.
- Webcam frames are processed locally in the extension.

## Requirements

- Node.js 18 or newer
- Chrome or another Chromium browser with Manifest V3 side-panel support
- Webcam
- MediaPipe hand model file: `hand_landmarker.task`

## Setup

1. Download the official MediaPipe Hand Landmarker model bundle from the MediaPipe documentation:
   https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker
2. Put the downloaded file in the project `public/` directory and name it exactly:
   `hand_landmarker.task`
3. Install and build:

   ```bash
   npm install
   npm run build
   ```

4. Open `chrome://extensions`.
5. Enable **Developer mode**.
6. Click **Load unpacked** and select this project's `dist/` folder.
7. Open a browser game on an `http://` or `https://` page.
8. Click the extension toolbar icon to open the side panel.
9. Click **Start camera**, allow webcam access, and click the game area to focus it.

## Default gestures

- Move palm left of the centre zone: hold Arrow Left.
- Move palm right of the centre zone: hold Arrow Right.
- Open palm (four fingers extended): hold Arrow Up.
- Closed fist (zero or one finger extended): hold Arrow Down.
- Centre + relaxed hand: release keys.

Steering and acceleration/braking can happen together.

## Important compatibility limitation

This extension sends synthetic DOM `KeyboardEvent` objects from a content script. These events have `isTrusted === false`. Many HTML5 games that listen for ordinary `keydown` / `keyup` events will work, but games that require trusted physical keyboard input, use unusual input systems, run inside cross-origin iframes, or block automation may ignore them. A normal web extension cannot inject genuine OS-level keyboard events into every browser game. This is therefore a best-effort controller, not a guarantee for all games.

For a game that ignores the events, the next step is a small local companion app that translates gestures into real OS keyboard input; that is a different architecture and may not be permitted by some games.

## Security and privacy

- The extension asks for camera permission only when Start camera is pressed.
- Video is processed locally; this starter does not upload or record video.
- Stop the camera when finished.
- The extension has broad HTTP/HTTPS host access because it is intended to work across game websites. You can narrow `host_permissions` and `content_scripts.matches` to specific game domains.

## Current MVP limitations / next improvements

- The first build uses simple landmark heuristics, not a trained custom gesture classifier.
- It assumes an approximately upright hand for open-palm/fist detection.
- Add calibration, adjustable dead zones, left-handed mode, gesture smoothing, per-game key profiles, and a small on-screen control overlay next.
- Some games use WASD instead of arrow keys; add configurable key mapping for those games.
