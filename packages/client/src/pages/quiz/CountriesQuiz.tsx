import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCountries } from '../../context/CountriesContext'
import type { Country } from '../../types'
import { WorldMap } from '../../components/WorldMap'
import { QuizHUD } from '../../components/QuizHUD'
import { ScoreSummary } from '../../components/ScoreSummary'

interface QuizState {
  queue: Country[]
  total: number
  score: number
  missedCcn3: Set<string>
  finished: boolean
  lastResult: 'correct' | 'wrong' | null
  flashId: string | null
}

function initQuiz(countries: Country[]): QuizState {
  const eligible = countries.filter(c => c.ccn3)
  const shuffled = [...eligible].sort(() => Math.random() - 0.5)
  return {
    queue: shuffled,
    total: shuffled.length,
    score: 0,
    missedCcn3: new Set(),
    finished: false,
    lastResult: null,
    flashId: null,
  }
}

export function CountriesQuiz() {
  const navigate = useNavigate()
  const { countries, loading } = useCountries()
  const [quiz, setQuiz] = useState<QuizState | null>(null)

  // Initialize quiz once countries are loaded
  if (!loading && countries.length > 0 && quiz === null) {
    setQuiz(initQuiz(countries))
  }

  const handleCountryClick = useCallback(
    (clicked: Country | null) => {
      if (!clicked || !quiz || quiz.finished) return
      const current = quiz.queue[0]
      if (!current) return

      const correct = clicked.ccn3 === current.ccn3

      if (correct) {
        const newQueue = quiz.queue.slice(1)
        setQuiz(prev => ({
          ...prev!,
          queue: newQueue,
          score: prev!.score + 1,
          lastResult: 'correct',
          flashId: current.ccn3,
          finished: newQueue.length === 0,
        }))
      } else {
        const rest = quiz.queue.slice(1)
        const insertAt = rest.length > 0 ? Math.floor(Math.random() * rest.length) + 1 : 0
        const newQueue = [...rest.slice(0, insertAt), current, ...rest.slice(insertAt)]
        setQuiz(prev => ({
          ...prev!,
          queue: newQueue,
          score: prev!.score - 1,
          lastResult: 'wrong',
          flashId: clicked.ccn3,
          missedCcn3: new Set([...prev!.missedCcn3, current.ccn3]),
        }))
      }

      setTimeout(() => {
        setQuiz(prev => (prev ? { ...prev, lastResult: null, flashId: null } : null))
      }, 500)
    },
    [quiz],
  )

  const colorOverrides = useMemo(() => {
    const map = new Map<string, string>()
    if (quiz?.flashId) {
      map.set(quiz.flashId, quiz.lastResult === 'correct' ? '#15803d' : '#b91c1c')
    }
    // Keep missed countries subtly highlighted
    quiz?.missedCcn3.forEach(id => {
      if (id !== quiz.flashId) map.set(id, '#3b1a1a')
    })
    return map
  }, [quiz?.flashId, quiz?.lastResult, quiz?.missedCcn3])

  if (loading || !quiz) {
    return <LoadingScreen onBack={() => navigate('/quiz')} />
  }

  if (quiz.finished) {
    return (
      <ScoreSummary
        score={quiz.score}
        total={quiz.total}
        missedCcn3={quiz.missedCcn3}
        quizMode="countries"
        onMenu={() => navigate('/')}
        onRetry={() => setQuiz(initQuiz(countries))}
      />
    )
  }

  const current = quiz.queue[0]
  const correct = quiz.total - quiz.queue.length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      <QuizHUD
        questionLabel="Find this country:"
        question={current.name.common}
        score={quiz.score}
        correct={correct}
        total={quiz.total}
      />
      <div style={{ flex: 1, minHeight: 0 }}>
        <WorldMap
          mode="countries-quiz"
          onCountryClick={handleCountryClick}
          colorOverrides={colorOverrides}
        />
      </div>
    </div>
  )
}

function LoadingScreen({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: 16 }}>
      <p style={{ color: '#94a3b8', fontSize: 18 }}>Loading countries…</p>
      <button
        onClick={onBack}
        style={{ background: 'none', border: '1px solid #334155', color: '#94a3b8', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' }}
      >
        ← Back
      </button>
    </div>
  )
}
