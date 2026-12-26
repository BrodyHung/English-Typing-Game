type KeyInput = Pick<KeyboardEvent, 'key' | 'preventDefault'> &
  Partial<Pick<KeyboardEvent, 'isComposing' | 'metaKey' | 'ctrlKey' | 'altKey' | 'repeat' | 'keyCode'>>
export function readKey(event: KeyInput) {
  if (event.isComposing || event.keyCode === 229 || event.altKey || event.metaKey || event.ctrlKey)
    return
  const key = event.key
  if (key.length === 1 || ['Enter', 'Tab', 'Backspace', 'Escape'].includes(key)) {
    event.preventDefault()
    if (!event.repeat) return key
  }
}
