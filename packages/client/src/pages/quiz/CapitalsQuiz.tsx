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
  flashCca2: string | null
}

function initQuiz(countries: Country[]): QuizState {
  // Only include countries that have a capital with coordinates
  const eligible = countries.filter(c => c.ccn3 && c.capitalInfo.latlng && c.capital[0])
  const shuffled = [...eligible].sort(() => Math.random() - 0.5)
  return {
    queue: shuffled,
    total: shuffled.length,
    score: 0,
    missedCcn3: new Set(),
    finished: false,
    lastResult: null,
    flashCca2: null,
  }
}

export function CapitalsQuiz() {
  const navigate = useNavigate()
  const { countries, loading } = useCountries()
  const [quiz, setQuiz] = useState<QuizState | null>(null)

  if (!loading && countries.length > 0 && quiz === null) {
    setQuiz(initQuiz(countries))
  }

  const handleCapitalClick = useCallback(
    (clicked: Country) => {
      if (!quiz || quiz.finished) return
      const current = quiz.queue[0]
      if (!current) return

      const correct = clicked.cca2 === current.cca2

      if (correct) {
        const newQueue = quiz.queue.slice(1)
        setQuiz(prev => ({
          ...prev!,
          queue: newQueue,
          score: prev!.score + 1,
          lastResult: 'correct',
          flashCca2: current.cca2,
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
          flashCca2: clicked.cca2,
          missedCcn3: new Set([...prev!.missedCcn3, current.ccn3]),
        }))
      }

      setTimeout(() => {
        setQuiz(prev => (prev ? { ...prev, lastResult: null, flashCca2: null } : null))
      }, 500)
    },
    [quiz],
  )

  // For capitals quiz, colorOverrides highlight the country of the flashed capital
  const colorOverrides = useMemo(() => {
    const map = new Map<string, string>()
    if (quiz?.flashCca2) {
      const country = countries.find(c => c.cca2 === quiz.flashCca2)
      if (country?.ccn3) {
        map.set(country.ccn3, quiz.lastResult === 'correct' ? '#15803d' : '#b91c1c')
      }
    }
    quiz?.missedCcn3.forEach(id => {
      if (!map.has(id)) map.set(id, '#3b1a1a')
    })
    return map
  }, [quiz?.flashCca2, quiz?.lastResult, quiz?.missedCcn3, countries])

  if (loading || !quiz) {
    return <LoadingScreen onBack={() => navigate('/quiz')} />
  }

  if (quiz.finished) {
    return (
      <ScoreSummary
        score={quiz.score}
        total={quiz.total}
        missedCcn3={quiz.missedCcn3}
        quizMode="capitals"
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
        questionLabel="Find this capital:"
        question={current.capital[0]}
        score={quiz.score}
        correct={correct}
        total={quiz.total}
      />
      <div style={{ flex: 1, minHeight: 0 }}>
        <WorldMap
          mode="capitals-quiz"
          onCapitalClick={handleCapitalClick}
          colorOverrides={colorOverrides}
        />
      </div>
    </div>
  )
}

function LoadingScreen({ onBack }: { onBack: () => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: 16 }}>
      <p style={{ color: '#94a3b8', fontSize: 18 }}>Loading capitals…</p>
      <button
        onClick={onBack}
        style={{ background: 'none', border: '1px solid #334155', color: '#94a3b8', borderRadius: 8, padding: '8px 16px', cursor: 'pointer' }}
      >
        ← Back
      </button>
    </div>
  )
}
