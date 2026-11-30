import { useRef, useState } from 'react'

export default function App() {
  const recorder = useRef(null)
  const [recording, setRecording] = useState(false)
  const [sending, setSending] = useState(false)
  const [original, setOriginal] = useState(null)
  const [transformed, setTransformed] = useState(null)
  const [error, setError] = useState('')

  async function toggleRecording() {
    if (recording) {
      recorder.current.stop()
      setRecording(false)
      return
    }
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      })
      const chunks = []
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data)
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop())
        setOriginal(new Blob(chunks, { type: mediaRecorder.mimeType }))
        setTransformed(null)
      }
      mediaRecorder.start()
      recorder.current = mediaRecorder
      setRecording(true)
    } catch (e) {
      setError('Microphone error: ' + e.message)
    }
  }

  async function send() {
    setError('')
    setSending(true)
    try {
      const form = new FormData()
      form.append('file', original, 'recording')
      const response = await fetch('/process', { method: 'POST', body: form })
      if (!response.ok) throw new Error('server returned ' + response.status)
      setTransformed(await response.blob())
    } catch (e) {
      setError('Send error: ' + e.message)
    } finally {
      setSending(false)
    }
  }

  function play(blob) {
    const url = URL.createObjectURL(blob)
    const audio = new Audio(url)
    audio.onended = () => URL.revokeObjectURL(url)
    audio.play().catch((e) => setError('Playback error: ' + e.message))
  }

  return (
    <main style={{ display: 'grid', gap: 16, maxWidth: 320, margin: '40px auto', padding: 16 }}>
      <button onClick={toggleRecording} disabled={sending}>
        {recording ? 'Stop' : 'Record'}
      </button>
      <button onClick={send} disabled={!original || recording || sending}>
        Send
      </button>
      <button onClick={() => play(original)} disabled={!original || recording}>
        Recorded
      </button>
      <button onClick={() => play(transformed)} disabled={!transformed || recording}>
        Synthesized
      </button>
      {error && <p>{error}</p>}
    </main>
  )
}