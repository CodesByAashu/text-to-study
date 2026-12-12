import { chunk, hasWords } from './text'
import { settings } from './store'
import type { Reader } from './reader'
import type { Voice } from './voice'
import type { Lang } from './types'

export interface PlayerHooks {
  getLang: () => Lang
  onState: (playing: boolean) => void
  onProgress: (index: number) => void
  onEnd: () => void
  onError: (message: string) => void
}

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

export class Player {
  index = 0
  playing = false
  private run = 0

  constructor(
    private reader: Reader,
    private voice: Voice,
    private hooks: PlayerHooks
  ) {}

  halt(): void {
    this.run++
    this.voice.stop()
    this.setPlaying(false)
  }

  toggle(): void {
    if (this.reader.sentences.length === 0) return
    if (this.playing) this.halt()
    else void this.play(this.index)
  }

  async play(from: number): Promise<void> {
    this.halt()
    const token = ++this.run
    this.index = from
    this.setPlaying(true)
    const sentences = this.reader.sentences
    while (this.index < sentences.length) {
      if (token !== this.run) return
      const sentence = sentences[this.index]
      this.reader.highlight(this.index)
      this.hooks.onProgress(this.index)
      if (hasWords(sentence.text)) {
        const lang = this.hooks.getLang()
        for (let k = 1; k <= 2; k++) {
          const ahead = sentences[this.index + k]
          if (ahead && ahead.text.length <= 500) this.voice.prefetch(ahead.text, lang)
        }
        try {
          for (const part of chunk(sentence.text, 500)) {
            if (token !== this.run) return
            await this.voice.say(part, lang)
          }
        } catch (error) {
          if (token === this.run) {
            this.halt()
            this.hooks.onError(error instanceof Error ? error.message : 'Playback failed')
          }
          return
        }
        if (token !== this.run) return
        await sleep(sentence.pause / Math.max(0.7, settings.rate))
      }
      this.index++
    }
    if (token === this.run) {
      this.setPlaying(false)
      this.index = 0
      this.hooks.onEnd()
    }
  }

  private setPlaying(value: boolean): void {
    this.playing = value
    this.hooks.onState(value)
  }
}
