import { useId, useRef, useState, useEffect } from 'react'
import { toast } from 'react-toastify'

import type { RecordingFormInput } from '#globals/types/global-types'

import { Modal } from '#globals/components/modal-portal/modal-portal'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './recording-modal.module.css'

type RecordingModalProps = {
  songId: string
  sectionId: string | null
  handleSubmit: (recordingFormInput: RecordingFormInput) => Promise<void>
  onClose: () => void
}
type RecordingStatus = 'idle' | 'requesting' | 'recording' | 'stopping' | 'preview' | 'error'
type RecordingDraft = Omit<RecordingFormInput, 'blob'> & { blob: Blob | null }

interface RecorderControls {
  start: () => void
  stop: () => Promise<{ audioBlob: Blob; audioUrl: string }>
}

export const RecordingModal = ({ songId, sectionId, handleSubmit, onClose }: RecordingModalProps) => {
  const recorderRef = useRef<RecorderControls | null>(null)
  const startedAtRef = useRef<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mountedRef = useRef(false)
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)

  const [status, setStatus] = useState<RecordingStatus>('idle')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState<RecordingDraft>({
    name: '',
    songId: songId,
    sectionId: sectionId,
    source: 'recorded',
    mimeType: '',
    durationSeconds: 0,
    blob: null
  })

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false

      if (timerRef.current !== null) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }

      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!previewUrl) return

    return () => {
      URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const titleId = useId()

  const handleRequestModalClose = () => {
    const isFormDirty =
      formData.name !== '' ||
      formData.blob !== null ||
      status === 'requesting' ||
      status === 'recording' ||
      status === 'stopping'

    if (isFormDirty) {
      setIsConfirmingClose(true)
      return
    }

    onClose()
  }

  const setupAudioRecorder = async (): Promise<RecorderControls | null> => {
    // 1. Request microphone access from the user
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

    if (!mountedRef.current) {
      stream.getTracks().forEach(track => track.stop())
      return null
    }

    streamRef.current = stream

    // 2. Initialize the MediaRecorder with the audio stream
    const mediaRecorder = new MediaRecorder(stream)
    let audioChunks: Blob[] = []

    // 3. Collect audio data chunks as they become available
    mediaRecorder.ondataavailable = event => {
      if (event.data.size > 0) {
        audioChunks.push(event.data)
      }
    }

    // 4. Return start and stop functions
    const start = () => {
      audioChunks = [] // reset chunks for a fresh recording
      mediaRecorder.start()
      startedAtRef.current = performance.now()
      setRecordingDuration(0)

      timerRef.current = setInterval(() => {
        const startedAt = startedAtRef.current

        if (startedAt === null) return

        setRecordingDuration((performance.now() - startedAt) / 1000)
      }, 250)
    }

    const stop = () => {
      return new Promise<{ audioBlob: Blob; audioUrl: string }>(resolve => {
        if (timerRef.current !== null) {
          clearInterval(timerRef.current)
          timerRef.current = null
        }

        if (startedAtRef.current !== null) {
          setRecordingDuration((performance.now() - startedAtRef.current) / 1000)
          startedAtRef.current = null
        }

        mediaRecorder.onstop = () => {
          // combine chunks into a single audio blob and generable a playable url
          const audioBlob = new Blob(audioChunks, { type: mediaRecorder.mimeType })
          const audioUrl = URL.createObjectURL(audioBlob)

          // Stop all microphone tracks to turn off the browser's recording indicator
          stream.getTracks().forEach(track => track.stop())

          resolve({ audioBlob, audioUrl })
        }
        mediaRecorder.stop()
      })
    }

    return { start, stop }
  }

  const startRecording = async () => {
    if (status !== 'idle' && status !== 'error') return

    setStatus('requesting')

    try {
      const controls = await setupAudioRecorder()

      if (!controls || !mountedRef.current) return

      recorderRef.current = controls
      controls.start()

      setStatus('recording')
    } catch (error) {
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null

      if (!mountedRef.current) return

      console.error('Error starting recording:', error)
      setStatus('error')
      toast.error("Couldn't start recording.  Check microphone access.")
    }
  }

  const stopRecording = async () => {
    const controls = recorderRef.current

    if (!controls || status !== 'recording') return

    setStatus('stopping')

    try {
      const { audioBlob, audioUrl } = await controls.stop()

      setFormData(previous => ({ ...previous, blob: audioBlob }))
      setPreviewUrl(audioUrl)
      recorderRef.current = null
      setStatus('preview')
    } catch (error) {
      console.error('error stopping recording:', error)
      setStatus('error')
      toast.error("Couldn't finish the recording.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) return

    if (typeof formData.name !== 'string' || !formData.blob) {
      console.error('error submitting form: name or blob is missing')
      return
    }

    const recordingDetails: RecordingFormInput = {
      name: formData.name.trim() || 'Untitled Recording',
      songId,
      sectionId,
      source: 'recorded',
      mimeType: formData.blob?.type || '',
      durationSeconds: recordingDuration,
      blob: formData.blob
    }

    try {
      setIsSaving(true)
      await handleSubmit(recordingDetails)
    } catch (error) {
      console.error('error submitting form:', error)
      toast.error('Failed to save recording.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Modal titleId={titleId} onClose={handleRequestModalClose}>
        <div>
          <h2 id={titleId}>New Recording</h2>

          <form onSubmit={handleSubmitForm} className={styles.recordingForm}>
            <input
              type="text"
              name="name"
              placeholder="Name your recording..."
              onChange={event => setFormData({ ...formData, name: event.target.value })}
            />

            <div className={styles.recordingButtonsContainer}>
              <button
                type="button"
                onClick={startRecording}
                disabled={status !== 'idle' && status !== 'error'}
                className={styles.startRecordingButton}
              >
                {status === 'requesting'
                  ? 'Requesting microphone...'
                  : status === 'recording'
                    ? 'Recording...'
                    : 'Start Recording'}
              </button>

              <button type="button" onClick={stopRecording} className={styles.stopRecordingButton}>
                Stop
              </button>
            </div>

            {previewUrl && <audio controls src={previewUrl} />}

            <GlobalButton type="submit" disabled={isSaving || status !== 'preview'}>
              {isSaving ? 'Saving...' : 'Save Recording'}
            </GlobalButton>
          </form>
        </div>
      </Modal>

      {isConfirmingClose && (
        <ConfirmationModal
          title="Discard recording"
          message="Are you sure you want to discard this recording and close? Any changes you made will be lost."
          confirmLabel="Discard changes"
          cancelLabel="Continue editing"
          onConfirm={() => onClose()}
          onCancel={() => setIsConfirmingClose(false)}
        />
      )}
    </>
  )
}
