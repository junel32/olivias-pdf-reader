'use client'

import { ChangeEvent, useEffect, useState } from 'react'

type Voice = {
  id: string
  name: string
  gender: string
  languageCode: string
  languageName: string
}

export default function Home() {
  const [pdfText, setPdfText] = useState('')
  const [pages, setPages] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('Ready')
  const [voices, setVoices] = useState<Voice[]>([])
  const [selectedVoice, setSelectedVoice] = useState('Joanna')
  const [pitch, setPitch] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [audioUrl, setAudioUrl] = useState('')

  useEffect(() => {
    async function fetchVoices() {
      try {
        const res = await fetch('/api/voices')
        const data = await res.json()
        if (data.voices) {
          setVoices(data.voices)
          if (data.voices.length > 0) {
            setSelectedVoice(data.voices[0].id)
          }
        }
      } catch (err) {
        console.error('Failed to fetch voices:', err)
      }
    }
    fetchVoices()
  }, [])

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setLoading(true)
    setError('')
    setStatus('Uploading...')
    setPdfText('')
    setPages(null)
    setAudioUrl('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Upload failed')
      }

      setPdfText(data.text)
      setPages(data.pages)
      setStatus('PDF loaded')
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
      setStatus('Error')
    } finally {
      setLoading(false)
    }
  }

  async function handleReadAloud() {
    if (!pdfText) return

    setLoading(true)
    setError('')
    setStatus('Creating audio...')

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: pdfText.slice(0, 5000),
          voice: selectedVoice,
          pitch,
          speed,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'TTS failed')
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      setAudioUrl(url)
      setStatus('Audio ready')
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
      setStatus('Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-white px-6 py-10 text-slate-900 sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10">
        <header className="rounded-[2rem] border border-pink-200 bg-white/90 p-8 shadow-xl shadow-pink-200/40 backdrop-blur-xl">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="inline-flex rounded-full bg-pink-100 px-4 py-1 text-sm font-semibold text-pink-700 ring-1 ring-pink-200">
                Olivia's PDF Reader
              </p>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-pink-700 sm:text-5xl">
                The Gen Z pink PDF audio workspace.
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
                Upload PDFs, extract text instantly, pick an Amazon Polly voice, and control pitch and speed for a smooth read-aloud flow.
              </p>
            </div>
            <div className="rounded-3xl bg-pink-50 px-6 py-4 text-right text-sm text-pink-700 shadow-inner shadow-pink-100">
              <p className="font-semibold">Secure backend ready</p>
              <p className="mt-1 text-slate-500">Safe uploads, file validation, and TTS processing.</p>
            </div>
          </div>
        </header>

        <section className="grid gap-8 xl:grid-cols-[1.4fr_0.95fr]">
          <div className="space-y-6 rounded-[2rem] border border-pink-200 bg-white/95 p-8 shadow-lg shadow-pink-200/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-pink-600">PDF Upload</h2>
                <p className="mt-1 text-sm text-slate-500">Drag or select a PDF to analyze and preview text.</p>
              </div>
              <span className="rounded-full bg-pink-50 px-4 py-2 text-sm text-pink-700 ring-1 ring-pink-200">
                {status}
              </span>
            </div>

            <label className="block rounded-[1.75rem] border border-dashed border-pink-300 bg-pink-50 p-7 text-center transition hover:border-pink-400 hover:bg-pink-100">
              <input
                type="file"
                accept="application/pdf"
                onChange={handleUpload}
                disabled={loading}
                className="hidden"
              />
              <p className="text-lg font-semibold text-pink-700">Choose a PDF</p>
              <p className="mt-2 text-sm text-slate-500">Only PDF files are accepted, up to 10MB.</p>
            </label>

            {error ? <p className="rounded-3xl bg-red-100 px-4 py-3 text-sm text-red-700">{error}</p> : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-pink-100 bg-pink-50 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-pink-500">Pages</p>
                <p className="mt-3 text-3xl font-semibold text-pink-700">{pages ?? '--'}</p>
              </div>
              <div className="rounded-3xl border border-pink-100 bg-pink-50 p-5">
                <p className="text-sm uppercase tracking-[0.3em] text-pink-500">Selected voice</p>
                <p className="mt-3 text-3xl font-semibold text-pink-700">{selectedVoice}</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-pink-200 bg-white/95 p-8 shadow-lg shadow-pink-200/20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-pink-600">Voice & Tone</h2>
                <p className="mt-1 text-sm text-slate-500">Fine-tune the audio before playback.</p>
              </div>
              <button
                onClick={handleReadAloud}
                disabled={loading || !pdfText}
                className="rounded-full bg-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-pink-300 transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:bg-pink-300"
              >
                {loading ? 'Creating audio...' : 'Read Aloud'}
              </button>
            </div>

            <div className="mt-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Voice selection</label>
                <select
                  value={selectedVoice}
                  onChange={(event) => setSelectedVoice(event.target.value)}
                  className="mt-3 w-full rounded-3xl border border-pink-200 bg-pink-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
                >
                  {voices.map((voice) => (
                    <option key={voice.id} value={voice.id}>
                      {voice.name} — {voice.languageName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Pitch</label>
                <div className="mt-3 flex items-center gap-4">
                  <input
                    type="range"
                    min={-20}
                    max={20}
                    value={pitch}
                    onChange={(event) => setPitch(Number(event.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-pink-200 accent-pink-600"
                  />
                  <span className="w-14 text-right text-sm text-slate-600">{pitch}%</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Speed</label>
                <div className="mt-3 flex items-center gap-4">
                  <input
                    type="range"
                    min={0.75}
                    max={1.5}
                    step={0.05}
                    value={speed}
                    onChange={(event) => setSpeed(Number(event.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-full bg-pink-200 accent-pink-600"
                  />
                  <span className="w-14 text-right text-sm text-slate-600">{speed.toFixed(2)}x</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-pink-200 bg-white/95 p-8 shadow-lg shadow-pink-200/20">
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-pink-600">Text Preview</h2>
              <p className="mt-1 text-sm text-slate-500">Review the extracted PDF content before listening.</p>
            </div>
            {audioUrl ? (
              <audio controls className="w-full md:w-auto">
                <source src={audioUrl} type="audio/mpeg" />
                Your browser does not support audio playback.
              </audio>
            ) : null}
          </div>

          <div className="min-h-[220px] overflow-y-auto rounded-3xl border border-pink-100 bg-pink-50 p-6 text-sm leading-7 text-slate-700">
            {pdfText ? pdfText : 'Upload a PDF to preview extracted text here.'}
          </div>
        </section>
      </div>
    </main>
  )
}