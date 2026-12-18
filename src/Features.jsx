import PublicLayout from './PublicLayout'
import './showcase.css'

export default function Features() {
  return (
    <PublicLayout>
      <section className="section features showcase-page" id="features">
        <div className="container">
          <div className="section-header">
            <p className="section-label">Core Intelligence</p>
            <h1 className="section-title">
              Everything You Need to <span className="gradient-text">Transform</span>
            </h1>
            <p className="section-desc">
              Five synchronized AI systems engineered to craft your ultimate body composition and
              performance.
            </p>
          </div>

          {/* Zigzag Timeline Container */}
          <div className="features-zigzag-container">
            {/* Feature 1: Food Calorie Detection */}
            <div className="zigzag-row zigzag-left" id="feat-calorie">
              <a className="zigzag-card feature-card card-orange" href="/diet.html">
                <div className="card-header-row">
                  <div className="card-icon-wrap icon-orange">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 2a10 10 0 1 0 10 10" />
                      <path d="M12 6v6l4 2" />
                      <circle cx="19" cy="5" r="3" />
                    </svg>
                  </div>
                  <div className="card-tag">Vision AI &bull; Step 01</div>
                </div>
                <h3 className="card-title">Food Calorie Detection</h3>
                <p className="card-desc">
                  Simply snap a photo of any meal. Fitzer's computer vision instantly identifies
                  every food item, portions, exact caloric density, and macro split.
                </p>
                <ul className="card-bullets">
                  <li>
                    <span className="bullet-dot orange"></span>Instant multi-item meal scanning
                  </li>
                  <li>
                    <span className="bullet-dot orange"></span>Automated protein, carb & fat
                    breakdown
                  </li>
                  <li>
                    <span className="bullet-dot orange"></span>Restaurant & packaged barcode
                    recognition
                  </li>
                </ul>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '14px',
                  }}
                >
                  <div className="card-badge">98.4% Accuracy</div>
                  <span
                    style={{
                      color: 'var(--highlight)',
                      fontSize: 'var(--size-small)',
                      fontWeight: 600,
                    }}
                  >
                    Open Diet Module &rarr;
                  </span>
                </div>
              </a>
              <div className="zigzag-visual-preview preview-orange">
                <div className="preview-mini-metric">
                  <span className="pm-label">Detected Dish</span>
                  <span className="pm-val">Grilled Salmon & Quinoa</span>
                  <span className="pm-sub">540 kcal &bull; 42g Protein &bull; 18g Fat</span>
                </div>
              </div>
            </div>

            {/* Feature 2: Posture Correction */}
            <div className="zigzag-row zigzag-right" id="feat-posture">
              <div className="zigzag-visual-preview preview-red">
                <div className="preview-mini-metric">
                  <span className="pm-label">Joint Tracking</span>
                  <span className="pm-val">Spine & Hip Alignment</span>
                  <span className="pm-sub green-txt">&#10003; 98% Biomechanical Precision</span>
                </div>
              </div>
              <a className="zigzag-card feature-card card-red" href="/exercise.html">
                <div className="card-header-row">
                  <div className="card-icon-wrap icon-red">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
                      <path d="M6.5 8.5C4.7 9.8 4 12 4 12s2 2.5 5 3l1 5h4l1-5c3-.5 5-3 5-3s-.7-2.2-2.5-3.5" />
                      <path d="M12 15v4" />
                    </svg>
                  </div>
                  <div className="card-tag">Real-Time CV &bull; Step 02</div>
                </div>
                <h3 className="card-title">Posture Correction</h3>
                <p className="card-desc">
                  Your camera acts as an Olympic coach in your pocket &mdash; tracking 33 skeletal
                  keypoints to alert you to form breakdowns before injury occurs.
                </p>
                <ul className="card-bullets">
                  <li>
                    <span className="bullet-dot red"></span>Sub-millisecond joint tracking
                  </li>
                  <li>
                    <span className="bullet-dot red"></span>Real-time audio correction cues
                  </li>
                  <li>
                    <span className="bullet-dot red"></span>Biomechanical injury prevention
                  </li>
                </ul>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '14px',
                  }}
                >
                  <div className="card-badge red-badge">Live 60 FPS</div>
                  <span
                    style={{
                      color: 'var(--highlight)',
                      fontSize: 'var(--size-small)',
                      fontWeight: 600,
                    }}
                  >
                    Start Exercise &rarr;
                  </span>
                </div>
              </a>
            </div>

            {/* Feature 3: Personalised AI Assistant */}
            <div className="zigzag-row zigzag-left" id="feat-ai">
              <a className="zigzag-card feature-card card-olive" href="/coach.html">
                <div className="card-header-row">
                  <div className="card-icon-wrap icon-olive">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="3" width="18" height="18" rx="3" />
                      <path d="M9 9h.01M15 9h.01M9 15h6" />
                      <circle cx="12" cy="12" r="1" />
                    </svg>
                  </div>
                  <div className="card-tag">Generative AI &bull; Step 03</div>
                </div>
                <h3 className="card-title">Personalised AI Assistant</h3>
                <p className="card-desc">
                  Your 24/7 dedicated fitness intelligence. Ask questions about recovery,
                  progressive overload, sleep optimization, or instant recipe substitutions.
                </p>
                <ul className="card-bullets">
                  <li>
                    <span className="bullet-dot olive"></span>Context-aware training guidance
                  </li>
                  <li>
                    <span className="bullet-dot olive"></span>Daily readiness & recovery adaptation
                  </li>
                  <li>
                    <span className="bullet-dot olive"></span>Direct voice & text interactive chat
                  </li>
                </ul>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '14px',
                  }}
                >
                  <div className="card-badge olive-badge">Always Active</div>
                  <span
                    style={{
                      color: 'var(--highlight)',
                      fontSize: 'var(--size-small)',
                      fontWeight: 600,
                    }}
                  >
                    Chat with Coach &rarr;
                  </span>
                </div>
              </a>
              <div className="zigzag-visual-preview preview-olive">
                <div className="preview-mini-metric">
                  <span className="pm-label">AI Coach Intelligence</span>
                  <span className="pm-val">"Recovery 92% &bull; Ready for Legs"</span>
                  <span className="pm-sub">Auto-adjusted 3 exercises today</span>
                </div>
              </div>
            </div>

            {/* Feature 4: Smart Diet Plans */}
            <div className="zigzag-row zigzag-right" id="feat-diet">
              <div className="zigzag-visual-preview preview-amber">
                <div className="preview-mini-metric">
                  <span className="pm-label">Weekly Macro Goal</span>
                  <span className="pm-val">2,400 kcal &bull; 190g Protein</span>
                  <span className="pm-sub amber-txt">&#10022; Clean Hypertrophy Plan</span>
                </div>
              </div>
              <a className="zigzag-card feature-card card-amber" href="/diet.html">
                <div className="card-header-row">
                  <div className="card-icon-wrap icon-amber">
                    <svg
                      width="28"
                      height="28"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M3 6h18M3 12h18M3 18h18" />
                      <path d="M8 6V4M16 6V4M8 18v2M16 18v2" />
                    </svg>
                  </div>
                  <div className="card-tag">Nutrition Science &bull; Step 04</div>
                </div>
                <h3 className="card-title">Smart Diet Plans</h3>
                <p className="card-desc">
                  Dynamic meal plans engineered around your metabolic rate, food allergies, cultural
                  preferences, and physique goals &mdash; updated every single week.
                </p>
                <ul className="card-bullets">
                  <li>
                    <span className="bullet-dot amber"></span>Keto, high-protein, Mediterranean,
                    vegan
                  </li>
                  <li>
                    <span className="bullet-dot amber"></span>1-tap smart grocery shopping lists
                  </li>
                  <li>
                    <span className="bullet-dot amber"></span>Micronutrient and electrolyte
                    balancing
                  </li>
                </ul>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '14px',
                  }}
                >
                  <div className="card-badge amber-badge">Weekly Refreshed</div>
                  <span
                    style={{
                      color: 'var(--highlight)',
                      fontSize: 'var(--size-small)',
                      fontWeight: 600,
                    }}
                  >
                    Explore Diets &rarr;
                  </span>
                </div>
              </a>
            </div>

            {/* Feature 5: Exercise Recommendations */}
            <div className="zigzag-finale" id="feat-exercise">
              <a className="feature-card card-full card-cyan" href="/exercise.html">
                <div className="exercise-card-inner">
                  <div className="exercise-text">
                    <div className="card-icon-wrap icon-cyan">
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M6.5 6.5h11M6.5 17.5h11M4 12h16M7 9l-3 3 3 3M17 9l3 3-3 3" />
                      </svg>
                    </div>
                    <div className="card-tag">Adaptive AI &bull; Step 05</div>
                    <h3 className="card-title">Exercise Recommendations</h3>
                    <p className="card-desc">
                      No two training sessions are identical. Fitzer computes your recovery index,
                      past strength data, and gym gear to deliver the perfect workout protocol.
                    </p>
                    <ul className="card-bullets horizontal">
                      <li>
                        <span className="bullet-dot cyan"></span>Adaptive progressive overload
                      </li>
                      <li>
                        <span className="bullet-dot cyan"></span>Home and commercial gym routines
                      </li>
                      <li>
                        <span className="bullet-dot cyan"></span>3D motion-guided form instructions
                      </li>
                      <li>
                        <span className="bullet-dot cyan"></span>Fatigue-based auto-deloading
                      </li>
                    </ul>
                  </div>
                  <div className="exercise-visual">
                    <div className="workout-ring">
                      <svg viewBox="0 0 160 160" className="ring-svg">
                        <circle
                          cx="80"
                          cy="80"
                          r="65"
                          fill="none"
                          stroke="#000000"
                          strokeWidth="14"
                        />
                        <circle
                          cx="80"
                          cy="80"
                          r="65"
                          fill="none"
                          stroke="url(#ringGrad)"
                          strokeWidth="14"
                          strokeDasharray="408"
                          strokeDashoffset="100"
                          strokeLinecap="round"
                          transform="rotate(-90 80 80)"
                          className="ring-progress"
                        />
                        <defs>
                          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#a30d32" />
                            <stop offset="100%" stopColor="#6d011a" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div className="ring-center">
                        <span className="ring-pct">76%</span>
                        <span className="ring-label">Goal</span>
                      </div>
                    </div>
                    <div className="workout-stats">
                      <div className="ws-item">
                        <span className="ws-val">45</span>
                        <span className="ws-key">Min</span>
                      </div>
                      <div className="ws-divider"></div>
                      <div className="ws-item">
                        <span className="ws-val">380</span>
                        <span className="ws-key">kcal</span>
                      </div>
                      <div className="ws-divider"></div>
                      <div className="ws-item">
                        <span className="ws-val">12</span>
                        <span className="ws-key">Exercises</span>
                      </div>
                    </div>
                  </div>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  )
}
