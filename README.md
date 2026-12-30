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
