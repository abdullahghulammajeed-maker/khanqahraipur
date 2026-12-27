import { mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { merge, applyChanges, sections, validId } from './archive.mjs'

const folder = join(process.cwd(), '.local-archive')
const file = join(folder, 'archive.json')

export function localEnabled() {
  if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_ARCHIVE_LIVE === 'true') {
    return Boolean(process.env.LOCAL_STUDIO_HASH)
  }
  return process.env.NEXT_PUBLIC_ARCHIVE_LIVE !== 'true' &&
    process.env.LOCAL_STUDIO === '1' && Boolean(process.env.LOCAL_STUDIO_HASH)
}

function readChanges() {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
    return { entries: [], settings: {}, contact: {} }
  }
}

export function localArchive(studio = false, base) {
  const { entries, settings, contact, messages = [] } = readChanges()
  const items = base ? applyChanges(base.items, entries) : merge({}, entries)
  const profile = {
    settings: {...base?.settings, ...settings},
    contact: {...base?.contact, ...contact},
    logo: base?.logo || ''
  }
  if (studio) return {items, ...profile, messages}
  return { items: items.filter(i => i.status !== 'draft'), ...profile }
}

export function saveLocal(action, data) {
  if (!localEnabled()) throw Error('Local editing is disabled')
  const state = readChanges()
  if (action === 'contact') {
    const fields = {name:100,contact:200,subject:200,body:4000}
    const row = {id:randomUUID(),createdAt:new Date().toISOString()}
    for (const [name, limit] of Object.entries(fields)) {
      if (typeof data[name] !== 'string' || !data[name].trim() || data[name].length > limit) throw Error('Invalid message')
      row[name] = data[name]
    }
    state.messages = [row, ...(state.messages || [])]
  } else if (action === 'removeMessage') {
    state.messages = (state.messages || []).filter(row=>row.id!==data)
  } else if (action === 'profile') {
    state.settings = data.settings
    state.contact = data.contact
  } else if (action === 'entry' && validId(data.id) && (data.deleted || sections.includes(data.type))) {
    state.entries = state.entries.filter(item => item.id !== data.id)
    state.entries.push({ ...data, updated: Date.now() })
  } else {
    throw Error('Unknown change')
  }
  mkdirSync(folder, { recursive: true })
  const temp = file + '.tmp'
  writeFileSync(temp, JSON.stringify(state, null, 2))
  renameSync(temp, file)
}

export function savePdf(bytes) {
  if (!localEnabled() || bytes.length > 100 * 1024 * 1024 || bytes.subarray(0, 5).toString() !== '%PDF-') {
    throw Error('Invalid PDF')
  }
  const name = randomUUID() + '.pdf'
  mkdirSync(folder, { recursive: true })
  writeFileSync(join(folder, name), bytes)
  return '/local-books/' + name
}

export function readPdf(name) {
  if (!localEnabled() || !/^[a-f0-9-]{36}\.pdf$/.test(name)) return null
  try { return readFileSync(join(folder, name)) } catch { return null }
}
