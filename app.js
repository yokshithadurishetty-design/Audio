// ===============================
// GLOBAL VARIABLES
// ===============================
let audioContext = null;
let analyser = null;
let dataArray = null;
let mediaStream = null;
let animationId = null;

// ===============================
// CANVAS SETUP
// ===============================
const canvas = document.getElementById("visualizer");
const ctx = canvas.getContext("2d");

// Fixed canvas size for reliability
canvas.width = 600;
canvas.height = 600;

// ===============================
// START MICROPHONE
// ===============================
async function startMicrophone() {
    // Prevent multiple starts
    if (audioContext) return;

    try {
        // 1. Request mic access
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });

        // 2. Create audio context
        audioContext = new (window.AudioContext || window.webkitAudioContext)();

        // 3. Convert mic stream to audio source
        const source = audioContext.createMediaStreamSource(mediaStream);

        // 4. Create analyser
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;

        // 5. Connect mic to analyser
        source.connect(analyser);

        // 6. Create data array
        dataArray = new Uint8Array(analyser.frequencyBinCount);

        console.log("Microphone started");

        // 7. Start animation loop
        animate();

    } catch (err) {
        console.error("Microphone error:", err);
        alert("Unable to access microphone");
    }
}

// ===============================
// STOP MICROPHONE
// ===============================
function stopMicrophone() {
    // Stop animation loop
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    // Stop mic tracks
    if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
        mediaStream = null;
    }

    // Close audio context
    if (audioContext) {
        audioContext.close();
        audioContext = null;
    }

    analyser = null;
    dataArray = null;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    console.log("Microphone stopped");
}

// ===============================
// ANIMATION LOOP
// ===============================
function animate() {
    animationId = requestAnimationFrame(animate);

    if (!analyser || !dataArray) return;

    analyser.getByteFrequencyData(dataArray);

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 120;
    const bars = dataArray.length;

    for (let i = 0; i < bars; i++) {
        const value = dataArray[i];
        const angle = (i / bars) * Math.PI * 2;

        const x1 = centerX + Math.cos(angle) * radius;
        const y1 = centerY + Math.sin(angle) * radius;

        const x2 = centerX + Math.cos(angle) * (radius + value);
        const y2 = centerY + Math.sin(angle) * (radius + value);

        ctx.strokeStyle = "cyan";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
}

// ===============================
// BUTTON EVENTS
// ===============================
document
  .getElementById("startBtn")
  .addEventListener("click", startMicrophone);

document
  .getElementById("stopBtn")
  .addEventListener("click", stopMicrophone);