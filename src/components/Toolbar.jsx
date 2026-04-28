import styles from './Toolbar.module.css'

const TOOLS = [
  { id: 'pencil',    icon: '✏️',  label: 'Bút chì' },
  { id: 'pen',       icon: '🖊️',  label: 'Bút mực' },
  { id: 'brush',     icon: '🖌️',  label: 'Cọ vẽ' },
  { id: 'eraser',    icon: '🧹',  label: 'Tẩy' },
  { id: 'line',      icon: '╱',   label: 'Đường thẳng' },
  { id: 'rect',      icon: '▭',   label: 'Hình chữ nhật' },
  { id: 'circle',    icon: '○',   label: 'Hình tròn' },
  { id: 'triangle',  icon: '△',   label: 'Tam giác' },
  { id: 'fill',      icon: '🪣',  label: 'Tô màu' },
  { id: 'text',      icon: 'T',   label: 'Văn bản' },
]

const PRESET_COLORS = [
  '#1a1d2e', '#ffffff', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#3b82f6', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f59e0b',
]

export default function Toolbar({
  tool, setTool,
  color, setColor,
  brushSize, setBrushSize,
  opacity, setOpacity,
  fillShape, setFillShape,
}) {
  return (
    <aside className={styles.toolbar}>
      {/* Tools */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Công cụ</div>
        <div className={styles.toolGrid}>
          {TOOLS.map(t => (
            <button
              key={t.id}
              className={`${styles.toolBtn} ${tool === t.id ? styles.active : ''}`}
              onClick={() => setTool(t.id)}
              title={t.label}
            >
              <span className={styles.toolIcon}>{t.icon}</span>
              <span className={styles.toolLabel}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className={styles.divider} />

      {/* Color */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Màu sắc</div>
        <div className={styles.colorRow}>
          <div
            className={styles.colorPreview}
            style={{ background: color }}
          />
          <input
            type="color"
            className={styles.colorPicker}
            value={color}
            onChange={e => setColor(e.target.value)}
            title="Chọn màu"
          />
        </div>
        <div className={styles.colorGrid}>
          {PRESET_COLORS.map(c => (
            <button
              key={c}
              className={`${styles.colorDot} ${color === c ? styles.colorDotActive : ''}`}
              style={{ background: c, border: c === '#ffffff' ? '1.5px solid #e2e6f0' : 'none' }}
              onClick={() => setColor(c)}
              title={c}
            />
          ))}
        </div>
      </div>

      <div className={styles.divider} />

      {/* Brush size */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>
          Kích thước
          <span className={styles.valueTag}>{brushSize}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="60"
          value={brushSize}
          onChange={e => setBrushSize(Number(e.target.value))}
          className={styles.slider}
        />
        <div className={styles.brushPreview}>
          <div
            className={styles.brushDot}
            style={{
              width: Math.min(brushSize, 40),
              height: Math.min(brushSize, 40),
              background: color,
              opacity,
            }}
          />
        </div>
      </div>

      <div className={styles.divider} />

      {/* Opacity */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>
          Độ mờ
          <span className={styles.valueTag}>{Math.round(opacity * 100)}%</span>
        </div>
        <input
          type="range"
          min="0.05"
          max="1"
          step="0.05"
          value={opacity}
          onChange={e => setOpacity(Number(e.target.value))}
          className={styles.slider}
        />
      </div>

      <div className={styles.divider} />

      {/* Fill shape option */}
      {['rect', 'circle', 'triangle'].includes(tool) && (
        <div className={styles.section}>
          <label className={styles.checkRow}>
            <input
              type="checkbox"
              checked={fillShape}
              onChange={e => setFillShape(e.target.checked)}
              className={styles.checkbox}
            />
            <span>Tô màu hình</span>
          </label>
        </div>
      )}

      {/* Quick size presets */}
      <div className={styles.section}>
        <div className={styles.sectionLabel}>Nhanh</div>
        <div className={styles.presetRow}>
          {[2, 6, 12, 24].map(s => (
            <button
              key={s}
              className={`${styles.presetBtn} ${brushSize === s ? styles.presetActive : ''}`}
              onClick={() => setBrushSize(s)}
            >
              <div style={{
                width: Math.min(s * 1.5, 20),
                height: Math.min(s * 1.5, 20),
                borderRadius: '50%',
                background: 'currentColor',
              }} />
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
