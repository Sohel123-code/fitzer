import React from 'react'
import { motion as Motion } from 'framer-motion'
import { Send, Bot, SquarePen, ArrowUpRight } from 'lucide-react'
import { requestAI } from './lib/requestAI'
import { localDay } from './lib/workoutActivity'
import { CinematicLayout } from './CinematicLayout'
import CoachResponse from './CoachResponse'
import VoiceChat from './VoiceChat'

export default function AIAssistantPage() {
  const [messages, setMessages] = React.useState([])
  const composerRef = React.useRef(null)
  const [input, setInput] = React.useState('')
  const threadRef = React.useRef(null)
  const [isLoading, setIsLoading] = React.useState(false)

  React.useEffect(() => {
    const thread = threadRef.current
    if (messages.length) {
      const last = thread.querySelector('.coach-message:last-child')
      thread.scrollTop = last.offsetTop - 16
    } else {
      thread.scrollTop = 0
    }
  }, [messages])

  React.useLayoutEffect(() => {
    const field = composerRef.current
    field.style.height = 'auto'
    field.style.height = field.scrollHeight + 'px'
  }, [input])

  const voiceMessages = React.useRef([])

  const finishVoiceChat = () => {
    const transcript = voiceMessages.current.splice(0)
    if (transcript.length) setMessages((prev) => [...prev, ...transcript])
  }

  const startChat = () => {
    setMessages([])
    setInput('')
    composerRef.current.focus()
  }

  const sendMessage = async (prompt = input, signal) => {
    const trimmed = prompt.trim()
    if (!trimmed || isLoading) return
    const context = signal ? messages.concat(voiceMessages.current) : messages
    const addMessage = (msg) => {
      if (signal) voiceMessages.current.push(msg)
      else setMessages((prev) => [...prev, msg])
    }
    addMessage({ sender: 'user', text: trimmed })
    if (!signal) setInput('')

    try {
      setIsLoading(true)
      const history = context.slice(-10).map((message) => ({
        role: message.sender === 'bot' ? 'assistant' : 'user',
        content: message.text,
      }))
      const { text, sources } = await requestAI(
        'coach',
        {
          messages: [...history, { role: 'user', content: trimmed }],
          today: localDay(),
          voice: Boolean(signal),
        },
        signal,
      )
      if (signal?.aborted) return
      addMessage({ sender: 'bot', text, sources })
      return text
    } catch (error) {
      if (signal?.aborted) return
      const message =
        error.message === '401'
          ? 'Sign in again to continue chatting.'
          : error.message === '429'
            ? 'Please wait a moment before sending another message.'
            : 'I couldn’t connect to the coach. Please try again.'
      addMessage({ sender: 'bot', text: message })
      if (signal) throw new Error(message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <CinematicLayout>
      <div className="coach-page">
        <header className="coach-toolbar">
          <h1>
            <Bot aria-hidden="true" /> GigaChat <span>AI Coach</span>
          </h1>
          <button onClick={startChat} disabled={isLoading || !messages.length}>
            <SquarePen size={16} /> New chat
          </button>
        </header>
        <div className="coach-chat" ref={threadRef}>
          <section className="coach-prompts" aria-label="Quick prompts">
            {!messages.length && (
              <>
                <Bot className="coach-avatar" aria-hidden="true" />
                <h2>How can I help you train today?</h2>
                <p>
                  I’m GigaChat, your personal AI trainer. Ask about workouts, nutrition, recovery or
                  BMI, or explore <a href="/diet">diet plans</a> and{' '}
                  <a href="/exercise">exercises</a>.
                </p>
              </>
            )}
            {[
              'Best exercises for fat loss',
              'Budget vegan meal plan',
              'How to improve sleep for recovery',
              'What is a healthy BMI?',
            ].map((p) => (
              <button
                key={p}
                onClick={() => {
                  setInput(p)
                  composerRef.current.focus()
                }}
                className="coach-suggestion"
              >
                {p} <ArrowUpRight size={16} aria-hidden="true" />
              </button>
            ))}
          </section>
          <div className="coach-messages" role="log" aria-label="Conversation with GigaChat">
            {messages.map((msg, idx) => (
              <Motion.div
                key={idx}
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.22 }}
                className={`coach-message ${msg.sender}`}
              >
                {msg.sender === 'bot' && <Bot className="coach-avatar" aria-hidden="true" />}
                <div className="coach-text">
                  {msg.sender === 'bot' ? <CoachResponse text={msg.text} /> : msg.text}
                  {msg.sources?.length > 0 && (
                    <div className="coach-sources">
                      {msg.sources.includes('get_activity') && (
                        <a href="/profile#workout-heading">Workout activity ↗</a>
                      )}
                      {msg.sources.includes('get_preferences') && (
                        <a href="/profile">Fitness profile ↗</a>
                      )}
                    </div>
                  )}
                </div>
              </Motion.div>
            ))}

            {isLoading && (
              <div className="coach-message" role="status" aria-label="GigaChat is thinking">
                <Bot className="coach-avatar" aria-hidden="true" />
                <div className="coach-typing">
                  {[0, 0.2, 0.4].map((d) => (
                    <Motion.span
                      key={d}
                      style={{
                        display: 'inline-block',
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: 'var(--accent)',
                      }}
                      animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.2, 0.8] }}
                      transition={{ duration: 1.1, repeat: Infinity, delay: d }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="coach-composer">
          <textarea
            ref={composerRef}
            rows={1}
            aria-label="Message GigaChat"
            maxLength={4000}
            placeholder="Message GigaChat…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                sendMessage()
              }
            }}
          />
          <VoiceChat onTurn={sendMessage} onEnd={finishVoiceChat} disabled={isLoading} />
          <button
            className="coach-send"
            onClick={() => sendMessage()}
            disabled={isLoading || !input.trim()}
            aria-label="Send"
          >
            <Send size={17} />
          </button>
        </div>
      </div>
    </CinematicLayout>
  )
}
