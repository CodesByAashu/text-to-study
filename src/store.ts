import type { Lang, Progress, Settings } from './types'

const defaults: Settings = { gender: 'f', rate: 1, volume: 1, fontSize: 20, autoNext: false }

function load<T extends object>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...(JSON.parse(raw) as Partial<T>) } : { ...fallback }
  } catch {
    return { ...fallback }
  }
}

function save(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export const settings: Settings = load('tts.settings', defaults)
const languages = load<Record<string, Lang>>('tts.languages', {})
const progress = load<Record<string, Progress>>('tts.progress', {})

export function saveSettings(): void {
  save('tts.settings', settings)
}

export function getLanguage(id: string, fallback: Lang): Lang {
  return languages[id] ?? fallback
}

export function setLanguage(id: string, lang: Lang): void {
  languages[id] = lang
  save('tts.languages', languages)
}

export function getProgress(id: string): Progress | undefined {
  return progress[id]
}

export function setProgress(id: string, topic: number, sentence: number): void {
  progress[id] = { topic, sentence }
  save('tts.progress', progress)
}
