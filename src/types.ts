export type Lang = 'en' | 'hi' | 'ur'
export type Gender = 'f' | 'm'
export type BlockKind = 'h' | 'p' | 'li' | 't'
export type Block = [BlockKind, string]

export interface DocInfo {
  id: string
  name: string
  lang: Lang
  topics: string[]
}

export interface Sentence {
  text: string
  pause: number
}

export interface Settings {
  gender: Gender
  rate: number
  volume: number
  fontSize: number
  autoNext: boolean
}

export interface Progress {
  topic: number
  sentence: number
}
