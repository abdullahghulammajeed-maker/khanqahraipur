import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { active, allowedRequest, lifetime, login, logout } from '../../../lib/local-auth.mjs'
import { previewArchive } from '../../../lib/server'
import { saveLocal, savePdf } from '../../../lib/local-archive.mjs'

const cookie = 'raipur_local'
const denied = () => NextResponse.json({}, { status: 403 })

export async function POST(request) {
  if (!allowedRequest(request)) return denied()
  const token = request.cookies.get(cookie)?.value
  try {
    if (request.headers.get('content-type') === 'application/pdf') {
      if (!active(token)) return denied()
      if (+request.headers.get('content-length') > 104857600) return denied()
      return NextResponse.json({ file: savePdf(Buffer.from(await request.arrayBuffer())) })
    }
    if (request.headers.get('content-type') !== 'application/json') return denied()
    const { action, data } = await request.json()
    if (action === 'contact') {
      saveLocal(action, data)
      return NextResponse.json({ ok: true })
    }
    if (action === 'login') {
      const session = await login(data)
      if (!session) return denied()
      logout(token)
      const response = NextResponse.json(await previewArchive(true))
      response.cookies.set(cookie, session, { httpOnly: true, sameSite: 'strict', path: '/api/local-studio', maxAge: lifetime })
      return response
    }
    if (action === 'logout') {
      logout(token)
      const response = NextResponse.json({})
      response.cookies.set(cookie, '', { path: '/api/local-studio', maxAge: 0 })
      return response
    }
    if (action === 'session') return NextResponse.json({signedIn:active(token)})
    if (!active(token)) return denied()
    if (action !== 'read') {
      saveLocal(action, data)
      revalidatePath('/', 'layout')
      revalidatePath('/search-index')
    }
    return NextResponse.json(await previewArchive(true))
  } catch {
    return NextResponse.json({}, { status: 400 })
  }
}
