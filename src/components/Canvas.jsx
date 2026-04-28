import { forwardRef, useRef, useEffect, useState, useCallback } from 'react'
import { getDrawing } from '../utils/storage'
import styles from './Canvas.module.css'

const Canvas = forwardRef(function Canvas(
  {
    tool, color, brushSize, opacity, fillShape,
    history, setHistory, historyIndex, setHistoryIndex,
    drawingId,
  },
  ref
) {
  const containerRef = useRef(null)
  const isDrawing = useRef(false)
  const lastPos = useRef(null)
  const startPos = useRef(null)
  const snapshotRef = useRef(null)
  const textInputRef = useRef(null)
  const [textPos, setTextPos] = useState(null)
  const [textValue, setTextValue] = useState('')

  // Canvas size
  const WIDTH = 1200
  const HEIGHT = 800

  // Get canvas context with current settings
  const getCtx = useCallback(() => {
    const canvas = ref.current
    if (!canvas) return null
    const ctx = canvas.getContext('2d')
    ctx.globalAlpha = opacity
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = brushSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    return ctx
  }, [ref, color, brushSize, opacity])

  // Save snapshot to history
  const saveSnapshot = useCallback(() => {
    const canvas = ref.current
    if (!canvas) return
    const imageData = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      newHistory.push(imageData)
      return newHistory
    })
    setHistoryIndex(prev => prev + 1)
  }, [ref, historyIndex, setHistory, setHistoryIndex])

  // Restore from history when historyIndex changes
  useEffect(() => {
    const canvas = ref.current
    if (!canvas || history.length === 0) return
    const ctx = canvas.getContext('2d')
    if (historyIndex >= 0 && historyIndex < history.length) {
      ctx.putImageData(history[historyIndex], 0, 0)
    }
  }, [historyIndex]) // eslint-disable-line

  // Load existing drawing
  useEffect(() => {
    if (!drawingId) return
    const drawing = getDrawing(drawingId)
    if (!drawing?.dataUrl) return
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      ctx.drawImage(img, 0, 0)
      saveSnapshot()
    }
    img.src = drawing.dataUrl
  }, [drawingId]) // eslint-disable-line

  const getPos = (e, canvas) => {
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    if (e.touches) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      }
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }

  // Pencil / pen / brush drawing
  const drawFreehand = (ctx, x, y) => {
    if (tool === 'pencil') {
      ctx.globalAlpha = opacity * 0.85
      ctx.lineWidth = brushSize
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    } else if (tool === 'pen') {
      ctx.globalAlpha = opacity
      ctx.lineWidth = brushSize * 0.7
      ctx.lineCap = 'butt'
      ctx.lineJoin = 'miter'
    } else if (tool === 'brush') {
      ctx.globalAlpha = opacity * 0.6
      ctx.lineWidth = brushSize * 2.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
    } else if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.globalAlpha = 1
      ctx.lineWidth = brushSize * 2
      ctx.lineCap = 'round'
    }
    ctx.beginPath()
    ctx.moveTo(lastPos.current.x, lastPos.current.y)
    ctx.lineTo(x, y)
    ctx.stroke()
    ctx.globalCompositeOperation = 'source-over'
  }

  // Draw shapes preview
  const drawShape = (ctx, x, y) => {
    const canvas = ref.current
    ctx.putImageData(snapshotRef.current, 0, 0)
    ctx.globalAlpha = opacity
    ctx.strokeStyle = color
    ctx.fillStyle = color
    ctx.lineWidth = brushSize
    ctx.lineCap = 'round'

    const sx = startPos.current.x
    const sy = startPos.current.y

    if (tool === 'line') {
      ctx.beginPath()
      ctx.moveTo(sx, sy)
      ctx.lineTo(x, y)
      ctx.stroke()
    } else if (tool === 'rect') {
      const w = x - sx
      const h = y - sy
      if (fillShape) {
        ctx.fillRect(sx, sy, w, h)
      } else {
        ctx.strokeRect(sx, sy, w, h)
      }
    } else if (tool === 'circle') {
      const rx = Math.abs(x - sx) / 2
      const ry = Math.abs(y - sy) / 2
      const cx = sx + (x - sx) / 2
      const cy = sy + (y - sy) / 2
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      fillShape ? ctx.fill() : ctx.stroke()
    } else if (tool === 'triangle') {
      ctx.beginPath()
      ctx.moveTo(sx + (x - sx) / 2, sy)
      ctx.lineTo(x, y)
      ctx.lineTo(sx, y)
      ctx.closePath()
      fillShape ? ctx.fill() : ctx.stroke()
    }
  }

  // Flood fill
  const floodFill = (canvas, startX, startY, fillColor) => {
    const ctx = canvas.getContext('2d')
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const idx = (y, x) => (y * canvas.width + x) * 4

    const hex2rgb = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      return [r, g, b]
    }

    const [fr, fg, fb] = hex2rgb(fillColor)
    const si = idx(Math.floor(startY), Math.floor(startX))
    const tr = data[si], tg = data[si + 1], tb = data[si + 2], ta = data[si + 3]

    if (tr === fr && tg === fg && tb === fb) return

    const match = (i) =>
      Math.abs(data[i] - tr) < 30 &&
      Math.abs(data[i + 1] - tg) < 30 &&
      Math.abs(data[i + 2] - tb) < 30 &&
      Math.abs(data[i + 3] - ta) < 30

    const stack = [[Math.floor(startX), Math.floor(startY)]]
    const visited = new Set()

    while (stack.length) {
      const [x, y] = stack.pop()
      if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) continue
      const key = y * canvas.width + x
      if (visited.has(key)) continue
      visited.add(key)
      const i = idx(y, x)
      if (!match(i)) continue
      data[i] = fr
      data[i + 1] = fg
      data[i + 2] = fb
      data[i + 3] = Math.round(opacity * 255)
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
    ctx.putImageData(imageData, 0, 0)
  }

  const handlePointerDown = (e) => {
    e.preventDefault()
    const canvas = ref.current
    if (!canvas) return
    const pos = getPos(e, canvas)

    if (tool === 'text') {
      setTextPos(pos)
      setTextValue('')
      setTimeout(() => textInputRef.current?.focus(), 50)
      return
    }

    if (tool === 'fill') {
      floodFill(canvas, pos.x, pos.y, color)
      saveSnapshot()
      return
    }

    isDrawing.current = true
    lastPos.current = pos
    startPos.current = pos

    if (['line', 'rect', 'circle', 'triangle'].includes(tool)) {
      const ctx = canvas.getContext('2d')
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    }
  }

  const handlePointerMove = (e) => {
    if (!isDrawing.current) return
    e.preventDefault()
    const canvas = ref.current
    if (!canvas) return
    const ctx = getCtx()
    const pos = getPos(e, canvas)

    if (['pencil', 'pen', 'brush', 'eraser'].includes(tool)) {
      drawFreehand(ctx, pos.x, pos.y)
      lastPos.current = pos
    } else if (['line', 'rect', 'circle', 'triangle'].includes(tool)) {
      drawShape(ctx, pos.x, pos.y)
    }
  }

  const handlePointerUp = (e) => {
    if (!isDrawing.current) return
    isDrawing.current = false
    saveSnapshot()
  }

  const handleTextSubmit = () => {
    if (!textValue.trim() || !textPos) {
      setTextPos(null)
      return
    }
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    ctx.globalAlpha = opacity
    ctx.fillStyle = color
    ctx.font = `${brushSize * 4 + 12}px Inter, sans-serif`
    ctx.fillText(textValue, textPos.x, textPos.y)
    setTextPos(null)
    setTextValue('')
    saveSnapshot()
  }

  // Cursor style
  const getCursor = () => {
    if (tool === 'eraser') return 'cell'
    if (tool === 'fill') return 'crosshair'
    if (tool === 'text') return 'text'
    return 'crosshair'
  }

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <canvas
        ref={ref}
        width={WIDTH}
        height={HEIGHT}
        className={styles.canvas}
        style={{ cursor: getCursor() }}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      />

      {/* Text input overlay */}
      {textPos && (
        <div
          className={styles.textOverlay}
          style={{
            left: textPos.x * (ref.current?.getBoundingClientRect().width / WIDTH) + containerRef.current?.getBoundingClientRect().left - containerRef.current?.getBoundingClientRect().left,
            top: textPos.y * (ref.current?.getBoundingClientRect().height / HEIGHT),
          }}
        >
          <input
            ref={textInputRef}
            className={styles.textInput}
            value={textValue}
            onChange={e => setTextValue(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleTextSubmit()
              if (e.key === 'Escape') setTextPos(null)
            }}
            onBlur={handleTextSubmit}
            placeholder="Nhập văn bản..."
            style={{
              fontSize: `${brushSize * 4 + 12}px`,
              color,
            }}
          />
        </div>
      )}
    </div>
  )
})

export default Canvas
