export async function imageData(file) {
  if (!file || file.size > 12 * 1024 * 1024 || !/^image\/(png|jpeg|webp)$/.test(file.type)) throw Error('Invalid image')
  const image = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1400/Math.max(image.width,image.height))
    const canvas = document.createElement('canvas')
    canvas.width = image.width*scale
    canvas.height = image.height*scale
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height)
    for (const quality of [.92,.78,.56,.4]) {
      const value = canvas.toDataURL('image/webp', quality)
      if (value.length < 800000) return value
    }
    throw Error('Image too large')
  } finally { image.close() }
}
