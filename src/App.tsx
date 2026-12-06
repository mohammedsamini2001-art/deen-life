import { useEffect, useState } from 'react'
import TawheedAqidahScreen from './features/islamic-learning/tawheed-aqidah/TawheedAqidahScreen'
import TawheedAqidahLessonScreen from './features/islamic-learning/tawheed-aqidah/TawheedAqidahLessonScreen'
import QuranReader from './features/quran/QuranReader'
import PrayerTimes from './features/prayer/PrayerTimes'
import DuasScreen from './features/duas/DuasScreen'
import QiblaDetector from './features/qibla/QiblaDetector'
import KnowledgeScreen from './features/knowledge/KnowledgeScreen'
import PremiumScreen from './features/premium/PremiumScreen'
import IslamicLearningScreen from './features/islamic-learning/IslamicLearningScreen'
import TasbihScreen from './features/tasbih/TasbihScreen'
import DeenAiScreen from './features/ai/DeenAiScreen'
import SahihBukhariScreen from './features/islamic-learning/hadith/SahihBukhariScreen'
import SahihBukhariLessonScreen from './features/islamic-learning/hadith/SahihBukhariLessonScreen'
import FiqhScreen from './features/islamic-learning/fiqh/FiqhScreen'
import SeerahScreen from './features/islamic-learning/seerah/SeerahScreen'
import SeerahLessonScreen from './features/islamic-learning/seerah/SeerahLessonScreen'

type Page = 'home' | 'quran' | 'prayer' | 'duas' | 'qibla' | 'knowledge' | 'premium' | 'tasbih' | 'ai' | 'islamic-learning' | 'fiqh' | 'tawheed-aqidah' | 'tawheed-aqidah-lesson' | 'sahih-bukhari' | 'sahih-bukhari-lesson' | 'seerah' | 'seerah-lesson'

const pages: { id: Page; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'quran', label: 'Quran', icon: '☾' },
  { id: 'prayer', label: 'Prayer', icon: '◷' },
  { id: 'duas', label: 'Duas', icon: '✦' },
  { id: 'qibla', label: 'Qibla', icon: '◎' },
  { id: 'knowledge', label: 'Learn', icon: '▤' },
]

const DAILY_MESSAGES = [
  'Make today meaningful.',
  'Guard your prayers.',
  'Begin your day with remembrance of Allah.',
  'Seek knowledge that benefits you.',
  'Be grateful for the blessings you already have.',
  'Do one good deed quietly.',
  'Let your character reflect your faith.',
  'Keep your heart connected to Allah.',
  'Choose patience when things become difficult.',
  'Make time for the Qur’an today.',
  'Speak with kindness.',
  'Trust Allah while doing your part.',
  'Small consistent deeds can become great deeds.',
  'Remember Allah in the moments between your plans.',
  'Use today as an opportunity to grow.',
  'Forgive where forgiveness brings goodness.',
  'Protect your tongue and purify your intention.',
  'Give someone hope today.',
  'Turn your worries into sincere dua.',
  'Let your actions carry your values.',
]

function getRandomMessage(current: string): string {
  const choices = DAILY_MESSAGES.filter(message => message !== current)
  return choices[Math.floor(Math.random() * choices.length)]
}

function getInitialPage(): Page {
  const params = new URLSearchParams(window.location.search)
  if (params.has('reference') || params.has('trxref') || params.has('premium_callback')) {
    return 'premium'
  }
  return 'home'
}

function App() {
  const [page, setPage] = useState<Page>(getInitialPage)
  const [dailyMessage, setDailyMessage] = useState(DAILY_MESSAGES[0])
  const [learningLanguage, setLearningLanguage] = useState<'ar' | 'en' | 'sw' | 'fr'>('en')
  const [selectedTawheedLesson, setSelectedTawheedLesson] = useState(1)
  const [selectedBukhariBook, setSelectedBukhariBook] = useState(1)
  const [selectedSeerahLesson, setSelectedSeerahLesson] = useState(1)

  useEffect(() => {
    const initialPage = getInitialPage()
    window.history.replaceState({ page: initialPage }, '', window.location.href)

    const handlePopState = (event: PopStateEvent) => {
      const nextPage = event.state?.page as Page | undefined
      setPage(nextPage ?? 'home')
    }

    window.addEventListener('popstate', handlePopState)

    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigateTo = (nextPage: Page) => {
    if (nextPage === page) return
    window.history.pushState({ page: nextPage }, '', window.location.href)
    setPage(nextPage)
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDailyMessage(current => getRandomMessage(current))
    }, 15_000)

    return () => window.clearInterval(interval)
  }, [])

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <span className="eyebrow">HIKMAH LABS</span>
          <h1>DEEN LIFE</h1>
        </div>
        <button className="premium-button" onClick={() => navigateTo('premium')}>Premium</button>
      </header>

      <main className="content">
        {page === 'home' && <Home onNavigate={navigateTo} dailyMessage={dailyMessage} />}
        {page === 'quran' && <QuranReader onBack={() => navigateTo('home')} />}
        {page === 'prayer' && <PrayerTimes onBack={() => navigateTo('home')} onOpenPremium={() => navigateTo('premium')} />}
        {page === 'duas' && <DuasScreen onBack={() => navigateTo('home')} />}
        {page === 'qibla' && <QiblaDetector onBack={() => navigateTo('home')} />}
        {page === 'knowledge' && <KnowledgeScreen onBack={() => navigateTo('home')} />}
        {page === 'premium' && <PremiumScreen onOpenTasbih={() => navigateTo('tasbih')} onOpenAi={() => navigateTo('ai')} onOpenLearning={() => navigateTo('islamic-learning')} />}
        {page === 'tasbih' && <TasbihScreen onBack={() => navigateTo('premium')} onOpenPremium={() => navigateTo('premium')} />}
        {page === 'ai' && <DeenAiScreen onBack={() => navigateTo('premium')} onOpenPremium={() => navigateTo('premium')} />}
        {page === 'islamic-learning' && (
          <IslamicLearningScreen
            onBack={() => navigateTo('premium')}
            onOpenSubject={(slug, language) => {
              if (slug === 'tawheed-aqidah') {
                setLearningLanguage(language as 'ar' | 'en' | 'sw' | 'fr')
                navigateTo('tawheed-aqidah')
              }
              if (slug === 'hadith') {
                setLearningLanguage(language as 'ar' | 'en' | 'sw' | 'fr')
                navigateTo('sahih-bukhari')
              }
              if (slug === 'fiqh') {
                setLearningLanguage(language as 'ar' | 'en' | 'sw' | 'fr')
                navigateTo('fiqh')
              }
              if (slug === 'seerah') {
                setLearningLanguage(language as 'ar' | 'en' | 'sw' | 'fr')
                navigateTo('seerah')
              }
            }}
          />
        )}
        {page === 'fiqh' && (
          <FiqhScreen
            language={learningLanguage}
            onBack={() => navigateTo('islamic-learning')}
          />
        )}
        {page === 'seerah' && (
          <SeerahScreen
            language={learningLanguage}
            onBack={() => navigateTo('islamic-learning')}
            onOpenLesson={(lessonNumber) => {
              setSelectedSeerahLesson(lessonNumber)
              navigateTo('seerah-lesson')
            }}
          />
        )}
        {page === 'seerah-lesson' && (
          <SeerahLessonScreen
            lessonNumber={selectedSeerahLesson}
            onBack={() => navigateTo('seerah')}
          />
        )}
        {page === 'tawheed-aqidah' && (
          <TawheedAqidahScreen
            language={learningLanguage}
            onBack={() => navigateTo('islamic-learning')}
            onOpenLesson={(lessonNumber) => {
              setSelectedTawheedLesson(lessonNumber)
              navigateTo('tawheed-aqidah-lesson')
            }}
          />
        )}
        {page === 'tawheed-aqidah-lesson' && (
          <TawheedAqidahLessonScreen
            lessonNumber={selectedTawheedLesson}
            language={learningLanguage}
            onBack={() => navigateTo('tawheed-aqidah')}
          />
        )}
        {page === 'sahih-bukhari' && (
          <SahihBukhariScreen
            language={learningLanguage}
            onBack={() => navigateTo('islamic-learning')}
            onOpenBook={(bookNumber) => {
              setSelectedBukhariBook(bookNumber)
              navigateTo('sahih-bukhari-lesson')
            }}
          />
        )}

        {page === 'sahih-bukhari-lesson' && (
          <SahihBukhariLessonScreen
            bookNumber={selectedBukhariBook}
            language={learningLanguage}
            onBack={() => navigateTo('sahih-bukhari')}
          />
        )}
      </main>

      {page !== 'premium' && (
        <nav className="bottom-nav" aria-label="Main navigation">
          {pages.map(item => (
            <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => navigateTo(item.id)}>
              <span>{item.icon}</span>
              <small>{item.label}</small>
            </button>
          ))}
        </nav>
      )}
    </div>
  )
}

function Home({ onNavigate, dailyMessage }: { onNavigate: (page: Page) => void; dailyMessage: string }) {

  return (
    <div className="home-dashboard">
      <section className="home-hero">
        <div className="home-hero-art" aria-hidden="true">
          <div className="home-hero-glow" />
          <div className="home-hero-pattern" />
          <img
            className="home-hero-scene"
            src="/images/deen-life/home-hero.jpg"
            alt=""
          />
        </div>
        <div className="home-hero-content">
          <span className="eyebrow">ASSALAMU ALAIKUM</span>
          <h2 key={dailyMessage}>{dailyMessage}</h2>
          <p>Read, pray, remember and learn — one beautiful Muslim day at a time.</p>
          <button className="home-hero-action" onClick={() => onNavigate('quran')}>
            Continue your Qur’an journey →
          </button>
        </div>
      </section>

      <section className="dashboard-prayer card">
        <div>
          <span className="eyebrow">PRAYER</span>
          <h3>Prayer Times</h3>
          <p>Open Prayer Times to check your Salah schedule and prepare for the next prayer.</p>
        </div>
        <button className="dashboard-action" onClick={() => onNavigate('prayer')}>
          Open Prayer →
        </button>
      </section>

      <section className="continue-card card" onClick={() => onNavigate('quran')} role="button" tabIndex={0}>
        <div>
          <span className="eyebrow">THE QURAN</span>
          <h3>Read the Noble Qur’an</h3>
          <p>Open the verified Uthmani Arabic text and choose a surah to begin reading.</p>
        </div>
        <span className="continue-arrow">→</span>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">FOR YOUR DAY</span>
            <h3>Small moments, lasting benefit.</h3>
          </div>
        </div>

        <div className="content-rail">
          <button className="content-card" onClick={() => onNavigate('duas')}>
            <span className="content-icon">✦</span>
            <span className="eyebrow">DAILY DUA</span>
            <strong>Pause and remember Allah.</strong>
            <small>Explore Duas →</small>
          </button>

          <button className="content-card" onClick={() => onNavigate('knowledge')}>
            <span className="content-icon">▤</span>
            <span className="eyebrow">REFLECTION</span>
            <strong>Learn something beneficial today.</strong>
            <small>Open Learn →</small>
          </button>

          <button className="content-card" onClick={() => onNavigate('qibla')}>
            <span className="content-icon">◎</span>
            <span className="eyebrow">QIBLA</span>
            <strong>Find the direction for Salah.</strong>
            <small>Open Qibla →</small>
          </button>
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">QUICK ACCESS</span>
            <h3>Your essentials.</h3>
          </div>
        </div>

        <div className="quick-grid">
          <Feature title="Quran" icon="☾" onClick={() => onNavigate('quran')} />
          <Feature title="Prayer" icon="◷" onClick={() => onNavigate('prayer')} />
          <Feature title="Duas" icon="✦" onClick={() => onNavigate('duas')} />
          <Feature title="Qibla" icon="◎" onClick={() => onNavigate('qibla')} />
        </div>
      </section>

      <section className="sadaqah-card card" aria-labelledby="sadaqah-title">
        <span className="eyebrow">SUPPORT DEEN LIFE</span>
        <h3 id="sadaqah-title">Be Part of a Lasting Good</h3>
        <p>
          Support DEEN LIFE and help us maintain, improve and expand beneficial
          Islamic knowledge, Qur’an learning, prayer tools and reminders.
        </p>
        <p>
          With sincere intention, supporting beneficial knowledge may be an
          opportunity for ongoing reward, by Allah’s permission. Acceptance
          and reward are with Allah. May Allah accept your contribution. Ameen.
        </p>
        <p className="sadaqah-free-note">
          Essential Qur’an and worship features remain accessible for free.
        </p>
        <div className="sadaqah-pricing">KES 100 monthly · KES 650 yearly</div>
        <button className="sadaqah-button" onClick={() => onNavigate('premium')}>
          Subscribe to DEEN LIFE Premium →
        </button>
      </section>

      <section className="journey-card card">
        <span className="eyebrow">YOUR DEEN LIFE</span>
        <h3>A companion that grows with you.</h3>
        <p>As DEEN LIFE connects more of its features, this space will become a personal place for your worship, learning and daily progress.</p>
        <button className="secondary dashboard-wide-action" onClick={() => onNavigate('knowledge')}>
          Explore Islamic Knowledge →
        </button>
      </section>
      <footer className="site-footer" aria-label="Site information">
        <a href="/about.html">About</a>
        <a href="/privacy.html">Privacy Policy</a>
        <a href="/contact.html">Contact</a>
      </footer>
    </div>
  )
}

function Feature({ title, icon, onClick }: { title: string; icon: string; onClick: () => void }) {
  return (
    <button className="feature" onClick={onClick}>
      <span className="feature-icon">{icon}</span>
      <strong>{title}</strong>
      <span>Open →</span>
    </button>
  )
}

function Section({ title, text }: { title: string; text: string }) {
  return (
    <section className="card page-card">
      <button className="back" onClick={() => history.back()}>← Back</button>
      <span className="eyebrow">DEEN LIFE</span>
      <h2>{title}</h2>
      <p>{text}</p>
      <div className="status">MODULE READY</div>
    </section>
  )
}

export default App
