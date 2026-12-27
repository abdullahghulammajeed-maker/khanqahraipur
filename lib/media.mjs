export const defaultAudio = 'https://youtu.be/ysQoihAK-TE'

export function contactLinks(contact) {
  const links = []
  const phone = contact.whatsapp?.replace(/\D/g, '')
  if (contact.email) links.push([contact.email,'mailto:' + contact.email])
  if (phone) links.push(['WhatsApp','https://wa.me/' + phone])
  const telegram = contact.telegram?.replace(/^(https:\/\/t\.me\/|@)/,'')
  if (/^\w{3,40}$/.test(telegram || '')) links.push(['Telegram','https://t.me/' + telegram])
  if (contact.social?.startsWith('https://')) {
    try {
      const url = new URL(contact.social)
      links.push([url.host, url.href])
    } catch {}
  }
  return links
}

export function audioSource(value) {
  try {
    const url = new URL(value || defaultAudio)
    if (url.protocol !== 'https:') return null
    const host = url.hostname.replace(/^(www|m)\./,'')
    if (['youtube.com','youtube-nocookie.com','youtu.be'].includes(host)) {
      const id = host === 'youtu.be' ? url.pathname.slice(1) :
        url.searchParams.get('v') || url.pathname.split('/')[2]
      return /^[\w-]{11}$/.test(id) ? {id} : null
    }
    return {url:url.href}
  } catch { return null }
}
