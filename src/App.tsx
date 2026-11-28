import { Routes, Route } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Lobby from './pages/Lobby'
import Arena from './pages/Arena'
import Verdict from './pages/Verdict'
import Dashboard from './pages/Dashboard'
import NavBar from './components/NavBar'

export default function App() {
  return (
    <div className="min-h-screen bg-arena-bg text-arena-text">
      <NavBar />
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/arena" element={<Arena />} />
          <Route path="/verdict" element={<Verdict />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </AnimatePresence>
    </div>
  )
}

