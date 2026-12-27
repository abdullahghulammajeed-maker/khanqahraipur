import { words, dir } from '../../lib/text';

export async function drawCard({
  background, canvas,
  size,
  text,
  source,
  language,
  t,
  say,
  enable,
  cancelled
}) {
  const font = language === 'ur' ? '"Noto Nastaliq Urdu"' : language === 'ar' ? 'Amiri' : 'Georgia';
  await document.fonts.load(size + 'px ' + font, text || 'ا').catch(() => {});
  if (cancelled()) return;
  const c = canvas.current.getContext('2d');
  c.fillStyle = '#faf6e9';
  c.fillRect(0, 0, 1080, 1350);
  if (background) {
    const img = new Image()
    img.src = background
    await img.decode()
    if (cancelled()) return
    const ratio = Math.max(1080/img.width,1350/img.height)
    c.globalAlpha = .16
    c.drawImage(img,(1080-img.width*ratio)/2,(1350-img.height*ratio)/2,img.width*ratio,img.height*ratio)
    c.globalAlpha = 1
  }
  c.strokeStyle = '#a98850';
  c.lineWidth = 3;
  c.strokeRect(44, 44, 992, 1262);
  c.strokeRect(54, 54, 972, 1242);
  c.fillStyle = '#174b40';
  c.direction = dir(language);
  c.textAlign = 'center';
  c.font = '44px ' + font + ', serif';
  c.fillText(words(language).brand, 540, 190);
  c.font = size + 'px ' + font + ', serif';
  const lines = [];
  for (const p of text.split('\n')) {
    let line = '';
    for (const word of p.split(/\s+/)) {
      const next = (line + ' ' + word).trim();
      if (c.measureText(next).width > 850) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  const spacing = size * (language === 'ur' ? 2.4 : 1.65);
  if (lines.length * spacing > 820 || lines.some(l => c.measureText(l).width > 850)) {
    say(t.long);
    return;
  }
  lines.forEach((line, i) => c.fillText(line, 540, 680 + (i - (lines.length - 1) / 2) * spacing));
  c.font = '36px ' + font + ', serif';
  c.fillStyle = '#835d2a';
  c.fillText(source, 540, 1170, 840);
  enable(Boolean(text.trim()));
}
