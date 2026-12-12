import type { Block, DocInfo, Gender, Lang } from './types'

async function parse<T>(response: Response): Promise<T> {
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'Request failed')
  return data as T
}

function post(url: string, body: unknown): Promise<Response> {
  return fetch(url, { method: 'POST', body: JSON.stringify(body) })
}

export function listDocs(): Promise<DocInfo[]> {
  return fetch('/api/docs').then(r => parse<DocInfo[]>(r))
}

export function getTopic(doc: string, ti: number): Promise<Block[]> {
  return post('/api/topic', { doc, ti })
    .then(r => parse<{ blocks: Block[] }>(r))
    .then(data => data.blocks)
}

export function removeDoc(id: string): Promise<void> {
  return post('/api/delete', { id }).then(r => parse<unknown>(r)).then(() => undefined)
}

export async function fetchSpeech(text: string, lang: Lang, gender: Gender): Promise<Blob> {
  const response = await post('/api/tts', { text, lang, g: gender })
  if (!response.ok) {
    const data = await response.json()
    throw new Error(data.error ?? 'Voice failed')
  }
  return response.blob()
}

export function upload(file: File, onProgress: (ratio: number) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/upload')
    xhr.setRequestHeader('X-Filename', encodeURIComponent(file.name))
    xhr.upload.onprogress = event => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText)
      if (xhr.status === 200) resolve(data.id as string)
      else reject(new Error(data.error ?? 'Upload failed'))
    }
    xhr.onerror = () => reject(new Error('Upload failed'))
    xhr.send(file)
  })
}
