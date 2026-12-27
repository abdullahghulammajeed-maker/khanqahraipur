const pageKey = 'kr_pdf_last_page_v1'

export function lastPage(id, max) {
  try {
    const page = parseInt(JSON.parse(localStorage.getItem(pageKey) || '{}')[id], 10)
    if (page > 0 && page <= max) return page
  } catch {}
  return 1
}

export function savePage(id, page) {
  try {
    const pages = JSON.parse(localStorage.getItem(pageKey) || '{}')
    pages[id] = page
    localStorage.setItem(pageKey, JSON.stringify(pages))
  } catch {}
}

// Reuse the standalone reader's IndexedDB store on the same origin.
export function cachedPdf(id, blob) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('kr_pdf_cache_v1', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('pdfs')
    request.onerror = reject
    request.onblocked = () => resolve(null)
    request.onsuccess = () => {
      const db = request.result
      const tx = db.transaction('pdfs', blob ? 'readwrite' : 'readonly')
      const store = tx.objectStore('pdfs')
      const op = blob ? store.put(blob, id) : store.get(id)
      op.onsuccess = () => resolve(op.result)
      op.onerror = reject
      db.close()
    }
  }).catch(() => null)
}

export async function pdfEngine() {
  const lib = await import(/* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs')
  lib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs'
  return lib
}

export async function firstPage(file) {
  const pdf = await pdfEngine()
  const task = pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
  try {
    const doc = await task.promise
    const page = await doc.getPage(1)
    const size = page.getViewport({scale:1})
    const viewport = page.getViewport({scale:480/Math.max(size.width,size.height)})
    const canvas = document.createElement('canvas')
    canvas.width = viewport.width
    canvas.height = viewport.height
    await page.render({viewport,canvasContext:canvas.getContext('2d')}).promise
    return canvas.toDataURL('image/webp',.8)
  } finally { await task.destroy() }
}
