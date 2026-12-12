import { splitSentences, toSpeech } from './text'
import type { Block, Sentence } from './types'

export class Reader {
  sentences: Sentence[] = []
  private spans: HTMLElement[] = []

  constructor(
    private root: HTMLElement,
    private onJump: (index: number) => void
  ) {}

  showEmpty(onPick: () => void): void {
    this.sentences = []
    this.spans = []
    const box = document.createElement('div')
    box.className = 'empty'
    const heading = document.createElement('b')
    heading.textContent = 'Text To Study'
    const hint = document.createElement('div')
    hint.textContent = 'Drop a PDF, PowerPoint, Word or text file'
    const credit = document.createElement('small')
    credit.textContent = 'By Aayush Maurya'
    box.append(heading, hint, credit)
    box.onclick = onPick
    this.root.replaceChildren(box)
  }

  render(blocks: Block[]): void {
    this.sentences = []
    this.spans = []
    this.root.replaceChildren()
    let list: HTMLUListElement | null = null
    for (const [kind, text] of blocks) {
      if (kind !== 'li') list = null
      if (kind === 'h') {
        this.root.append(this.build('h3', text, 800))
      } else if (kind === 'li') {
        if (!list) {
          list = document.createElement('ul')
          this.root.append(list)
        }
        list.append(this.build('li', text, 300))
      } else if (kind === 't') {
        const table = document.createElement('div')
        table.className = 'table'
        text.split('\n').forEach((row, n) => {
          const cells = row.split('|').map(c => c.trim()).filter(Boolean).join(', ')
          table.append(this.build('div', `Row ${n + 1}: ${cells}.`, 300))
        })
        this.root.append(table)
      } else {
        this.root.append(this.build('p', text, 500))
      }
    }
  }

  highlight(index: number, scroll = true): void {
    for (const span of this.spans) span.classList.remove('current')
    const span = this.spans[index]
    if (!span) return
    span.classList.add('current')
    if (scroll) span.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }

  private build(tag: keyof HTMLElementTagNameMap, text: string, pause: number): HTMLElement {
    const element = document.createElement(tag)
    element.dir = 'auto'
    const parts = splitSentences(text)
    parts.forEach((part, k) => {
      const index = this.sentences.length
      this.sentences.push({ text: toSpeech(part), pause: k === parts.length - 1 ? pause : 140 })
      const span = document.createElement('span')
      span.className = 'sentence'
      span.textContent = part + ' '
      span.onclick = () => this.onJump(index)
      this.spans.push(span)
      element.append(span)
    })
    return element
  }
}
