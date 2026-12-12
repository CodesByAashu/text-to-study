import { $ } from './dom'

const box = $('toast')
let timer = 0

export function toast(message: string, sticky = false): void {
  window.clearTimeout(timer)
  box.textContent = message
  box.hidden = message === ''
  if (message && !sticky) {
    timer = window.setTimeout(() => {
      box.hidden = true
    }, 6000)
  }
}
