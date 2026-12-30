<<<<<<< HEAD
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
=======
# 🖐️ Universal AI Hand Gesture Controller for Browser Games

Control online browser games using your hand gestures and webcam — no physical keyboard or mouse required.

## 🚀 Overview

Universal AI Hand Gesture Controller is an AI-powered Chrome extension that allows users to interact with compatible online browser games using real-time hand gestures.

The system uses **Google MediaPipe Hand Landmarker** to detect and track hand movements through a webcam. Recognized gestures and movements are translated into keyboard events and sent to the active browser game.

The goal is to make browser gaming more interactive, accessible, and hands-free.

## ✨ Features

- 🎥 **Real-Time Hand Tracking:** Detects hand movements using a webcam.
- 🤖 **AI-Based Gesture Recognition:** Uses MediaPipe for hand landmark detection.
- 🎮 **Keyboard Emulation:** Maps hand movements to game controls.
- ↔️ **Directional Controls:** Supports left, right, up, and down movements.
- ⚙️ **Customizable Controls:** Configure key mappings and sensitivity.
- 🧩 **Chrome Extension:** Works through a convenient browser side panel.
- 🔒 **Local Processing:** Camera and hand tracking are processed in the browser.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| JavaScript | Core application logic |
| HTML & CSS | User interface |
| Chrome Extension Manifest V3 | Browser integration |
| MediaPipe | Hand landmark detection |
| Vite | Build tooling |
| WebRTC / getUserMedia | Webcam access |

## 🏗️ Architecture

```text
          Webcam
             |
             v
      Video Stream
             |
             v
   MediaPipe Hand Landmarker
             |
             v
     Hand Landmark Detection
             |
             v
      Gesture Recognition
             |
             v
      Movement Detection
             |
             v
      Keyboard Mapping
             |
             v
       Chrome Content Script
             |
             v
      Online Browser Game
```

## 📂 Project Structure

```text
gesture-browser-controller/
│
├── public/
│   ├── hand_landmarker.task
│   └── wasm/
│
├── src/
│   └── sidepanel.js
│
├── content.js
├── service-worker.js
├── sidepanel.html
├── manifest.json
├── package.json
├── package-lock.json
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/gesture-browser-controller.git

cd gesture-browser-controller
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Download the MediaPipe Model

Download the Hand Landmarker model:

[Download MediaPipe Hand Landmarker](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task)

Place the downloaded file inside:

```text
public/hand_landmarker.task
```

Ensure the filename is exactly `hand_landmarker.task`.

### 4. Build the Extension

```bash
npm run build
```

### 5. Load the Extension in Chrome

1. Open Google Chrome.
2. Navigate to `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the generated `dist` folder.
6. Open a compatible online browser game.
7. Refresh the game tab after installing or reloading the extension.
8. Open the Gesture Controller side panel.
9. Allow webcam access and click **Start**.

## 🎮 How It Works

1. The webcam captures the user's hand movements.
2. MediaPipe detects hand landmarks in real time.
3. The gesture recognition module interprets hand position and movement.
4. Recognized movements are mapped to keyboard inputs.
5. The Chrome content script dispatches corresponding keyboard events to the active game.

## ⚠️ Limitations

- Requires webcam access.
- Requires a compatible online browser game.
- Some games may ignore synthetic keyboard events.
- Performance depends on webcam quality and system capabilities.
- Browser-protected pages cannot be controlled by the extension.

## 🔮 Future Improvements

- Support for multiple hand gestures.
- Custom gesture training and recognition.
- Two-hand gesture controls.
- Improved gesture accuracy and tracking stability.
- Support for additional game-control profiles.
- Better compatibility with different browser games.
- Advanced calibration and gesture customization.

## 👨‍💻 Author

**Md Zaid Ansari**

- GitHub: [mdzaid2810](https://github.com/mdzaid2810)

---

⭐ If you find this project interesting, consider giving it a star!

**Built with AI, Computer Vision, and JavaScript.**
>>>>>>> b7818946ef9736e9d3f458c46e7236b5b0fe8269
