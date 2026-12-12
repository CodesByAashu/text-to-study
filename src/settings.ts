import { $ } from './dom'
import { saveSettings, settings } from './store'

export function applySettings(): void {
  document.documentElement.style.setProperty('--font-size', `${settings.fontSize}px`)
  $('speed').textContent = `${settings.rate}×`
  $('gender-f').classList.toggle('on', settings.gender === 'f')
  $('gender-m').classList.toggle('on', settings.gender === 'm')
  $<HTMLInputElement>('volume').value = String(settings.volume)
  $<HTMLInputElement>('auto-next').checked = settings.autoNext
}

export function commitSettings(): void {
  saveSettings()
  applySettings()
}
