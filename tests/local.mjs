import test from 'node:test'
import assert from 'node:assert/strict'
import { scryptSync, randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('local-only sessions, edits, removals, settings and PDFs', async () => {
  const initial = process.cwd()
  const temp = mkdtempSync(join(tmpdir(), 'raipur-test-'))
  const code = randomUUID()
  process.env.LOCAL_STUDIO = '1'
  process.env.LOCAL_STUDIO_HASH = 'test:' + scryptSync(code, 'test', 64).toString('hex')
  process.env.NEXT_PUBLIC_ARCHIVE_LIVE = 'false'
  try {
    process.chdir(temp)
    const { localArchive, saveLocal, readPdf, savePdf } = await import('../lib/local-archive.mjs')
    const { login, logout, active, allowedRequest } = await import('../lib/local-auth.mjs')
    const request = origin => ({ headers: new Headers({ origin, host: '127.0.0.1:3000' }) })
    assert.equal(allowedRequest(request('http://127.0.0.1:3000')), true)
    assert.equal(allowedRequest(request('https://example.org')), false)
    assert.equal(await login('wrong'), null)
    const token = await login(code)
    assert.ok(active(token))
    const original = localArchive().items.length
    const message = {name:'Visitor',contact:'reader@example.org',subject:'Correction',body:'Review'}
    saveLocal('contact', message)
    assert.equal(localArchive().messages, undefined)
    const [received] = localArchive(true).messages
    assert.equal(received.subject,message.subject)
    saveLocal('removeMessage',received.id)
    assert.equal(localArchive(true).messages.length,0)
    assert.throws(()=>saveLocal('contact',{...message,body:''}))
    const item = { id:'test', type:'research', en:{ title:'Title' } }
    saveLocal('entry', {...item,status:'draft'})
    assert.equal(localArchive().items.length,original)
    assert.equal(localArchive(true).items.length,original+1)
    saveLocal('entry', item)
    assert.equal(localArchive().items.length, original + 1)
    saveLocal('entry', {...item, en:{title:'Edited'}})
    assert.equal(localArchive().items[0].en.title, 'Edited')
    saveLocal('entry', {id:item.id, deleted:true})
    assert.equal(localArchive().items.length, original)
    saveLocal('profile', {settings:{brandEn:'Test'},contact:{}})
    assert.equal(localArchive().settings.brandEn,'Test')
    const bytes = Buffer.from('%PDF-1.7')
    const name = savePdf(bytes).split('/').pop()
    assert.deepEqual(readPdf(name),bytes)
    assert.equal(readPdf('../archive.json'), null)
    logout(token)
    assert.equal(active(token),false)
    process.env.NEXT_PUBLIC_ARCHIVE_LIVE = 'true'
    assert.equal(await login(code),null)
    assert.throws(() => saveLocal('entry',item))
    assert.equal(readPdf(name), null)
  } finally {
    process.chdir(initial)
    rmSync(temp, {recursive:true, force:true})
  }
})
