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

export const RecordingModal = ({ songId, sectionId, handleSubmit, onClose }: RecordingModalProps) => {
  const recorderRef = useRef<MediaRecorder | null>(null)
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
      const recorder = recorderRef.current
      recorderRef.current = null
      if (recorder) {
        recorder.onstop = null
        recorder.ondataavailable = null
        recorder.onerror = null
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop()
          } catch {
            /* Tracks are also stopped below. */
          }
        }
      }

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
  const nameId = useId()

  const handleRequestModalClose = () => {
    if (isSaving) return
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

  const startRecording = async () => {
    if (isSaving || (status !== 'idle' && status !== 'error')) return
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mountedRef.current) {
        stream.getTracks().forEach(track => track.stop())
        return
      }
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      const chunks: Blob[] = []
      recorderRef.current = recorder
      const finish = () => {
        stream.getTracks().forEach(track => track.stop())
        if (!mountedRef.current || recorderRef.current !== recorder) return
        if (timerRef.current !== null) clearInterval(timerRef.current)
        timerRef.current = null
        const duration = startedAtRef.current === null ? 0 : (performance.now() - startedAtRef.current) / 1000
        startedAtRef.current = null
        recorderRef.current = null
        streamRef.current = null
        const blob = new Blob(chunks, { type: recorder.mimeType })
        setRecordingDuration(duration)
        if (blob.size === 0) {
          setStatus('error')
          toast.error('No audio was captured. Please try recording again.')
          return
        }
        setFormData(previous => ({ ...previous, blob }))
        setPreviewUrl(URL.createObjectURL(blob))
        setStatus('preview')
      }
      // Register before start so automatic stops (for example a disconnected
      // microphone) take the same finalization path as the Stop button.
      recorder.ondataavailable = event => {
        if (event.data.size > 0) chunks.push(event.data)
      }
      recorder.onstop = finish
      recorder.onerror = () => {
        if (!mountedRef.current || recorderRef.current !== recorder) return
        toast.error('Recording was interrupted. Any captured audio will be available to preview.')
        setStatus('stopping')
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop()
          } catch {
            finish()
          }
        }
        // MediaRecorder errors are followed by dataavailable and stop events.
      }
      recorder.start()
      startedAtRef.current = performance.now()
      setRecordingDuration(0)
      timerRef.current = setInterval(() => {
        if (startedAtRef.current !== null) setRecordingDuration((performance.now() - startedAtRef.current) / 1000)
      }, 250)
      setStatus('recording')
    } catch (error) {
      streamRef.current?.getTracks().forEach(track => track.stop())
      streamRef.current = null
      recorderRef.current = null
      if (!mountedRef.current) return
      console.error('Error starting recording:', error)
      setStatus('error')
      toast.error("Couldn't start recording. Check microphone access.")
    }
  }

  const stopRecording = () => {
    const recorder = recorderRef.current
    if (!recorder || status !== 'recording') return
    setStatus('stopping')
    // An automatic stop may already have queued its final events.
    if (recorder.state === 'inactive') return
    try {
      recorder.stop()
    } catch (error) {
      console.error('Error stopping recording:', error)
      streamRef.current?.getTracks().forEach(track => track.stop())
      if (timerRef.current !== null) clearInterval(timerRef.current)
      timerRef.current = null
      startedAtRef.current = null
      recorderRef.current = null
      setStatus('error')
      toast.error("Couldn't finish the recording. Please try again.")
    }
  }

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving || status !== 'preview') return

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
      <Modal titleId={titleId} onClose={handleRequestModalClose} isPending={isSaving}>
        <div>
          <h2 id={titleId}>New Recording</h2>

          <form onSubmit={handleSubmitForm} className={styles.recordingForm}>
            <fieldset disabled={isSaving} className={styles.formFields}>
              <label htmlFor={nameId}>Recording name</label>
              <input
                id={nameId}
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

                <button
                  type="button"
                  disabled={status !== 'recording'}
                  onClick={stopRecording}
                  className={styles.stopRecordingButton}
                >
                  Stop
                </button>
              </div>

              {previewUrl && <audio controls src={previewUrl} />}

              <GlobalButton type="submit" disabled={isSaving || status !== 'preview'}>
                {isSaving ? 'Saving...' : 'Save Recording'}
              </GlobalButton>
            </fieldset>
          </form>
        </div>
      </Modal>

      {isConfirmingClose && (
        <ConfirmationModal
          isPending={isSaving}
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
