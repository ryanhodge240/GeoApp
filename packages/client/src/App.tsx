import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CountriesProvider } from './context/CountriesContext'
import { Landing } from './pages/Landing'
import { ModeSelect } from './pages/ModeSelect'
import { PracticeSelect } from './pages/PracticeSelect'
import { QuizSelect } from './pages/QuizSelect'
import { CountriesMap } from './pages/practice/CountriesMap'
import { CapitalsMap } from './pages/practice/CapitalsMap'
import { CountriesQuiz } from './pages/quiz/CountriesQuiz'
import { CapitalsQuiz } from './pages/quiz/CapitalsQuiz'

export function App() {
  return (
    <BrowserRouter>
      <CountriesProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/mode" element={<ModeSelect />} />
          <Route path="/practice" element={<PracticeSelect />} />
          <Route path="/practice/countries" element={<CountriesMap />} />
          <Route path="/practice/capitals" element={<CapitalsMap />} />
          <Route path="/quiz" element={<QuizSelect />} />
          <Route path="/quiz/countries" element={<CountriesQuiz />} />
          <Route path="/quiz/capitals" element={<CapitalsQuiz />} />
        </Routes>
      </CountriesProvider>
    </BrowserRouter>
  )
}
