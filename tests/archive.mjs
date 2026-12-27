import test from 'node:test'
import { audioSource, contactLinks } from '../lib/media.mjs'
test('audio and contact settings only generate supported links',()=>{
 assert.equal(audioSource('').id,'ysQoihAK-TE')
 assert.equal(audioSource('https://www.youtube.com/watch?v=ysQoihAK-TE').id,'ysQoihAK-TE')
 assert.equal(audioSource('https://example.org/audio.mp3').url,'https://example.org/audio.mp3')
 assert.equal(audioSource('javascript:alert(1)'),null)
 assert.deepEqual(contactLinks({social:'javascript:bad',telegram:'@archive'}),[['Telegram','https://t.me/archive']])
})
import {summarize, reportCsv} from '../lib/reports.mjs'
import {readFileSync} from 'node:fs'

test('reports count entries once and exclude fallback translations', () => {
 const report = summarize(merge(liveBase(), [
  {id:'one',type:'books',ar:{title:'كتاب'},en:{title:'Book'}},
  {id:'two',type:'trees',title:'شجرہ'},
  {id:'three',type:'books',deleted:true}
 ]))
 assert.equal(report.total,2)
 assert.deepEqual([report.ar,report.ur,report.en],[1,1,1])
 assert.equal(report.rows.find(row=>row.type==='books').total,1)
 const csv = reportCsv(report, {section:'Section',total:'Total',books:'Books'}, {ar:'Arabic',ur:'Urdu',en:'English'})
 assert.ok(csv.includes('"Books","1","1","0","1"'))
 assert.equal(summarize([]).total,0)
})

test('translations have matching keys and methodology content', () => {
 const dictionaries=['ar','ur','en'].map(l=>JSON.parse(readFileSync('lib/locales/'+l+'.json','utf8')))
 for(const dictionary of dictionaries){
  assert.deepEqual(Object.keys(dictionary).sort(),Object.keys(dictionaries[0]).sort())
  assert.ok(Object.values(dictionary).every(label=>label.trim()))
  assert.ok(dictionary.aboutTitle.length > 10)
  assert.ok(dictionary.aboutDesc.length > 50)
 }
})
import assert from 'node:assert/strict'
import {merge,localized,normalize,searchable,validId,liveBase,branches} from '../lib/archive.mjs'
test('an empty connected project starts clean and can publish its first item',()=>{
 assert.deepEqual(merge(liveBase()),[])
 const entry={id:'first',type:'research',ar:{title:'بحث'}}
 assert.deepEqual(merge(liveBase(),[entry]),[entry])
 assert.equal(merge(liveBase({books:[{id:'b'}]})).length,1)
})
test('only explicit chains produce branches',()=>{
 const tree=branches([['A','B'],['A','C'],['D','B']])
 assert.deepEqual([...tree.get('A').keys()],['B','C'])
 assert.deepEqual([...tree.get('D').keys()],['B'])
})
test('original records and multilingual lookup',()=>{
 const rows=merge()
 assert.equal(rows.length,7)
 const bio=rows.find(i=>i.id==='b1')
 assert.match(searchable(bio),/shah abdul qadir/)
 assert.equal(localized(bio,'ar').lang,'ar')
 assert.equal(normalize('الْكِتَاب'),normalize('الکتاب'))
 assert.equal(localized(rows.find(i=>i.type==='trees'),'en').lang,'ur')
})
test('overlay edits and removals preserve originals',()=>{
 const initial={articles:[],sources:[],trees:[],books:[{id:'book_1',title:'عنوان',chunks:2}]}
 assert.equal(merge(initial)[0].chunks,2)
 assert.deepEqual(merge(initial,[{id:'book_1',deleted:true}]),[])
 assert.equal(merge(initial,[{id:'book_1',type:'books',author:'A'}])[0].author,'A')
 assert.equal(initial.books.length,1)
 assert.equal(validId('../bad'),false)
})
