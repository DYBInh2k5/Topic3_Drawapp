import styles from './GalleryCard.module.css'

export default function GalleryCard({ item, onOpen, onDelete }) {
  const date = new Date(item.updatedAt)
  const formatted = date.toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

  return (
    <div className={styles.card}>
      <div className={styles.preview} onClick={onOpen}>
        {item.dataUrl ? (
          <img src={item.dataUrl} alt={item.name} className={styles.img} />
        ) : (
          <div className={styles.placeholder}>🎨</div>
        )}
        <div className={styles.overlay}>
          <button className={styles.openBtn}>✏️ Mở để vẽ</button>
        </div>
      </div>
      <div className={styles.info}>
        <div className={styles.name}>{item.name}</div>
        <div className={styles.date}>{formatted}</div>
        <div className={styles.actions}>
          <button className={styles.editBtn} onClick={onOpen}>
            ✏️ Chỉnh sửa
          </button>
          <button
            className={styles.deleteBtn}
            onClick={(e) => {
              e.stopPropagation()
              if (confirm(`Xóa "${item.name}"?`)) onDelete()
            }}
          >
            🗑️
          </button>
        </div>
      </div>
    </div>
  )
}
