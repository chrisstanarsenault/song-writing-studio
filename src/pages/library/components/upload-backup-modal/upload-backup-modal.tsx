import { useId, useState } from 'react'
import { toast } from 'react-toastify'

import { Modal } from '#globals/components/modal-portal/modal-portal'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal'

import styles from './upload-backup-modal.module.css'

interface UploadBackupModalProps {
  onClose: () => void
  onUpload: (file: File) => Promise<void>
}

export const UploadBackupModal = ({ onClose, onUpload }: UploadBackupModalProps) => {
  const titleId = useId()
  const fileId = useId()
  const [isSaving, setIsSaving] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)
  const [isConfirmingRestore, setIsConfirmingRestore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleRequestModalClose = () => {
    if (isSaving) return
    if (uploadedFile) setIsConfirmingClose(true)
    else onClose()
  }

  const selectFile = (file: File | null) => {
    setUploadedFile(file)
    setError(null)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    if (isSaving) return
    const files = event.dataTransfer.files
    if (files.length !== 1) {
      toast.error('Choose one backup file.')
      return
    }
    selectFile(files[0])
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving || !uploadedFile) return
    setIsConfirmingRestore(true)
  }

  const handleRestore = async () => {
    if (isSaving || !uploadedFile) return
    setIsSaving(true)
    setError(null)
    try {
      await onUpload(uploadedFile)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not restore this backup. Please try again.'
      setError(message)
      toast.error(message)
    } finally {
      setIsSaving(false)
      setIsConfirmingRestore(false)
    }
  }

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget
    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) setIsDragging(false)
  }

  return (
    <>
      <Modal titleId={titleId} onClose={handleRequestModalClose} isPending={isSaving}>
        <section className={styles.modalUploadFileContainer}>
          <h2 id={titleId}>Restore a backup</h2>
          <p>
            Restoring replaces all songs, notes, recordings, tags, and archived songs on this device. Export your
            current workspace first if you want to keep a copy.
          </p>
          <form onSubmit={handleSubmit} className={styles.modalUploadFileContentForm}>
            <div
              className={`${styles.dropZone} ${isDragging ? styles.dragging : ''}`}
              onDragOver={event => {
                event.preventDefault()
                if (!isSaving) setIsDragging(true)
              }}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <label htmlFor={fileId}>Choose a Songwriting Studio JSON backup, or drop it here.</label>
              <input
                id={fileId}
                type="file"
                accept=".json,application/json,text/json"
                disabled={isSaving}
                onChange={event => selectFile(event.target.files?.[0] ?? null)}
              />
              {uploadedFile && <p>Selected: {uploadedFile.name}</p>}
            </div>
            {error && <p role="alert">{error}</p>}
            <GlobalButton type="submit" disabled={isSaving || !uploadedFile}>
              {isSaving ? 'Restoring backup...' : 'Restore backup'}
            </GlobalButton>
          </form>
        </section>
      </Modal>
      {isConfirmingRestore && (
        <ConfirmationModal
          title="Replace this workspace?"
          message={`Restore “${uploadedFile?.name}”? This replaces your current workspace with the backup. Changes made since that backup will be removed. Invalid backups will leave your current workspace unchanged.`}
          confirmLabel="Replace workspace"
          cancelLabel="Keep current workspace"
          isPending={isSaving}
          onConfirm={handleRestore}
          onCancel={() => setIsConfirmingRestore(false)}
        />
      )}
      {isConfirmingClose && (
        <ConfirmationModal
          title="Discard backup file"
          message="Discard the selected file and close? Your workspace will not change."
          confirmLabel="Discard file"
          cancelLabel="Continue editing"
          isPending={isSaving}
          onConfirm={onClose}
          onCancel={() => setIsConfirmingClose(false)}
        />
      )}
    </>
  )
}
