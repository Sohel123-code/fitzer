import './demo.css'
import { useState } from 'react'
import PublicLayout from './PublicLayout'
import './showcase.css'

function DemoSummary({ title, rows }) {
  return (
    <div className="demo-summary">
      <h4>{title}</h4>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export default function Demo() {
  const [scannerTab, setScannerTab] = useState(0)
  const [postureTab, setPostureTab] = useState(0)
  const [chatTab, setChatTab] = useState(0)
  return (
    <PublicLayout>
      {/* AI IN ACTION SHOWCASE */}
      <section className="section ai-showcase showcase-page" id="ai-showcase">
        <div className="container">
          <div className="section-header">
            <p className="section-label">Live Intelligence</p>
            <h1 className="section-title">
              Watch Fitzer <span className="gradient-text">Think in Real Time</span>
            </h1>
            <p className="section-desc">
              Three core AI engines running simultaneously &mdash; see exactly what happens the
              moment you open Fitzer.
            </p>
          </div>

          {/* PANEL 1: FOOD SCANNER */}
          <div className="showcase-grid" id="showcase-scan">
            <div className="phone-frame" id="frame-scanner">
              <div className="showcase-tabs">
                {['Food Scanner', 'Macro Breakdown', 'Weekly Trend'].map((tabName, idx) => (
                  <button
                    key={tabName}
                    className={`stab ${scannerTab === idx ? 'active' : ''}`}
                    aria-pressed={scannerTab === idx}
                    onClick={() => setScannerTab(idx)}
                  >
                    {tabName}
                  </button>
                ))}
              </div>
              {scannerTab === 0 ? (
                <>
                  <div className="scanner-box scan-corners">
                    <div className="scanner-plate">&#127829;</div>
                    <div className="scan-line"></div>
                  </div>
                  <div className="result-pills">
                    <span className="rpill rpill-orange">Rice &mdash; 206 kcal</span>
                    <span className="rpill rpill-red">Chicken &mdash; 165 kcal</span>
                    <span className="rpill rpill-olive">Broccoli &mdash; 34 kcal</span>
                    <span className="rpill rpill-amber">Olive Oil &mdash; 40 kcal</span>
                    <span className="rpill rpill-cyan">Total: 445 kcal</span>
                  </div>
                </>
              ) : scannerTab === 1 ? (
                <DemoSummary
                  title="Sample meal · 445 kcal"
                  rows={[
                    ['Protein', '32 g'],
                    ['Carbohydrates', '50 g'],
                    ['Fat', '13 g'],
                  ]}
                />
              ) : (
                <div className="demo-summary">
                  <h4>Daily calorie goal reached · Sample week</h4>
                  <div className="cal-chart">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                      const percent = [40, 65, 50, 80, 90, 55, 35][index]
                      return (
                        <div className="cal-bar" key={day} style={{ height: percent + '%' }}>
                          <span className="bar-label">{day}</span>
                          <span className="bar-value">{percent}%</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
            <div className="showcase-info">
              <div>
                <p className="section-label" style={{ textAlign: 'left', marginBottom: '10px' }}>
                  Calorie Intelligence
                </p>
                <h3 className="showcase-headline">
                  Snap a Photo.
                  <br />
                  <span className="gradient-text">Know Every Calorie.</span>
                </h3>
                <p className="showcase-sub" style={{ marginTop: '14px' }}>
                  No barcodes. No searching. No guessing. Fitzer's food detection model was trained
                  on 5 million food images across 120 cuisines &mdash; point, shoot, done.
                </p>
              </div>
              <div className="showcase-metrics">
                <div className="metric-box">
                  <div className="metric-val">0.8s</div>
                  <div className="metric-key">Scan Speed</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">120+</div>
                  <div className="metric-key">Cuisines</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">5M+</div>
                  <div className="metric-key">Training Images</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">98.4%</div>
                  <div className="metric-key">Accuracy</div>
                </div>
              </div>
              <ul className="feature-list-mini">
                <li>
                  <span className="fli-dot orange"></span>Detects mixed dishes and portion sizes
                  automatically
                </li>
                <li>
                  <span className="fli-dot red"></span>Full macro and micronutrient breakdown per
                  item
                </li>
                <li>
                  <span className="fli-dot olive"></span>Syncs with your daily calorie and protein
                  targets
                </li>
                <li>
                  <span className="fli-dot amber"></span>Restaurant menus and packaged food labels
                  supported
                </li>
              </ul>
              <div style={{ marginTop: '24px' }}>
                <a
                  href="/diet"
                  className="btn btn-primary"
                  style={{ padding: '12px 28px', fontSize: 'var(--size-control)' }}
                >
                  Try Food Calorie Planner
                </a>
              </div>
            </div>
          </div>

          {/* PANEL 2: POSTURE */}
          <div className="showcase-grid showcase-grid-reverse" id="showcase-posture">
            <div className="showcase-info">
              <div>
                <p className="section-label" style={{ textAlign: 'left', marginBottom: '10px' }}>
                  Biomechanical AI
                </p>
                <h3 className="showcase-headline">
                  Your Camera as a <span className="gradient-text-fire">Physio Coach.</span>
                </h3>
                <p className="showcase-sub" style={{ marginTop: '14px' }}>
                  Fitzer maps 33 body landmarks every frame, computing joint angles and alignment
                  vectors to catch what the naked eye misses &mdash; in real time, no wearables
                  needed.
                </p>
              </div>
              <div className="showcase-metrics">
                <div className="metric-box">
                  <div className="metric-val">33</div>
                  <div className="metric-key">Body Landmarks</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">30fps</div>
                  <div className="metric-key">Analysis Rate</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">12</div>
                  <div className="metric-key">Joints Tracked</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">0ms</div>
                  <div className="metric-key">Input Lag</div>
                </div>
              </div>
              <ul className="feature-list-mini">
                <li>
                  <span className="fli-dot red"></span>Detects slouch, forward head, pelvic tilt and
                  more
                </li>
                <li>
                  <span className="fli-dot orange"></span>Corrective audio cues spoken aloud in real
                  time
                </li>
                <li>
                  <span className="fli-dot amber"></span>Weekly posture score trend to track
                  improvement
                </li>
                <li>
                  <span className="fli-dot cyan"></span>Works with any standard front or rear camera
                </li>
              </ul>
              <div style={{ marginTop: '24px' }}>
                <a
                  href="/exercise"
                  className="btn btn-primary"
                  style={{ padding: '12px 28px', fontSize: 'var(--size-control)' }}
                >
                  Launch Posture Detection
                </a>
              </div>
            </div>
            <div className="phone-frame" id="frame-posture">
              <div className="showcase-tabs">
                {['Live Posture', 'History', 'Exercises'].map((tabName, idx) => (
                  <button
                    key={tabName}
                    className={`stab ${postureTab === idx ? 'active' : ''}`}
                    aria-pressed={postureTab === idx}
                    onClick={() => setPostureTab(idx)}
                  >
                    {tabName}
                  </button>
                ))}
              </div>
              {postureTab === 0 ? (
                <>
                  <div className="posture-demo">
                    <svg
                      className="skeleton-svg"
                      viewBox="0 0 100 200"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <line x1="50" y1="30" x2="50" y2="80" className="skel-bone" />
                      <line x1="50" y1="80" x2="54" y2="130" className="skel-bone bad" />
                      <line x1="28" y1="50" x2="72" y2="50" className="skel-bone" />
                      <line x1="28" y1="50" x2="18" y2="90" className="skel-bone" />
                      <line x1="18" y1="90" x2="12" y2="125" className="skel-bone" />
                      <line x1="72" y1="50" x2="82" y2="90" className="skel-bone" />
                      <line x1="82" y1="90" x2="88" y2="125" className="skel-bone" />
                      <line x1="40" y1="130" x2="66" y2="130" className="skel-bone bad" />
                      <line x1="42" y1="130" x2="38" y2="170" className="skel-bone" />
                      <line x1="38" y1="170" x2="36" y2="195" className="skel-bone" />
                      <line x1="64" y1="130" x2="68" y2="170" className="skel-bone" />
                      <line x1="68" y1="170" x2="70" y2="195" className="skel-bone" />
                      <circle cx="50" cy="18" r="12" className="skel-bone" strokeWidth="2" />
                      <circle cx="50" cy="30" r="4" className="skel-joint" />
                      <circle cx="28" cy="50" r="5" className="skel-joint" />
                      <circle cx="72" cy="50" r="5" className="skel-joint" />
                      <circle cx="18" cy="90" r="4" className="skel-joint bad" />
                      <circle cx="82" cy="90" r="4" className="skel-joint" />
                      <circle cx="50" cy="80" r="4" className="skel-joint" />
                      <circle cx="54" cy="130" r="5" className="skel-joint bad" />
                      <circle cx="38" cy="170" r="4" className="skel-joint" />
                      <circle cx="68" cy="170" r="4" className="skel-joint" />
                    </svg>
                    <div className="posture-badge">&#9888; Slouch Detected</div>
                    <div className="posture-fix">
                      <span>&#128161;</span>
                      Straighten lower back &mdash; tuck pelvis slightly forward
                    </div>
                  </div>
                  <div className="result-pills" style={{ justifyContent: 'center' }}>
                    <span className="rpill rpill-red">Spine: Misaligned</span>
                    <span className="rpill rpill-amber">Shoulders: OK</span>
                    <span className="rpill rpill-orange">Score: 61 / 100</span>
                  </div>
                </>
              ) : postureTab === 1 ? (
                <DemoSummary
                  title="Sample posture history"
                  rows={[
                    ['Today · Squats', '61 / 100'],
                    ['Tuesday · Plank', '84 / 100'],
                    ['Monday · Lunges', '78 / 100'],
                  ]}
                />
              ) : (
                <DemoSummary
                  title="Sample exercises"
                  rows={[
                    ['Squats', '3 sets of 10 reps'],
                    ['Lunges', '2 sets of 8 per side'],
                    ['Plank', '3 holds of 20 seconds'],
                  ]}
                />
              )}
            </div>
          </div>

          {/* PANEL 3: AI CHAT */}
          <div className="showcase-grid" id="showcase-chat">
            <div className="phone-frame" id="frame-chat">
              <div className="showcase-tabs">
                {['AI Coach Chat', 'Workout Plan', 'Diet Plan'].map((tabName, idx) => (
                  <button
                    key={tabName}
                    className={`stab ${chatTab === idx ? 'active' : ''}`}
                    aria-pressed={chatTab === idx}
                    onClick={() => setChatTab(idx)}
                  >
                    {tabName}
                  </button>
                ))}
              </div>
              {chatTab === 0 ? (
                <div className="chat-window">
                  <div className="chat-msg">
                    <div className="chat-avatar ai">F</div>
                    <div className="chat-bubble ai">
                      Hey! I noticed you skipped your strength session yesterday. Want me to adjust
                      today's plan? Your recovery score looks great &#128170;
                    </div>
                  </div>
                  <div className="chat-msg user">
                    <div className="chat-avatar usr">U</div>
                    <div className="chat-bubble usr">
                      Yes please! Also, I had a heavy meal last night &mdash; can you compensate in
                      today's diet?
                    </div>
                  </div>
                  <div className="chat-msg">
                    <div className="chat-avatar ai">F</div>
                    <div className="chat-bubble ai">
                      On it! I've shifted your deficit by 200 kcal today and moved your strength
                      session to 6 PM. For lunch I recommend a high-protein salad &mdash; want a
                      recipe?
                    </div>
                  </div>
                  <div className="chat-msg user">
                    <div className="chat-avatar usr">U</div>
                    <div className="chat-bubble usr">That's perfect. Yes send me a recipe!</div>
                  </div>
                  <div className="chat-msg">
                    <div className="chat-avatar ai">F</div>
                    <div className="chat-typing">
                      <span className="dot-bounce"></span>
                      <span className="dot-bounce"></span>
                      <span className="dot-bounce"></span>
                    </div>
                  </div>
                </div>
              ) : chatTab === 1 ? (
                <DemoSummary
                  title="Sample strength session · 6 PM"
                  rows={[
                    ['Warm-up', '5 min brisk walk'],
                    ['Squats', '3 sets of 10 reps'],
                    ['Push-ups', '2 sets of 8 reps'],
                    ['Cool-down', '5 min easy walk'],
                  ]}
                />
              ) : (
                <DemoSummary
                  title="Sample meal plan"
                  rows={[
                    ['Breakfast', 'Oats, milk and banana'],
                    ['Lunch', 'Chicken and chickpea salad'],
                    ['Snack', 'Yogurt and berries'],
                    ['Dinner', 'Rice, lentils and vegetables'],
                  ]}
                />
              )}
            </div>
            <div className="showcase-info">
              <div>
                <p className="section-label" style={{ textAlign: 'left', marginBottom: '10px' }}>
                  Conversational AI
                </p>
                <h3 className="showcase-headline">
                  A Coach That Truly <span className="gradient-text">Knows You.</span>
                </h3>
                <p className="showcase-sub" style={{ marginTop: '14px' }}>
                  Fitzer's AI coach reads your history, tracks your mood, and adapts your plan
                  daily. Not a chatbot &mdash; a coach with memory, intuition, and zero judgment.
                </p>
              </div>
              <div className="showcase-metrics">
                <div className="metric-box">
                  <div className="metric-val">24/7</div>
                  <div className="metric-key">Available</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">&lt;2s</div>
                  <div className="metric-key">Response Time</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">&#8734;</div>
                  <div className="metric-key">Memory</div>
                </div>
                <div className="metric-box">
                  <div className="metric-val">100%</div>
                  <div className="metric-key">Personalised</div>
                </div>
              </div>
              <ul className="feature-list-mini">
                <li>
                  <span className="fli-dot olive"></span>Remembers every meal, workout, and goal you
                  set
                </li>
                <li>
                  <span className="fli-dot orange"></span>Proactively adjusts plans based on your
                  behaviour
                </li>
                <li>
                  <span className="fli-dot red"></span>Answers science-backed nutrition and exercise
                  questions
                </li>
                <li>
                  <span className="fli-dot amber"></span>Motivates through streaks, badges, and
                  challenges
                </li>
              </ul>
              <div style={{ marginTop: '24px' }}>
                <a
                  href="/aicoach"
                  className="btn btn-primary"
                  style={{ padding: '12px 28px', fontSize: 'var(--size-control)' }}
                >
                  Open AI Coach
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
