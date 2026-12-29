import {applyChanges} from './archive.mjs'

// Compatibility with the old browser session. Never used to authorize Firebase.
const sessionKey = 'kr_admin_session_v8'
const archiveKey = 'kr_studio_edits_v1'

export function browserSession() {
  try { return localStorage.getItem(sessionKey) === '1' } catch { return false }
}

export function setBrowserSession(active) {
  if (active) localStorage.setItem(sessionKey, '1')
  else localStorage.removeItem(sessionKey)
  window.dispatchEvent(new Event('browser-studio'))
}

export async function browserCode(value) {
  const bytes = new TextEncoder().encode(value.trim().toLowerCase())
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('')
  return hex === 'b154dee7c810dd69e650a473aaa6bb4ae42e4e9538fad2843d94a36dfdae1c6a'
}

function changes() {
  return JSON.parse(localStorage.getItem(archiveKey) || '{"entries":[]}')
}

export function browserWorkspace(base) {
  const loadArchive = () => {
    const {entries, profile} = changes()
    return {...base, ...profile, items:applyChanges(base.items, entries)}
  }
  return {
    browserOnly: true,
    loadArchive,
    saveEntry(item) {
      const state = changes()
      state.entries = state.entries.filter(row => row.id !== item.id)
      state.entries.push({...item, updated:Date.now()})
      localStorage.setItem(archiveKey, JSON.stringify(state))
    },
    saveProfile(profile) {
      localStorage.setItem(archiveKey, JSON.stringify({...changes(), profile}))
    }
  }
}
