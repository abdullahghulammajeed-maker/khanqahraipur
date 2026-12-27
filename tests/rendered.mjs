import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {languages,sections,merge} from '../lib/archive.mjs'
const read=path=>readFileSync('.next/server/app/'+path,'utf8')
let count=0
for(const lang of languages){
 const t=JSON.parse(readFileSync('lib/locales/'+lang+'.json','utf8'))
 const home=read(lang+'.html')
 assert.ok(home.includes(t.aboutTitle)&&home.includes(t.aboutDesc))
 assert.ok(home.includes(t.signIn))
 assert.ok(home.includes(t.play) && home.includes(t.theme))
 assert.ok(home.includes(t.dailyTag) && home.includes(t.browseCards) && home.includes(t.highlight))
 assert.ok(home.includes(t.books) && home.includes(t.share))
 assert.equal(home.match(/<header /g)?.length,1)
 assert.ok(home.includes('class="feature-copy"'))
 assert.ok(!home.includes('<iframe'))
 const contact=read(lang+'/contact.html')
 assert.ok(contact.includes(t.subject) && contact.includes(t.send))
 assert.equal(home.split('class="shortcut-grid"')[1].split('</div>')[0].match(/<a /g)?.length,sections.length)
 const studio=read(lang+'/studio.html')
 assert.ok(studio.includes(t.locked)&&studio.includes(t.dashboard)&&studio.includes(t.reports))
 const pages=['',...sections,'saved','studio','contact',...merge().map(i=>i.type+'/'+i.id)]
 for(const page of pages){
  const url=lang+(page?'/'+page:'')
  const html=read(url+'.html')
  assert.ok(html.includes('<html lang="'+lang+'" dir="'+(lang==='en'?'ltr':'rtl')+'">'),url)
  assert.equal(html.match(/<h1[ >]/g)?.length,1,url)
  assert.match(html,/<title>.+<\/title>/)
  assert.ok(!html.includes('kr_admin_session_v8'))
  assert.ok(html.includes('footer-columns') && html.includes(t.quick))
  if(page.includes('/')) {
   assert.ok(html.includes('reading-controls') && html.includes(t.focus))
   assert.ok(html.includes(t.tone) && html.includes('reading-progress'))
  }
  if(page==='studio')assert.match(html,/noindex/)
  for(const [,href] of html.matchAll(/<a [^>]*href="\/([^"]+)"/g))assert.ok(read(href+'.html').length)
  count++
 }
}
assert.equal(JSON.parse(read('search-index.body')).length,7)
console.log('Verified '+count+' local preview pages, internal links and search index.')
