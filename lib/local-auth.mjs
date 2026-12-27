import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { localEnabled } from './local-archive.mjs'

const derive = promisify(scrypt)
const sessions = new Map()
const attempts = []
export const lifetime = 60 * 60

export function allowedRequest(request) {
  const host = request.headers.get('host')
  return localEnabled() && /^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host) &&
    request.headers.get('origin') === 'http://' + host
}

export async function login(code) {
  if (!localEnabled() || typeof code !== 'string' || code.length > 128) return null
  const now = Date.now()
  while (attempts.length && attempts[0] < now - 60000) attempts.shift()
  if (attempts.length >= 6) return null
  attempts.push(now)
  const [salt, expected] = process.env.LOCAL_STUDIO_HASH.split(':')
  const actual = await derive(code.trim().toLowerCase(), salt, 64)
  if (!timingSafeEqual(actual, Buffer.from(expected, 'hex'))) return null
  attempts.length = 0
  for (const [id, expiry] of sessions) if (expiry <= now) sessions.delete(id)
  const token = randomBytes(32).toString('hex')
  sessions.set(token, now + lifetime * 1000)
  return token
}

export const active = token => localEnabled() && sessions.get(token) > Date.now()
export const logout = token => sessions.delete(token)
