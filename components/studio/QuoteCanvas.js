import { words, dir } from '../../lib/text';

export const CARD_THEMES = {
  manuscript: { bg1: '#1D192B', bg2: '#2C2340', accent: '#D4AF37', text: '#FAF6EE', sub: '#C8C0B4', pattern: 'rgba(212,175,55,0.06)' },
  emerald:    { bg1: '#0F2F24', bg2: '#1B4B3A', accent: '#D8B96B', text: '#F7F5EE', sub: '#BDD1C6', pattern: 'rgba(216,185,107,0.07)' },
  midnight:   { bg1: '#0B1221', bg2: '#162441', accent: '#E0C068', text: '#F5F7FA', sub: '#A7B4CA', pattern: 'rgba(224,192,104,0.06)' },
  ivory:      { bg1: '#FAF6ED', bg2: '#EFE6D2', accent: '#1B4332', text: '#221E2E', sub: '#665E52', pattern: 'rgba(27,67,50,0.05)' },
  burgundy:   { bg1: '#2A0F15', bg2: '#471A23', accent: '#DFB962', text: '#FAF5EE', sub: '#DEC2C2', pattern: 'rgba(223,185,98,0.06)' },
  desert:     { bg1: '#F4EDE2', bg2: '#E7DAC6', accent: '#8C5E2A', text: '#2B2219', sub: '#74624E', pattern: 'rgba(140,94,42,0.06)' },
};

export async function drawCard({
  background = '',
  canvas,
  size = 46,
  text = '',
  source = '',
  title = '',
  template = 'manuscript',
  sizeMode = 'square',
  opacity = 0.22,
  showLogo = true,
  logoSrc = '/seal.jpg',
  language = 'ar',
  t,
  say,
  enable,
  cancelled,
}) {
  if (!canvas?.current) return;

  const font = language === 'ur' ? '"Noto Nastaliq Urdu"' : language === 'ar' ? 'Amiri' : 'Georgia';
  await Promise.all([
    document.fonts.load(`${size}px ${font}`, text || 'ا').catch(() => {}),
    document.fonts.load(`bold 52px ${font}`, title || 'ا').catch(() => {}),
    document.fonts.load('bold 28px Tajawal', source || 'ا').catch(() => {}),
  ]);
  if (cancelled()) return;

  const W = 1080;
  const H = sizeMode === 'story' ? 1920 : 1080;
  const el = canvas.current;
  el.width = W;
  el.height = H;
  const c = el.getContext('2d');

  const th = CARD_THEMES[template] || CARD_THEMES.manuscript;

  // Gradient background
  const grad = c.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  c.fillStyle = grad;
  c.fillRect(0, 0, W, H);

  // Geometric crosshatch lattice pattern
  c.save();
  c.strokeStyle = th.pattern;
  c.lineWidth = 1.5;
  for (let x = -H; x < W + H; x += 90) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + H, H);
    c.stroke();
    c.beginPath();
    c.moveTo(x, H);
    c.lineTo(x + H, 0);
    c.stroke();
  }
  c.restore();

  // Optional background image with adjustable opacity
  if (background && opacity > 0) {
    const img = new Image();
    img.src = background;
    await img.decode().catch(() => {});
    if (cancelled()) return;
    if (img.naturalWidth > 0) {
      const ratio = Math.max(W / img.width, H / img.height);
      c.save();
      c.globalAlpha = opacity;
      c.drawImage(img, (W - img.width * ratio) / 2, (H - img.height * ratio) / 2, img.width * ratio, img.height * ratio);
      c.restore();
    }
  }

  // Double ornamental border
  c.save();
  c.strokeStyle = th.accent;
  c.lineWidth = 3;
  c.strokeRect(54, 54, W - 108, H - 108);
  c.lineWidth = 1;
  c.globalAlpha = 0.65;
  c.strokeRect(68, 68, W - 136, H - 136);
  c.restore();

  c.direction = dir(language);
  c.textAlign = 'center';

  let topY = sizeMode === 'story' ? 230 : 155;

  // Optional circular site seal/logo
  if (showLogo && logoSrc) {
    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.src = logoSrc;
    await logo.decode().catch(() => {});
    if (cancelled()) return;
    if (logo.naturalWidth > 0) {
      c.save();
      c.beginPath();
      c.arc(W / 2, topY, 54, 0, Math.PI * 2);
      c.strokeStyle = th.accent;
      c.lineWidth = 3;
      c.stroke();
      c.clip();
      c.drawImage(logo, W / 2 - 52, topY - 52, 104, 104);
      c.restore();
      topY += 105;
    }
  }

  // Title and gold divider
  const heading = title?.trim() || words(language).brand;
  c.fillStyle = th.accent;
  c.font = `bold 52px ${font}, serif`;
  c.fillText(heading, W / 2, topY);
  c.fillRect(W / 2 - 140, topY + 26, 280, 2.5);

  // Body text wrapping
  c.fillStyle = th.text;
  c.font = `bold ${size}px ${font}, serif`;
  const lines = [];
  for (const p of text.split('\n')) {
    let line = '';
    for (const word of p.split(/\s+/)) {
      const next = (line + ' ' + word).trim();
      if (c.measureText(next).width > W - 260 && line) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line.trim()) lines.push(line);
  }

  const spacing = Math.round(size * (language === 'ur' ? 2.2 : 1.75));
  const maxBodyHeight = sizeMode === 'story' ? 1120 : 520;
  if (lines.length * spacing > maxBodyHeight || lines.some(l => c.measureText(l).width > W - 200)) {
    say(t.long);
    return;
  }

  let y = H / 2 - ((lines.length - 1) * spacing) / 2 + 30;
  lines.forEach(l => {
    c.fillText(l, W / 2, y);
    y += spacing;
  });

  // Footer attribution pill
  if (source?.trim()) {
    const footY = H - (sizeMode === 'story' ? 190 : 130);
    c.save();
    c.fillStyle = th.accent;
    c.globalAlpha = 0.14;
    c.beginPath();
    c.roundRect(W / 2 - 260, footY - 38, 520, 58, 29);
    c.fill();
    c.restore();

    c.fillStyle = th.sub;
    c.font = 'bold 28px Tajawal, sans-serif';
    c.fillText(source, W / 2, footY);
  }

  enable(Boolean(text.trim()));
}
