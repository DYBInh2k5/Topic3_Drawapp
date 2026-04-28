import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import DrawingPage from './pages/DrawingPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/draw" element={<DrawingPage />} />
      <Route path="/draw/:id" element={<DrawingPage />} />
    </Routes>
  )
}

export default App
