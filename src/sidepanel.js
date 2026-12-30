
import {
  FilesetResolver,
  HandLandmarker
} from "@mediapipe/tasks-vision";

import "./style.css";

// ==========================================
// DOM ELEMENTS
// ==========================================

const $ = id => document.getElementById(id);

const video = $("camera");
const canvas = $("overlay");
const ctx = canvas.getContext("2d");

// ==========================================
// GLOBAL VARIABLES
// ==========================================

let stream = null;
let landmarker = null;
let animationId = null;
let activeTabId = null;

let calibratedCenter = 0.5;
let calibrated = false;
let latestPalmX = null;

let currentKeys = [];
let lastSent = "";
let lastVideoTime = -1;

let starting = false;

// ==========================================
// KEYBOARD PROFILES
// ==========================================

const profiles = {
  arrows: {
    left: "ArrowLeft",
    right: "ArrowRight",
    up: "ArrowUp",
    down: "ArrowDown"
  },

  wasd: {
    left: "A",
    right: "D",
    up: "W",
    down: "S"
  }
};

let mapping = { ...profiles.arrows };

const keyOptions = [
  ["ArrowLeft", "Arrow Left"],
  ["ArrowRight", "Arrow Right"],
  ["ArrowUp", "Arrow Up"],
  ["ArrowDown", "Arrow Down"],
  ["W", "W"],
  ["A", "A"],
  ["S", "S"],
  ["D", "D"],
  ["Space", "Space"],
  ["ShiftLeft", "Left Shift"]
];

// ==========================================
// KEY MAPPING SETUP
// ==========================================

function setupMappings() {
  const ids = {
    left: "leftKey",
    right: "rightKey",
    up: "upKey",
    down: "downKey"
  };

  for (const [action, id] of Object.entries(ids)) {
    const select = $(id);

    if (!select) continue;

    select.innerHTML = keyOptions.map(
      ([value, label]) =>
        `<option value="${value}">${label}</option>`
    ).join("");

    select.value = mapping[action];

    select.addEventListener("change", () => {
      mapping[action] = select.value;
      $("profile").value = "custom";
      releaseKeys();
    });
  }
}

function applyProfile(profile) {
  if (profile === "custom") return;

  if (!profiles[profile]) return;

  mapping = { ...profiles[profile] };

  $("leftKey").value = mapping.left;
  $("rightKey").value = mapping.right;
  $("upKey").value = mapping.up;
  $("downKey").value = mapping.down;

  releaseKeys();
}

$("profile").addEventListener("change", e => {
  applyProfile(e.target.value);
});

setupMappings();

// ==========================================
// FIND ACTIVE GAME TAB
// ==========================================

async function getActiveTab() {
  const tabs = await chrome.tabs.query({
    currentWindow: true
  });

  console.log("Available Chrome tabs:", tabs);

  // Prefer the active HTTP/HTTPS tab
  let tab = tabs.find(t =>
    t.active &&
    t.id &&
    /^https?:\/\//i.test(t.url || "")
  );

  // Otherwise select the most recently accessed web tab
  if (!tab) {
    tab = tabs
      .filter(t =>
        t.id &&
        /^https?:\/\//i.test(t.url || "")
      )
      .sort((a, b) =>
        (b.lastAccessed || 0) - (a.lastAccessed || 0)
      )[0];
  }

  if (!tab) {
    throw new Error(
      "No HTTP/HTTPS tab found. Open your game in a normal Chrome tab."
    );
  }

  console.log("Selected game tab:", tab.url);

  return tab;
}

// ==========================================
// LOAD MEDIAPIPE MODEL
// ==========================================

async function loadModel() {
  if (landmarker) return;

  $("message").textContent = "Loading AI model...";

  const vision = await FilesetResolver.forVisionTasks(
    chrome.runtime.getURL("wasm")
  );

  const options = {
    baseOptions: {
      modelAssetPath: chrome.runtime.getURL(
        "hand_landmarker.task"
      ),
      delegate: "GPU"
    },

    runningMode: "VIDEO",
    numHands: 1
  };

  try {
    landmarker = await HandLandmarker.createFromOptions(
      vision,
      options
    );

    console.log("MediaPipe loaded using GPU");

  } catch (gpuError) {
    console.warn(
      "GPU initialization failed. Trying CPU...",
      gpuError
    );

    options.baseOptions.delegate = "CPU";

    landmarker = await HandLandmarker.createFromOptions(
      vision,
      options
    );

    console.log("MediaPipe loaded using CPU");
  }
}

// ==========================================
// DRAW HAND LANDMARKS
// ==========================================

function drawHand(landmarks) {
  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  const connections = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
  ];

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#36e6a0";

  connections.forEach(([a, b]) => {
    ctx.beginPath();

    ctx.moveTo(
      landmarks[a].x * canvas.width,
      landmarks[a].y * canvas.height
    );

    ctx.lineTo(
      landmarks[b].x * canvas.width,
      landmarks[b].y * canvas.height
    );

    ctx.stroke();
  });

  landmarks.forEach(point => {
    ctx.beginPath();

    ctx.arc(
      point.x * canvas.width,
      point.y * canvas.height,
      4,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.fill();
  });
}

// ==========================================
// COUNT EXTENDED FINGERS
// ==========================================

function countFingers(lm) {
  const pairs = [
    [8, 6],
    [12, 10],
    [16, 14],
    [20, 18]
  ];

  return pairs.reduce(
    (count, [tip, pip]) => {
      return count +
        (lm[tip].y < lm[pip].y ? 1 : 0);
    },
    0
  );
}

// ==========================================
// GESTURE DETECTION
// ==========================================

function detectGesture(lm) {
  const centerX = (
    lm[0].x +
    lm[5].x +
    lm[9].x +
    lm[13].x +
    lm[17].x
  ) / 5;

  // Mirror compensation
  const visualX = 1 - centerX;

  latestPalmX = visualX;

  const fingers = countFingers(lm);

  const sensitivity = Number(
    $("sensitivity").value
  );

  const deadZone = 0.23 - sensitivity * 0.017;

  const center = calibrated
    ? calibratedCenter
    : 0.5;

  const keys = [];

  let gesture = "Neutral";

  // Steering
  if (visualX < center - deadZone) {
    keys.push(mapping.left);
    gesture = "Steer Left";

  } else if (visualX > center + deadZone) {
    keys.push(mapping.right);
    gesture = "Steer Right";
  }

  // Acceleration
  if (fingers >= 4) {
    keys.push(mapping.up);
    gesture += " + Accelerate";

  } else if (fingers <= 1) {
    keys.push(mapping.down);
    gesture += " + Brake";
  }

  return {
    keys,
    gesture
  };
}

// ==========================================
// SEND KEYBOARD INPUT
// ==========================================

async function sendKeys(keys) {
  const unique = [...new Set(keys)];

  const signature = [...unique]
    .sort()
    .join(",");

  if (signature === lastSent) return;

  lastSent = signature;
  currentKeys = unique;

  $("keys").textContent = unique.length
    ? unique.join(" + ")
    : "None";

  if (activeTabId === null) return;

  try {
    await chrome.tabs.sendMessage(
      activeTabId,
      {
        type: "GESTURE_KEYS",
        keys: unique
      }
    );

  } catch (error) {
    console.error("Keyboard delivery error:", error);

    $("message").textContent =
      "Cannot reach game tab. Refresh the game tab.";
  }
}

// ==========================================
// RELEASE ALL KEYS
// ==========================================

function releaseKeys() {
  sendKeys([]);
}

// ==========================================
// HAND TRACKING LOOP
// ==========================================

function trackingLoop() {
  if (!stream) {
    console.error("Camera stream missing");
    return;
  }

  if (!landmarker) {
    console.error("MediaPipe model not initialized");
    $("tracking").textContent = "Model not loaded";
    return;
  }

  if (video.readyState < 2 || video.videoWidth === 0) {
    $("tracking").textContent = "Waiting for video...";
    animationId = requestAnimationFrame(trackingLoop);
    return;
  }

  if (video.currentTime !== lastVideoTime) {
    lastVideoTime = video.currentTime;

    try {
      const results = landmarker.detectForVideo(
        video,
        performance.now()
      );

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (results.landmarks?.length > 0) {
        const landmarks = results.landmarks[0];

        drawHand(landmarks);

        const result = detectGesture(landmarks);

        $("gesture").textContent = result.gesture;
        $("tracking").textContent = "Active";
        $("trackingPill").textContent = "HAND DETECTED";

        sendKeys(result.keys);
      } else {
        latestPalmX = null;

        $("gesture").textContent = "No hand detected";
        $("tracking").textContent = "Searching...";
        $("trackingPill").textContent = "SEARCHING";

        releaseKeys();
      }
    } catch (error) {
      console.error("Hand tracking error:", error);
      $("message").textContent = "Tracking error: " + error.message;
      releaseKeys();
    }
  }

  animationId = requestAnimationFrame(trackingLoop);
}
// ==========================================
// START CONTROLLER
// ==========================================

async function startController() {
  if (starting || stream) return;

  starting = true;

  try {
    $("message").textContent =
      "Requesting camera permission...";

    // Check camera support
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(
        "Camera API unavailable. Check Chrome permissions."
      );
    }

    // Request camera immediately
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,

      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user"
      }
    });

    console.log("Camera permission granted");

    // Start video
    video.muted = true;
    video.playsInline = true;

    const metadataLoaded = new Promise(
      (resolve, reject) => {
        video.onloadedmetadata = resolve;

        video.onerror = () => reject(
          new Error("Camera video could not load.")
        );
      }
    );

    video.srcObject = stream;

    await metadataLoaded;
    await video.play();

    console.log(
      "Video dimensions:",
      video.videoWidth,
      video.videoHeight
    );

    // Find game tab
    $("message").textContent =
      "Finding browser game...";

   

    const tab = await getActiveTab();
activeTabId = tab.id;

// Check whether content script is available
try {
  await chrome.tabs.sendMessage(tab.id, {
    type: "PING"
  });
} catch (error) {
  console.warn("Content script not ready. Refresh the game tab.");
}
    // Set canvas dimensions
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Load MediaPipe
    await loadModel();

    console.log("DEBUG:", {
  streamActive: stream?.active,
  videoReadyState: video.readyState,
  videoWidth: video.videoWidth,
  videoHeight: video.videoHeight,
  modelLoaded: !!landmarker
});

    // Reset tracking
    lastVideoTime = -1;
    lastSent = "";

    // Update interface
    $("cameraHint").style.display = "none";

    $("startBtn").disabled = true;
    $("stopBtn").disabled = false;

    $("tracking").textContent = "Searching...";

    $("trackingPill").textContent =
      "SEARCHING";

    $("message").textContent =
      "Controller active! Show your hand.";

    console.log("Gesture controller started");

    trackingLoop();

  } catch (error) {
    console.error(
      "Controller startup error:",
      error
    );

    stopController();

    if (error.name === "NotAllowedError") {
      $("message").textContent =
        "Camera permission denied. Allow camera access in Chrome settings.";

    } else if (error.name === "NotFoundError") {
      $("message").textContent =
        "No camera detected. Connect a webcam.";

    } else if (error.name === "NotReadableError") {
      $("message").textContent =
        "Camera is being used by another application.";

    } else {
      $("message").textContent =
        `${error.name || "Error"}: ${error.message}`;
    }

  } finally {
    starting = false;
  }
}

// ==========================================
// STOP CONTROLLER
// ==========================================

function stopController() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  // Release held keyboard keys
  releaseKeys();

  // Stop camera tracks
  if (stream) {
    stream.getTracks().forEach(track => {
      track.stop();
    });

    stream = null;
  }

  video.pause();
  video.srcObject = null;

  ctx.clearRect(
    0,
    0,
    canvas.width,
    canvas.height
  );

  latestPalmX = null;

  $("cameraHint").style.display = "grid";

  $("trackingPill").textContent =
    "CAMERA OFF";

  $("tracking").textContent =
    "Inactive";

  $("gesture").textContent =
    "Waiting...";

  $("startBtn").disabled = false;
  $("stopBtn").disabled = true;

  $("message").textContent =
    "Controller stopped.";
}

// ==========================================
// CALIBRATION
// ==========================================

$("calibrateBtn").addEventListener(
  "click",
  () => {
    if (latestPalmX === null || !stream) {
      $("calibrationStatus").textContent =
        "Show your hand to the camera first.";

      return;
    }

    calibratedCenter = latestPalmX;
    calibrated = true;

    $("calibrationStatus").textContent =
      "Calibration successful!";

    releaseKeys();
  }
);

// ==========================================
// SENSITIVITY
// ==========================================

$("sensitivity").addEventListener(
  "input",
  e => {
    $("sensitivityValue").textContent =
      e.target.value;
  }
);

// ==========================================
// BUTTON EVENTS
// ==========================================

$("startBtn").addEventListener(
  "click",
  startController
);

$("stopBtn").addEventListener(
  "click",
  stopController
);

// ==========================================
// CLEANUP
// ==========================================

window.addEventListener(
  "pagehide",
  stopController
);
