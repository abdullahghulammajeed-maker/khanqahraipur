import seed from './seed.json' with { type:'json' }
export const languages=['ar','ur','en']
export const sections=['biographies','research','trees','books','gallery','sources']
export const validId=id=>/^[a-zA-Z0-9_-]{1,140}$/.test(id)
export function liveBase(data={}){
 return {articles:[],books:[],trees:[],sources:[],...data}
}
export function localized(item,lang){
 const key=[lang,...languages].find(k=>item[k]?.title?.trim())
 return key?{...item[key],lang:key}:{title:item.title||'',excerpt:item.desc||'',content:'',lang:item.language||'ur'}
}
export function merge(data={},updates=[]){
 const articles=data.articles??seed.defaultArticles
 const items=[
 ...articles.map(a=>({...a,type:a.category==='chains'?'trees':a.category})),
 ...(data.trees??seed.defaultTrees).map(t=>({...t,type:'trees'})),
 ...(data.books??[]).map(b=>({...b,type:'books'})),
 ...(data.sources??seed.defaultSources).map((s,i)=>({id:'source-'+i,type:'sources',ar:{title:s}}))
 ]
 return applyChanges(items, updates)
}
export function applyChanges(items, updates){
 const index=new Map(items.map(item=>[String(item.id),{...item,id:String(item.id)}]))
 for(const item of updates) index.set(item.id,item)
 return [...index.values()].filter(i=>!i.deleted&&sections.includes(i.type)&&validId(i.id))
  .map(item => {
    if (!Array.isArray(item.layers)) return item
    const layers = item.layers.map(level => Array.isArray(level) ? level : [level])
    return {...item, layers}
  })
  .sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.updated||0)-(a.updated||0))
}
export function normalize(s){
 return s.toLowerCase().normalize('NFKD').replace(/[\p{M}ـ]/gu,'').replace(/[يى]/g,'ی').replace(/ك/g,'ک').trim()
}
export function searchable(i){
 return normalize([i.author,i.root,...(i.layers||[]).flat(),...(i.paths||[]).flat(),...languages.flatMap(l=>{
 const t=localized(i,l)
 return [t.title,t.excerpt,t.content,t.tag]
 })].join(' '))
}
export function branches(paths){
 const root=new Map()
 for(const path of paths){
  let parent=root
  for(const name of path){
   if(!parent.has(name))parent.set(name,new Map())
   parent=parent.get(name)
  }
 }
 return root
}
