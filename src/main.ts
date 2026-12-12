import './styles.css'
import { $ } from './dom'
import { getTopic, listDocs, removeDoc, upload } from './api'
import { Player } from './player'
import { Reader } from './reader'
import { applySettings, commitSettings } from './settings'
import { getLanguage, getProgress, setLanguage, setProgress, settings } from './store'
import { toast } from './toast'
import { Voice } from './voice'
import type { DocInfo, Lang } from './types'

const RATES = [0.8, 1, 1.15, 1.3, 1.5]

const state: { docs: DocInfo[]; doc: DocInfo | null; topic: number } = { docs: [], doc: null, topic: 0 }

const voice = new Voice(message => toast(message, true))
const reader = new Reader($('article'), index => void player.play(index))
const player = new Player(reader, voice, {
  getLang: currentLang,
  onState: playing => {
    $('play').textContent = playing ? '⏸' : '▶'
  },
  onProgress: index => {
    if (state.doc) setProgress(state.doc.id, state.topic, index)
  },
  onEnd: () => {
    if (settings.autoNext && state.doc && state.topic < state.doc.topics.length - 1) {
      void openTopic(state.topic + 1, 0, true)
    }
  },
  onError: message => toast(message)
})

function currentLang(): Lang {
  return state.doc ? getLanguage(state.doc.id, state.doc.lang) : 'en'
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function row(label: string, active: boolean, onClick: () => void, onRemove?: () => void): HTMLElement {
  const item = document.createElement('div')
  item.className = active ? 'row active' : 'row'
  const text = document.createElement('span')
  text.textContent = label
  item.append(text)
  item.onclick = onClick
  if (onRemove) {
    const remove = document.createElement('span')
    remove.textContent = '✕'
    remove.onclick = event => {
      event.stopPropagation()
      onRemove()
    }
    item.append(remove)
  }
  return item
}

function openDrawer(open: boolean): void {
  $('drawer').classList.toggle('open', open)
  $('scrim').classList.toggle('open', open)
}

function showEmpty(): void {
  state.doc = null
  $('topics').replaceChildren()
  $('title').textContent = 'Text To Study'
  $('count').textContent = ''
  reader.showEmpty(() => $('file').click())
}

async function refresh(): Promise<void> {
  state.docs = await listDocs()
  const list = $('docs')
  list.replaceChildren()
  if (state.docs.length === 0) {
    const none = document.createElement('small')
    none.className = 'muted'
    none.textContent = 'No documents yet'
    list.append(none)
    return
  }
  for (const doc of state.docs) {
    list.append(row(doc.name, state.doc?.id === doc.id, () => void openDoc(doc.id), () => void deleteDoc(doc)))
  }
}

async function deleteDoc(doc: DocInfo): Promise<void> {
  if (!confirm(`Delete ${doc.name}?`)) return
  await removeDoc(doc.id)
  if (state.doc?.id === doc.id) {
    player.halt()
    showEmpty()
  }
  await refresh()
}

async function openDoc(id: string, topic?: number): Promise<void> {
  const doc = state.docs.find(d => d.id === id)
  if (!doc) return
  player.halt()
  state.doc = doc
  $<HTMLSelectElement>('language').value = currentLang()
  openDrawer(false)
  const list = $('topics')
  list.replaceChildren()
  doc.topics.forEach((title, i) => {
    list.append(row(`${i + 1}. ${title}`, false, () => {
      void openTopic(i)
      openDrawer(false)
    }))
  })
  await refresh()
  const saved = getProgress(id)
  if (topic !== undefined) await openTopic(topic, 0)
  else await openTopic(saved?.topic ?? 0, saved?.sentence ?? 0)
}

async function openTopic(index: number, start = 0, autoplay = false): Promise<void> {
  const doc = state.doc
  if (!doc) return
  player.halt()
  state.topic = index
  Array.from($('topics').children).forEach((child, i) => child.classList.toggle('active', i === index))
  $('title').textContent = doc.name
  $('count').textContent = `${index + 1}/${doc.topics.length}`
  window.scrollTo(0, 0)
  try {
    const blocks = await getTopic(doc.id, index)
    reader.render(blocks)
    player.index = Math.min(start, Math.max(0, reader.sentences.length - 1))
    reader.highlight(player.index, false)
    setProgress(doc.id, index, player.index)
    if (autoplay) void player.play(player.index)
  } catch (error) {
    toast(messageOf(error))
  }
}

async function addFiles(files: File[]): Promise<void> {
  let last = ''
  const bar = $('progress')
  for (const file of files) {
    try {
      last = await upload(file, ratio => {
        bar.style.width = `${ratio * 100}%`
      })
    } catch (error) {
      toast(`${file.name}: ${messageOf(error)}`)
    }
    bar.style.width = '0'
  }
  await refresh()
  if (last) await openDoc(last, 0)
}

function nextTopic(): void {
  if (state.doc && state.topic < state.doc.topics.length - 1) void openTopic(state.topic + 1, 0, player.playing)
}

function previousTopic(): void {
  if (state.doc && state.topic > 0) void openTopic(state.topic - 1, 0, player.playing)
}

function restartVoice(): void {
  voice.reset()
  if (player.playing) void player.play(player.index)
}

$('menu').onclick = () => openDrawer(true)
$('scrim').onclick = () => {
  openDrawer(false)
  $('pop').classList.remove('open')
}
$('gear').onclick = () => $('pop').classList.toggle('open')
$('add').onclick = () => $('file').click()
$<HTMLInputElement>('file').onchange = event => {
  const input = event.target as HTMLInputElement
  void addFiles(Array.from(input.files ?? []))
  input.value = ''
}

$<HTMLSelectElement>('language').onchange = event => {
  if (!state.doc) return
  setLanguage(state.doc.id, (event.target as HTMLSelectElement).value as Lang)
  restartVoice()
}

$('gender-f').onclick = () => {
  settings.gender = 'f'
  commitSettings()
  restartVoice()
}
$('gender-m').onclick = () => {
  settings.gender = 'm'
  commitSettings()
  restartVoice()
}
$('font-down').onclick = () => {
  settings.fontSize = Math.max(15, settings.fontSize - 2)
  commitSettings()
}
$('font-up').onclick = () => {
  settings.fontSize = Math.min(32, settings.fontSize + 2)
  commitSettings()
}
$<HTMLInputElement>('volume').oninput = event => {
  settings.volume = Number((event.target as HTMLInputElement).value)
  commitSettings()
  voice.sync()
}
$<HTMLInputElement>('auto-next').onchange = event => {
  settings.autoNext = (event.target as HTMLInputElement).checked
  commitSettings()
}
$('speed').onclick = () => {
  settings.rate = RATES[(RATES.indexOf(settings.rate) + 1) % RATES.length]
  commitSettings()
  voice.sync()
}

$('play').onclick = () => player.toggle()
$('restart').onclick = () => {
  if (state.doc) void player.play(0)
}
$('next').onclick = nextTopic
$('prev').onclick = previousTopic

window.addEventListener('keydown', event => {
  const target = event.target as HTMLElement
  if (['SELECT', 'INPUT'].includes(target.tagName)) return
  const last = reader.sentences.length - 1
  if (event.code === 'Space') {
    event.preventDefault()
    player.toggle()
  } else if (event.key === 'ArrowRight' && last >= 0) {
    void player.play(Math.min(player.index + 1, last))
  } else if (event.key === 'ArrowLeft' && last >= 0) {
    void player.play(Math.max(player.index - 1, 0))
  }
})

window.addEventListener('dragover', event => event.preventDefault())
window.addEventListener('drop', event => {
  event.preventDefault()
  void addFiles(Array.from(event.dataTransfer?.files ?? []))
})

applySettings()
showEmpty()
void refresh()
