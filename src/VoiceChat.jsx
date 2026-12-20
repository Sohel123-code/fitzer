import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AudioLines, Mic, MicOff, PhoneOff, SkipForward, RotateCcw } from 'lucide-react'
import './voice.css'

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
const synth = window.speechSynthesis
const supported = Recognition && synth && window.SpeechSynthesisUtterance
const errors = {
  'not-allowed': 'Allow microphone access in your browser, then try again.',
  'service-not-allowed': 'Voice recognition is unavailable in this browser.',
  'audio-capture': 'Check that your microphone is connected and available.',
  network: 'Voice recognition lost its connection. Check your network and try again.',
}

// Only one turn can listen, request a reply or speak at a time.
function startSession(send, display, orb) {
  let turn
  let mic
  let speech
  let timer
  let muted = false
  let closed = false
  let silence = 0
  let thinking = false
  let pulseTimer

  function stopPulse() {
    clearTimeout(pulseTimer)
    delete orb.dataset.speech
  }

  function clearTurn() {
    clearTimeout(timer)
    thinking = false
    turn?.abort()
    const current = mic
    mic = null
    current?.abort()
    if (speech) {
      stopPulse()
      speech = null
      synth.cancel()
    }
  }

  function listen() {
    if (closed || muted || document.hidden) return
    clearTurn()
    turn = new AbortController()
    const { signal } = turn
    const input = new Recognition()
    mic = input
    input.lang = navigator.language.startsWith('en') ? navigator.language : 'en-US'
    input.interimResults = false
    input.continuous = false
    let transcript = ''
    display('Listening')

    input.onresult = (event) => {
      if (mic !== input) return
      const results = Array.from(event.results)
      const text = results
        .map((result) => result[0].transcript)
        .join(' ')
        .trim()
      if (results.at(-1)?.isFinal) transcript = text.slice(0, 4000)
    }

    input.onerror = ({ error }) => {
      if (mic !== input || error === 'no-speech') return
      mic = null
      display('Paused', errors[error] || 'I couldn’t hear that. Try again.')
    }

    input.onend = async () => {
      if (mic !== input) return
      mic = null
      if (!transcript) {
        if (++silence < 3) timer = setTimeout(listen, 350)
        else display('Paused', 'Tap Resume when you’re ready to talk.')
        return
      }
      silence = 0
      thinking = true
      display('Thinking')
      try {
        const reply = await send(transcript, signal)
        if (!signal.aborted && reply) speak(reply)
        else if (!signal.aborted) display('Paused', 'Wait a moment and try again.')
      } catch (error) {
        if (!signal.aborted) display('Paused', error.message)
      } finally {
        if (!signal.aborted) thinking = false
      }
    }
    try {
      input.start()
    } catch {
      mic = null
      display('Paused', 'Could not start the microphone. Try again.')
    }
  }

  function speak(text, parts = text.split(/(?<=[.!?])\s+/)) {
    const cue = new SpeechSynthesisUtterance(parts.shift())
    speech = cue
    const voice = synth.getVoices().find((v) => v.localService && v.lang === 'en-GB')
    if (voice) cue.voice = voice
    cue.lang = voice?.lang || 'en-US'
    cue.pitch = 0.92
    cue.rate = 1.04
    display('Speaking')
    cue.onend = () => {
      if (speech !== cue) return
      stopPulse()
      clearTimeout(timer)
      speech = null
      if (parts.length) return speak(text, parts)
      if (muted) display('Muted')
      else timer = setTimeout(listen, 300)
    }
    cue.onerror = () => {
      if (speech !== cue) return
      stopPulse()
      clearTimeout(timer)
      speech = null
      display('Paused', 'Audio playback failed. Your conversation is available in chat.')
    }
    // Some mobile speech engines never emit an error if playback is blocked.
    cue.onstart = () => {
      if (speech !== cue) return
      clearTimeout(timer)
      orb.dataset.speech = 'playing'
    }
    // Follow word timing when available. Other voices use a soft playback pulse.
    cue.onboundary = (event) => {
      if (speech !== cue || event.name !== 'word') return
      clearTimeout(pulseTimer)
      orb.dataset.speech = 'word'
      pulseTimer = setTimeout(() => {
        orb.dataset.speech = 'rest'
      }, 145)
    }
    timer = setTimeout(() => {
      if (speech !== cue) return
      cue.onerror()
      synth.cancel()
    }, 5000)
    if (synth.paused) synth.resume()
    synth.speak(cue)
  }

  // Start playback inside the button gesture for mobile browsers.
  speak('GigaChat online. How can I help?')
  return {
    interrupt() {
      silence = 0
      if (muted) {
        clearTurn()
        display('Muted', 'Your microphone is off.')
      } else listen()
    },
    mute(value) {
      muted = value
      if (speech || thinking) return
      if (muted) {
        clearTurn()
        display('Muted', 'Your microphone is off.')
      } else {
        listen()
      }
    },
    close() {
      closed = true
      clearTurn()
    },
  }
}

export default function VoiceChat({ onTurn, onEnd, disabled }) {
  const dialog = useRef(null)
  const orb = useRef(null)
  const session = useRef(null)
  const send = useRef(onTurn)
  const [muted, setMuted] = useState(false)
  const [status, setStatus] = useState('')
  const [caption, setCaption] = useState('')

  useLayoutEffect(() => {
    send.current = onTurn
  }, [onTurn])

  function end() {
    session.current?.close()
    session.current = null
    dialog.current?.close()
  }

  useEffect(() => {
    const hide = () => {
      if (document.hidden) end()
    }
    window.addEventListener('pagehide', end)
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', end)
      document.removeEventListener('visibilitychange', hide)
      end()
    }
  }, [])

  function start() {
    dialog.current.showModal()
    if (!supported) return
    setMuted(false)
    session.current = startSession(
      (...args) => send.current(...args),
      (state, text) => {
        setStatus(state)
        setCaption(state === 'Paused' ? text : '')
      },
      orb.current,
    )
  }

  const paused = status === 'Paused'
  return (
    <>
      <button
        type="button"
        className="voice-launch"
        aria-label="Start voice chat"
        title="Start voice chat"
        disabled={disabled}
        onClick={start}
      >
        <AudioLines size={21} />
        <span>Voice</span>
      </button>
      <dialog
        ref={dialog}
        className="voice-dialog"
        aria-labelledby="voice-title"
        onCancel={end}
        onClose={onEnd}
        data-state={status}
      >
        <h2 id="voice-title">
          GigaChat <span>Voice</span>
        </h2>
        <div className="voice-center">
          <div ref={orb} className="voice-orb" aria-hidden="true">
            <AudioLines />
          </div>
          <h3 role="status">{supported ? status : 'Voice unavailable'}</h3>
          {(!supported || caption) && (
            <p className="voice-caption">
              {caption ||
                'Try a browser with speech recognition and playback, or continue in text chat.'}
            </p>
          )}
        </div>
        <div className="voice-actions">
          {supported && (
            <>
              <button
                type="button"
                disabled={paused && !muted}
                aria-pressed={muted}
                onClick={() => {
                  session.current?.mute(!muted)
                  setMuted(!muted)
                }}
              >
                {muted ? <MicOff /> : <Mic />}
                {muted ? 'Unmute' : 'Mute'}
              </button>
              <button
                type="button"
                disabled={status === 'Listening' || status === 'Muted'}
                onClick={() => {
                  session.current?.interrupt()
                }}
              >
                {paused ? <RotateCcw /> : <SkipForward />}
                {paused ? 'Resume' : 'Interrupt'}
              </button>
            </>
          )}
          <button type="button" className="voice-end" onClick={end}>
            <PhoneOff />
            {supported ? 'End' : 'Back to chat'}
          </button>
        </div>
        {supported && (
          <p className="voice-privacy">
            Your browser may process audio online. GigaChat receives your transcript.
          </p>
        )}
      </dialog>
    </>
  )
}
