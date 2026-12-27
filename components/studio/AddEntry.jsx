import { useEffect, useRef } from 'react'
import EntryEditor from './EntryEditor'

export default function AddEntry(props) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog className="entry-picker" ref={dialog} aria-labelledby="editor-title"
    onCancel={event => {
      event.preventDefault()
      if (!props.busy) props.onCancel()
    }}>
    <EntryEditor {...props}/>
  </dialog>
}
