import { useNavigate, useParams } from 'react-router-dom'
import { useRef, useState, useEffect, useCallback } from 'react'
import Toolbar from '../components/Toolbar'
import Canvas from '../components/Canvas'
import { saveDrawing, getDrawing } from '../utils/storage'
import styles from './DrawingPage.module.css'

export default function DrawingPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const canvasRef = useRef(null)

  // Tool state
  const [tool, setTool] = useState('pencil')
  const [color, setColor] = useState('#1a1d2e')
  const [brushSize, setBrushSize] = useState(4)
  const [opacity, setOpacity] = useState(1)
  const [fillShape, setFillShape] = useState(false)

  // History for undo/redo
  const [history, setHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  // Drawing name
  const [name, setName] = useState('Bản vẽ mới')
  const [editingName, setEditingName] = useState(false)
  const [saved, setSaved] = useState(false)

  // Load existing drawing
  useEffect(() => {
    if (id) {
      const drawing = getDrawing(id)
      if (drawing) {
        setName(drawing.name)
      }
    }
  }, [id])

  const handleSave = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    const drawingId = id || Date.now().toString()
    saveDrawing({ id: drawingId, name, dataUrl, updatedAt: new Date().toISOString() })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }, [id, name])

  // Ctrl+Z / Ctrl+Y shortcuts
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault()
        setHistoryIndex(i => Math.max(i - 1, 0))
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault()
        setHistoryIndex(i => Math.min(i + 1, history.length - 1))
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [history.length, handleSave])

  const handleUndo = () => setHistoryIndex(i => Math.max(i - 1, 0))
  const handleRedo = () => setHistoryIndex(i => Math.min(i + 1, history.length - 1))

  const handleClear = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setHistory([])
    setHistoryIndex(-1)
  }

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `${name}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className={styles.page}>
      {/* Top bar */}
      <header className={styles.topbar}>
        <div className={styles.topLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/')}>
            ← Về trang chủ
          </button>
          <div className={styles.nameWrap}>
            {editingName ? (
              <input
                className={styles.nameInput}
                value={name}
                autoFocus
                onChange={e => setName(e.target.value)}
                onBlur={() => setEditingName(false)}
                onKeyDown={e => e.key === 'Enter' && setEditingName(false)}
              />
            ) : (
              <span
                className={styles.nameText}
                onClick={() => setEditingName(true)}
                title="Nhấn để đổi tên"
              >
                {name} ✏️
              </span>
            )}
          </div>
        </div>

        <div className={styles.topRight}>
          <button
            className={styles.undoBtn}
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            title="Hoàn tác (Ctrl+Z)"
          >↩ Hoàn tác</button>
          <button
            className={styles.undoBtn}
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            title="Làm lại (Ctrl+Y)"
          >↪ Làm lại</button>
          <button className={styles.clearBtn} onClick={handleClear} title="Xóa tất cả">
            🗑️ Xóa
          </button>
          <button className={styles.downloadBtn} onClick={handleDownload} title="Tải xuống">
            ⬇️ Tải xuống
          </button>
          <button
            className={`${styles.saveBtn} ${saved ? styles.savedBtn : ''}`}
            onClick={handleSave}
          >
            {saved ? '✅ Đã lưu!' : '💾 Lưu'}
          </button>
        </div>
      </header>

      {/* Main area */}
      <div className={styles.main}>
        {/* Toolbar */}
        <Toolbar
          tool={tool}
          setTool={setTool}
          color={color}
          setColor={setColor}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
          opacity={opacity}
          setOpacity={setOpacity}
          fillShape={fillShape}
          setFillShape={setFillShape}
        />

        {/* Canvas area */}
        <div className={styles.canvasArea}>
          <Canvas
            ref={canvasRef}
            tool={tool}
            color={color}
            brushSize={brushSize}
            opacity={opacity}
            fillShape={fillShape}
            history={history}
            setHistory={setHistory}
            historyIndex={historyIndex}
            setHistoryIndex={setHistoryIndex}
            drawingId={id}
          />
        </div>
      </div>
    </div>
  )
}
