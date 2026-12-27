export async function recognizeUrdu(file, onProgress) {
  const {
    default: Tesseract
  } = await import(/* webpackIgnore: true */'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js');
  const result = await Tesseract.recognize(file, 'urd', {
    logger: m => {
      if (m.status === 'recognizing text') onProgress(Math.round(m.progress * 100) + '%');
    }
  });
  return result.data.text;
}
