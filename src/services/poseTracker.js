import poseScript from '@mediapipe/pose/pose.js?url'
import cameraScript from '@mediapipe/camera_utils/camera_utils.js?url'
import drawingScript from '@mediapipe/drawing_utils/drawing_utils.js?url'

// Keep the MediaPipe runtime and full model local. Vite emits URLs only, so
// browsers fetch these files on Start, never during the landing page load.
const assets = import.meta.glob(
  '/node_modules/@mediapipe/pose/{pose_web.binarypb,pose_landmark_full.tflite,pose_solution_*}',
  { eager: true, query: '?url&no-inline', import: 'default' },
)

function locateFile(file) {
  return assets['/node_modules/@mediapipe/pose/' + file]
}

let scripts

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    script.onerror = () => reject(new Error('Unable to load ' + src))
    document.head.append(script)
  })
}

export function loadTracker() {
  scripts ??= Promise.all([poseScript, cameraScript, drawingScript].map(loadScript)).catch(
    (error) => {
      scripts = null
      throw error
    },
  )
  return scripts
}

export function speak(text) {
  if (!window.speechSynthesis) return
  const cue = new SpeechSynthesisUtterance(text)
  cue.lang = 'en-US'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(cue)
}

export function recommendExercise(bmi) {
  if (bmi < 18.5) return ['Push-ups', 'Plank', 'Bicep Curl']
  if (bmi < 25) return ['Squats', 'Lunges', 'Plank', 'Bicep Curl']
  return ['Walking', 'Stretching', 'Yoga', 'Bicep Curl']
}

function angle(a, b, c) {
  const first = Math.atan2(c.y - b.y, c.x - b.x)
  const second = Math.atan2(a.y - b.y, a.x - b.x)
  const degrees = Math.abs(((first - second) * 180) / Math.PI)
  return Math.min(degrees, 360 - degrees)
}

export function createTracker({ video, canvas, exercise, onPosture, onRep }) {
  const context = canvas.getContext('2d')
  const pose = new window.Pose({ locateFile })
  pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6,
  })
  let active = true
  let straight = false
  let extended = false
  let lastRepTime = 0
  let reps = 0

  pose.onResults(({ poseLandmarks: points }) => {
    const { videoWidth: width, videoHeight: height } = video
    if (!active || !width || !height) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    context.clearRect(0, 0, width, height)
    if (!points) return
    window.drawConnectors(context, points, window.POSE_CONNECTIONS, {
      lineWidth: 2,
      color: '#ffba08',
    })
    window.drawLandmarks(context, points, { lineWidth: 1, color: '#d00000', radius: 2 })
    if (exercise !== 'Bicep Curl') return

    // MediaPipe left shoulder, elbow, wrist, hip and knee in video coordinates.
    const [shoulder, elbow, wrist, hip, knee] = [11, 13, 15, 23, 25].map((index) => ({
      x: points[index].x * width,
      y: points[index].y * height,
    }))
    const back = angle(shoulder, hip, knee)
    const correct = back > 160 && back < 180
    onPosture(correct)
    if (correct !== straight) {
      straight = correct
      speak(
        correct ? 'Posture correct. Continue.' : 'Adjust your posture. Keep your back straight.',
      )
    }
    if (!correct) return
    const bend = angle(shoulder, elbow, wrist)
    const now = performance.now()
    if (bend > 150) extended = true
    if (bend < 45 && extended && now - lastRepTime > 800) {
      extended = false
      lastRepTime = now
      reps++
      onRep(reps)
      speak('Repetition ' + reps)
    }
  })

  const camera = new window.Camera(video, {
    width: 1280,
    height: 720,
    onFrame: async () => {
      if (active) await pose.send({ image: video })
    },
  })
  return {
    async start() {
      await camera.start()
      if (!active) await camera.stop()
    },
    async stop() {
      active = false
      try {
        await camera.stop()
      } finally {
        await pose.close()
      }
    },
  }
}
