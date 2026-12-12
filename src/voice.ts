import { fetchSpeech } from './api'
import { settings } from './store'
import type { Lang } from './types'

const LOCALES: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', ur: 'ur-PK' }

export class Voice {
  private audio: HTMLAudioElement | null = null
  private release: (() => void) | null = null
  private cache = new Map<string, Promise<string>>()
  private fallback = false
  private epoch = 0

  constructor(private notify: (message: string) => void) {}

  reset(): void {
    this.cache.clear()
  }

  sync(): void {
    if (!this.audio) return
    this.audio.playbackRate = settings.rate
    this.audio.volume = settings.volume
  }

  prefetch(text: string, lang: Lang): void {
    if (this.fallback) return
    this.load(text, lang).catch(() => undefined)
  }

  async say(text: string, lang: Lang): Promise<void> {
    const epoch = this.epoch
    if (!this.fallback) {
      try {
        await this.playServer(text, lang, epoch)
        return
      } catch (error) {
        if (epoch !== this.epoch) return
        this.fallback = true
        const reason = error instanceof Error ? error.message : 'error'
        this.notify(`Natural voice unavailable (${reason}). Using the browser voice.`)
      }
    }
    await this.playBasic(text, lang)
  }

  stop(): void {
    this.epoch++
    this.audio?.pause()
    this.audio = null
    speechSynthesis.cancel()
    const release = this.release
    this.release = null
    release?.()
  }

  private load(text: string, lang: Lang): Promise<string> {
    const key = `${lang}|${settings.gender}|${text}`
    let hit = this.cache.get(key)
    if (!hit) {
      hit = fetchSpeech(text, lang, settings.gender).then(blob => URL.createObjectURL(blob))
      this.cache.set(key, hit)
      hit.catch(() => this.cache.delete(key))
    }
    return hit
  }

  private async playServer(text: string, lang: Lang, epoch: number): Promise<void> {
    const url = await this.load(text, lang)
    if (epoch !== this.epoch) return
    await new Promise<void>((resolve, reject) => {
      const audio = new Audio(url)
      audio.playbackRate = settings.rate
      audio.volume = settings.volume
      audio.onended = () => resolve()
      audio.onerror = () => reject(new Error('Audio failed'))
      this.audio = audio
      this.release = resolve
      audio.play().catch(reject)
    })
  }

  private playBasic(text: string, lang: Lang): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const latin = /[A-Za-z]/.test(text) && !/[\u0900-\u097F\u0600-\u06FF]/.test(text)
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = latin ? 'en-IN' : LOCALES[lang]
      const prefix = utterance.lang.slice(0, 2)
      const candidates = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(prefix))
      utterance.voice = candidates.find(v => /natural|online/i.test(v.name)) ?? candidates[0] ?? null
      utterance.rate = settings.rate
      utterance.volume = settings.volume
      utterance.onend = () => resolve()
      utterance.onerror = event => {
        if (event.error === 'canceled' || event.error === 'interrupted') resolve()
        else reject(new Error(event.error))
      }
      this.release = resolve
      speechSynthesis.speak(utterance)
    })
  }
}
