const STORAGE_KEY = 'drawapp_gallery'

export function getGallery() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function getDrawing(id) {
  const gallery = getGallery()
  return gallery.find(item => item.id === id) || null
}

export function saveDrawing(drawing) {
  const gallery = getGallery()
  const idx = gallery.findIndex(item => item.id === drawing.id)
  if (idx >= 0) {
    gallery[idx] = drawing
  } else {
    gallery.unshift(drawing)
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(gallery))
}

export function deleteDrawing(id) {
  const gallery = getGallery()
  const updated = gallery.filter(item => item.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
}
