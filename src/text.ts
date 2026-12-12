const ABBREVIATION = /(?:\b(?:e\.g|i\.e|etc|vs|Dr|Mr|Mrs|Ms|Prof|Fig|No|approx|Sr|Jr|St|cf|viz|al)\.|\b[A-Z]\.)$/i
const BOUNDARY = /(?<=[.!?।۔؟])\s+(?=[\p{L}\p{N}"'(\[])/u

export function splitSentences(text: string): string[] {
  const out: string[] = []
  for (const part of text.split(BOUNDARY)) {
    const last = out.length - 1
    if (last >= 0 && ABBREVIATION.test(out[last])) out[last] += ' ' + part
    else out.push(part)
  }
  return out.map(s => s.trim()).filter(Boolean)
}

export function toSpeech(text: string): string {
  return text
    .replace(/\be\.g\.,?/gi, 'for example,')
    .replace(/\bi\.e\.,?/gi, 'that is,')
    .replace(/\betc\./gi, 'et cetera')
    .replace(/\bvs\.?\s/gi, 'versus ')
    .replace(/\bDr\./g, 'Doctor')
    .replace(/\bFig\.\s*/g, 'Figure ')
    .replace(/&/g, ' and ')
    .replace(/(\d)\s*%/g, '$1 percent')
    .replace(/→|=>|->/g, ' leads to ')
    .replace(/https?:\/\/\S+/g, 'link')
    .replace(/[•▪●■◦‣|_*#~^]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function chunk(text: string, size: number): string[] {
  if (text.length <= size) return [text]
  const parts: string[] = []
  let current = ''
  for (const piece of text.split(/(?<=[,;:،])\s+/)) {
    if (current && (current + ' ' + piece).length > size) {
      parts.push(current)
      current = piece
    } else {
      current = current ? current + ' ' + piece : piece
    }
  }
  if (current) parts.push(current)
  return parts
}

export function hasWords(text: string): boolean {
  return /[\p{L}\p{N}]/u.test(text)
}
