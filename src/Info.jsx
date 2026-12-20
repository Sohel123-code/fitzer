import PublicLayout from './PublicLayout'
import './showcase.css'

const email = import.meta.env.VITE_SUPPORT_EMAIL?.trim()
const pages = {
  privacy: {
    title: 'Privacy Policy',
    sections: [
      [
        'Account and email',
        'Fitzer uses your email for sign-in, verification and password recovery. Supabase manages authentication and stores your profile. If you choose Google sign-in, we also receive account details such as your name and profile photo.',
      ],
      [
        'Camera and posture tracking',
        'Starting camera coaching requires camera permission. During AI training, Fitzer sends compressed camera frames and the exercise name to the posture service hosted on Render. The service analyzes body landmarks and returns form feedback and rep counts. This training stream does not request microphone audio.',
        'The web camera assistant processes poses on your device. AI training can also use on-device analysis while it reconnects. Frames can be sent to the service again when the connection returns. Use Stop Training or close the workout to end the session. You can revoke camera access in your browser settings.',
      ],
      [
        'Fitness records and reminders',
        'Fitzer stores account and fitness information in your browser and syncs profile details, fitness preferences and workout days with Supabase. If you enable meal reminders, Fitzer uses your reminder schedule and browser push subscription to deliver notifications. You can disable notifications in your browser settings.',
      ],
      [
        'AI coaching',
        'Voice chat uses your microphone after you start a call. Your browser may send audio to its speech recognition service. Fitzer sends the transcript to the coach and uses your device’s speech service to read replies. Mute pauses listening. End closes the voice session and leaves the conversation in the chat window.',
        'When you use the coach, Fitzer sends conversation content and relevant fitness context to Groq to generate a reply. Avoid including confidential information. Vercel hosts the website and processes requests to its API.',
      ],
      [
        'Storage and your choices',
        'Signing out does not delete saved account records. Clearing site data removes local copies but does not erase synced records. You can edit your name in Profile. Contact us to ask about retention, access, correction or deletion. Do not send passwords, recovery links or camera images.',
      ],
    ],
  },
  terms: {
    title: 'Terms of Service',
    sections: [
      [
        'Your account',
        'Use your own email address, keep your credentials private and tell us if you suspect unauthorized access. Only use the camera with the permission of everyone in view.',
      ],
      [
        'Fitness guidance',
        'Fitzer provides general fitness information. Camera feedback, meal estimates and AI-generated plans can be inaccurate. They do not replace professional medical or nutritional advice. Choose activities appropriate for your circumstances.',
      ],
      [
        'Responsible use',
        'Do not access other accounts, interfere with the service or upload content you do not have permission to share. Features that rely on your device, network or external providers may be unavailable at times.',
      ],
    ],
  },
  contact: {
    title: 'Contact',
    sections: [
      [
        'Account and privacy requests',
        email
          ? 'Email us about your account, data access or deletion. Keep passwords, sign-in codes and health information out of your message.'
          : 'For private requests, use the project link below to ask the team for a private contact channel. Do not post your email, health information, passwords, photos or sign-in links publicly.',
      ],
      [
        'Report a problem',
        'Include the page name, your device and browser, and the steps that led to the issue. GitHub reports are public. Remove personal details before submitting a report.',
      ],
    ],
  },
}

const key = new URLSearchParams(location.search).get('page')
const page = Object.hasOwn(pages, key) ? pages[key] : pages.privacy
document.title = page.title + ' | Fitzer'

export default function Info() {
  return (
    <PublicLayout>
      <article className="showcase-page">
        <div className="container" style={{ maxWidth: 780, overflowWrap: 'anywhere' }}>
          <header className="section-header">
            <p className="section-label">Fitzer</p>
            <h1 className="section-title">{page.title}</h1>
          </header>
          {page.sections.map(([heading, ...paragraphs]) => (
            <section key={heading} style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 'var(--size-card)' }}>{heading}</h2>
              {paragraphs.map((text) => (
                <p key={text} style={{ color: 'var(--muted)', marginTop: 8 }}>
                  {text}
                </p>
              ))}
            </section>
          ))}
          {page === pages.contact ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              {email && <a href={'mailto:' + email}>{email}</a>}
              <a href="https://github.com/Sohel123-code/fitzer/issues">Fitzer on GitHub ↗</a>
            </div>
          ) : (
            <a className="btn btn-primary" href="/info?page=contact">
              Contact Fitzer
            </a>
          )}
        </div>
      </article>
    </PublicLayout>
  )
}
