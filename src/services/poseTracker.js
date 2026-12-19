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

// Ask the browser to load its voice list before the user taps Start.
window.speechSynthesis?.getVoices?.()
let pendingGreeting = null
let greetingTimer
let activeWorkout = null

function silenceCoach() {
  pendingGreeting = null
  clearTimeout(greetingTimer)
  window.speechSynthesis?.cancel()
}

function handleVisibility() {
  if (document.hidden) silenceCoach()
}

export function stopCoach() {
  if (!activeWorkout) return
  activeWorkout = null
  document.removeEventListener('visibilitychange', handleVisibility)
  window.removeEventListener('pagehide', stopCoach)
  silenceCoach()
}

function utterance(text) {
  const cue = new window.SpeechSynthesisUtterance(text)
  cue.lang = 'en-US'
  cue.rate = 1.05
  return cue
}

function speak(text) {
  const synth = window.speechSynthesis
  if (!activeWorkout || document.hidden || !text || !synth) return
  if (synth.paused) synth.resume()
  synth.speak(utterance(text))
}

// Speak directly in the Start gesture. Retry once if the first voice never starts.
export function greet(name, exercise) {
  stopCoach()
  const synth = window.speechSynthesis
  if (!synth || !window.SpeechSynthesisUtterance) return
  activeWorkout = Symbol()
  document.addEventListener('visibilitychange', handleVisibility)
  window.addEventListener('pagehide', stopCoach)
  if (document.hidden) return
  const first = name?.trim().split(/\s+/)[0]
  const hello = first && !first.includes('@') ? 'Hi ' + first : 'Hi'
  const text = `${hello}, let's start the workout. Get ready for ${exercise}.`

  function start(retry) {
    if (retry && (synth.speaking || synth.pending)) silenceCoach()
    if (synth.paused) synth.resume()
    const cue = utterance(text)
    const voice = synth.getVoices?.().find((v) => v.localService && /^en[-_]/i.test(v.lang))
    if (voice && !retry) {
      cue.voice = voice
      cue.lang = voice.lang
    }
    pendingGreeting = cue
    cue.onstart = cue.onend = () => {
      if (pendingGreeting !== cue) return
      clearTimeout(greetingTimer)
      pendingGreeting = null
    }
    greetingTimer = setTimeout(() => {
      if (pendingGreeting !== cue) return
      pendingGreeting = null
      if (!retry && !document.hidden) start(true)
    }, 2500)
    synth.speak(cue)
  }
  start(false)
}

const praise = ['Nice control. Keep it up!', 'You’re doing well!', 'Great work. Stay steady.']

export function createCoach() {
  // Ignore delayed tracking results, even after another workout has started.
  const workout = activeWorkout
  let previous = ''
  let since = 0
  let lastCue = ''
  let lastVoice = -Infinity
  let lastPraise = performance.now()
  let lastRep = 0
  let praiseIndex = 0

  return ({ correction, correct, reps }) => {
    if (!workout || workout !== activeWorkout) return
    const now = performance.now()
    const state = correction || (correct ? 'good' : '')
    if (previous !== state) {
      previous = state
      since = now
    }
    const synthesis = window.speechSynthesis
    if (pendingGreeting || !synthesis || synthesis.speaking || synthesis.pending || document.hidden)
      return
    const nextRep = reps > lastRep
    const elapsed = now - lastVoice
    let cue = ''
    if (correction) {
      // Only voice persistent corrections. Never queue a stale rep behind one.
      lastRep = reps
      if (now - since >= 500 && elapsed >= (lastCue === correction ? 9000 : 2800)) {
        cue = correction
      }
    } else if (nextRep && elapsed >= 900) {
      lastRep = reps
      cue = 'Rep ' + reps
    }
    if (
      correct &&
      !correction &&
      now - since >= 2200 &&
      now - lastPraise >= 20000 &&
      (cue || elapsed >= 3500)
    ) {
      cue = (cue ? cue + '. ' : '') + praise[praiseIndex++ % praise.length]
      lastPraise = now
    }
    if (cue) {
      lastCue = cue
      lastVoice = now
      speak(cue)
    }
  }
}

function visible(point) {
  return (
    point &&
    (point.visibility ?? 1) >= 0.55 &&
    point.x > 0.01 &&
    point.x < 0.99 &&
    point.y > 0.01 &&
    point.y < 0.99
  )
}

export function framingCue(points, width, height) {
  if (!points?.length) return 'I can’t see you. Stand in the camera view.'
  const [left, right] = [points[11], points[12]]
  const shoulders = visible(left) && visible(right)
  const shoulderSpan = shoulders ? Math.abs(left.x - right.x) : 0
  const shoulderHeight = shoulders ? (left.y + right.y) / 2 : 0
  const hipsMissing = !visible(points[23]) && !visible(points[24])
  const closeFace =
    hipsMissing &&
    visible(points[7]) &&
    visible(points[8]) &&
    Math.abs(points[7].x - points[8].x) > 0.22
  const torso = [11, 12].some((index) => {
    const a = points[index]
    const b = points[index + 12]
    return (
      visible(a) &&
      visible(b) &&
      Math.hypot((a.x - b.x) * width, (a.y - b.y) * height) > Math.max(width, height) * 0.52
    )
  })
  if (
    closeFace ||
    torso ||
    shoulderSpan > 0.62 ||
    (hipsMissing && shoulders && (shoulderSpan > 0.32 || shoulderHeight > 0.6))
  ) {
    return 'Move back a little so I can see your full body before you continue.'
  }
  if ((!visible(left) && !visible(right)) || hipsMissing)
    return 'Center yourself so your shoulders and hips are visible.'
  return ''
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

// Use the better-observed side and measure angles in pixels, not stretched coordinates.
export function localAssessment(exercise) {
  let extended = false
  let lastRepTime = -Infinity
  let reps = 0
  let side = 0
  let stableSince = 0
  let previous = null

  return (points, width, height) => {
    const now = performance.now()
    const curl = exercise === 'Bicep Curl'
    const squat = exercise === 'Squats'
    const plank = exercise === 'Plank'
    const ids = curl ? [11, 13, 15, 23, 25] : plank ? [11, 23, 27] : [11, 23, 25, 27]
    const quality = (offset) =>
      Math.min(
        ...ids.map((id) => {
          const point = points?.[id + offset]
          return visible(point) ? (point.visibility ?? 1) : 0
        }),
      )
    const other = 1 - side
    if (quality(other) > quality(side) + 0.12) {
      side = other
      extended = false
    }

    let correction = framingCue(points, width, height)
    if (!correction && !quality(side)) {
      correction = curl
        ? 'Show your shoulder, elbow, wrist and knee.'
        : 'Keep your whole body in view.'
    }
    if (correction || !(curl || squat || plank)) {
      extended = false
      previous = null
      return { correct: null, correction, reps }
    }

    const joint = (id) => {
      const p = points[id + side]
      return { x: p.x * width, y: p.y * height }
    }
    const shoulder = joint(11)
    const hip = joint(23)
    const knee = plank ? null : joint(25)
    const back = angle(shoulder, hip, plank ? joint(27) : knee)
    const bend = curl
      ? angle(shoulder, joint(13), joint(15))
      : squat
        ? angle(hip, knee, joint(27))
        : 0
    if (curl && back < 160) correction = 'Keep your torso steady and upright.'
    if (plank && back < 155) correction = 'Bring your hips in line with your shoulders and ankles.'
    if (squat && shoulder.y > hip.y) correction = 'Lift your chest and reset your stance.'
    const correct = !correction
    if (correct !== previous) {
      previous = correct
      stableSince = now
    }

    if (!correct) extended = false
    if (correct && !plank && now - stableSince >= 100) {
      if (curl ? bend > 150 : bend < 110) extended = true
      if (extended && (curl ? bend < 45 : bend > 160) && now - lastRepTime > 800) {
        extended = false
        lastRepTime = now
        reps++
      }
    }
    return { correct, correction, reps }
  }
}

export function createLocalPose(onPoints) {
  const pose = new window.Pose({ locateFile })
  pose.setOptions({
    modelComplexity: 1,
    smoothLandmarks: true,
    minDetectionConfidence: 0.65,
    minTrackingConfidence: 0.65,
  })
  pose.onResults(({ poseLandmarks }) => onPoints(poseLandmarks))
  return pose
}

export function createTracker({ video, canvas, exercise, onPosture, onRep, onCue, onError }) {
  const context = canvas.getContext('2d')
  const coach = createCoach()
  const assess = localAssessment(exercise)
  let active = true
  let reps = 0
  const pose = createLocalPose((points) => {
    const { videoWidth: width, videoHeight: height } = video
    if (!active || !width || !height) return
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    context.clearRect(0, 0, width, height)
    const result = assess(points, width, height)
    coach(result)
    onPosture(result.correct)
    onCue(result.correction)
    if (result.reps > reps) {
      reps = result.reps
      onRep(reps)
    }
    if (!points) return
    window.drawConnectors(context, points, window.POSE_CONNECTIONS, {
      lineWidth: 2,
      color: '#f2f0ef',
    })
    window.drawLandmarks(context, points, { lineWidth: 1, color: '#a30d32', radius: 2 })
  })

  const camera = new window.Camera(video, {
    width: 960,
    height: 540,
    onFrame: async () => {
      if (!active || document.hidden || video.readyState < 2) return
      try {
        await pose.send({ image: video })
      } catch {
        if (active) onError()
      }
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
