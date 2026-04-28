import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import GalleryCard from '../components/GalleryCard'
import { getGallery, deleteDrawing } from '../utils/storage'
import styles from './HomePage.module.css'

export default function HomePage() {
  const navigate = useNavigate()
  const [gallery, setGallery] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    setGallery(getGallery())
  }, [])

  const handleDelete = (id) => {
    deleteDrawing(id)
    setGallery(getGallery())
  }

  const filtered = gallery.filter(item =>
    item.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✏️</span>
            <span className={styles.logoText}>DrawApp</span>
          </div>
          <button
            className={styles.startBtn}
            onClick={() => navigate('/draw')}
          >
            <span>＋</span> Bắt đầu vẽ
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.heroTitle}>
            Sáng tạo không giới hạn
          </h1>
          <p className={styles.heroSub}>
            Vẽ tự do, lưu lại kỷ niệm và chia sẻ tác phẩm của bạn
          </p>
          <button
            className={styles.heroBtn}
            onClick={() => navigate('/draw')}
          >
            🎨 Bắt đầu vẽ ngay
          </button>
        </div>
        <div className={styles.heroArt}>
          <div className={styles.artCircle1} />
          <div className={styles.artCircle2} />
          <div className={styles.artCircle3} />
          <span className={styles.artEmoji}>🖌️</span>
        </div>
      </section>

      {/* Gallery */}
      <section className={styles.gallerySection}>
        <div className={styles.galleryHeader}>
          <h2 className={styles.galleryTitle}>
            🖼️ Thư viện của bạn
            <span className={styles.galleryCount}>{gallery.length}</span>
          </h2>
          <input
            className={styles.searchInput}
            placeholder="🔍 Tìm kiếm..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {filtered.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🎨</div>
            <p className={styles.emptyText}>
              {gallery.length === 0
                ? 'Chưa có bản vẽ nào. Hãy tạo bản vẽ đầu tiên!'
                : 'Không tìm thấy kết quả phù hợp'}
            </p>
            {gallery.length === 0 && (
              <button
                className={styles.emptyBtn}
                onClick={() => navigate('/draw')}
              >
                Tạo bản vẽ đầu tiên
              </button>
            )}
          </div>
        ) : (
          <div className={styles.grid}>
            {filtered.map(item => (
              <GalleryCard
                key={item.id}
                item={item}
                onOpen={() => navigate(`/draw/${item.id}`)}
                onDelete={() => handleDelete(item.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
