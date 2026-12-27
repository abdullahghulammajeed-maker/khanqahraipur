import { names } from '../../lib/text'
import { languages } from '../../lib/archive.mjs'
import { audioSource, defaultAudio } from '../../lib/media.mjs'
import { imageData } from './image'

const fields = ['brandAr','brandUr','brandEn','dailyQuote','dailySrc']
const contactFields = ['welcome','email','address','whatsapp','telegram','social']

export default function Settings({info, update, run, say, t, saveProfile, busy}) {
  const audio = info.settings.audio || {}

  function save(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run(async()=>{
      const read = keys => Object.fromEntries(keys.map(key=>[key,form.get(key).trim()]))
      const settings = {...info.settings,...read(fields)}
      const contact = {...info.contact,...read(contactFields)}
      const url = form.get('audioUrl').trim()
      if (!audioSource(url)) return say(t.error)
      settings.audio = {url,volume:Number(form.get('volume')),loop:form.has('loop')}
      if (form.has('resetLogo')) settings.logo = ''
      if (form.get('logo')?.size) settings.logo = await imageData(form.get('logo'))
      await saveProfile({settings,contact})
      update({settings,contact})
      say(t.done)
    })
  }

  return <form className="panel" onSubmit={save}>
    <fieldset>
      <legend>{t.settings}</legend>
      {fields.map((k,i)=><label key={k}>{t[k] || names[languages[i]]}
        <input name={k} dir="auto" defaultValue={info.settings[k]}/>
      </label>)}
      <label>{t.logo}<input name="logo" type="file" accept="image/png,image/jpeg,image/webp"/></label>
      <label><input name="resetLogo" type="checkbox"/> {t.resetLogo}</label>
    </fieldset>
    <fieldset>
      <legend>{t.play}</legend>
      <label>{t.audioUrl}<input dir="ltr" type="url" name="audioUrl" defaultValue={audio.url || defaultAudio}/></label>
      <label>{t.volume}<input type="range" name="volume" min="0" max="100" defaultValue={audio.volume ?? 45}/></label>
      <label><input type="checkbox" name="loop" defaultChecked={audio.loop !== false}/> {t.loop}</label>
    </fieldset>
    <fieldset>
      <legend>{t.contact}</legend>
      {contactFields.map(key=><label key={key}>{t[key] || (key==='whatsapp'?'WhatsApp':'Telegram')}
        <input name={key} dir="auto" type={key==='email'?'email':key==='social'?'url':'text'} defaultValue={info.contact[key]}/>
      </label>)}
    </fieldset>
    <button disabled={busy}>{t.save}</button>
  </form>
}
