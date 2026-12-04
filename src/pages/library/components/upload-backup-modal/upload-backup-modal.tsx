import { useState } from 'react'
import { toast } from 'react-toastify'

import { Modal } from '#globals/components/modal-portal/modal-portal'
import { GlobalButton } from '#globals/components/global-button/global-button.tsx'

import { requestModalClose } from '#utils/request-modal-close'

import styles from './upload-backup-modal.module.css'

interface UploadBackupModalProps {
  onClose: () => void
  onUpload: (file: File) => void
}

export const UploadBackupModal = ({ onClose, onUpload }: UploadBackupModalProps) => {
  const [isSaving, setIsSaving] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const handleRequestModalClose = () => {
    requestModalClose({
      onClose: onClose,
      hasUnsavedChanges: uploadedFile !== null && !hasSubmitted,
      message: 'Discard this file and close?'
    })
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)

    if (isSaving) return
    const files = event.dataTransfer.files

    if (files.length !== 1) {
      setUploadError('Choose one backup file.')
      return
    }

    setUploadError(null)
    setUploadedFile(files[0])
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) return

    if (!uploadedFile) {
      console.error('error submitting file: file is missing')
      setUploadError('Please select a file to upload.')
      return
    }

    try {
      setIsSaving(true)

      await onUpload(uploadedFile)
      setHasSubmitted(true)
    } catch (error) {
      console.error('Failed to upload file:', error)
      toast.error('Failed to upload file. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()

    if (!isSaving) {
      setIsDragging(true)
    }
  }

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as HTMLElement

    if (!(nextTarget instanceof Node) || !event.currentTarget.contains(nextTarget)) {
      setIsDragging(true)
    }
  }

  return (
    <Modal titleId="upload-backup-modal" onClose={handleRequestModalClose}>
      <section className={styles.modalOuterContainer}>
        <div className={styles.modalInnerContainer}>
          <div className={styles.modalUploadFileContainer}>
            <h3 id="upload-backup-modal">Upload Backup</h3>

            <div className={styles.modalUploadFileContent}>
              <div className={styles.modalUploadFileContentItem}>
                <form onSubmit={handleSubmit} className={styles.modalUploadFileContentForm}>
                  <div
                    className={`${styles.dropZone} ${isDragging ? styles.dragging : ''}`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <p>Drop your backup file here, or choose a file.</p>

                    <input
                      id="backup-file"
                      type="file"
                      accept=".json,application/json,text/json"
                      disabled={isSaving}
                      onChange={event => {
                        setUploadError(null)
                        setUploadedFile(event.target.files?.[0] ?? null)
                      }}
                    />

                    {uploadedFile && <p>Selected: {uploadedFile.name}</p>}
                  </div>

                  <GlobalButton type="submit" disabled={isSaving || !uploadedFile} onClick={() => handleSubmit}>
                    {isSaving ? 'Restoring backup...' : 'Restore Backup'}
                  </GlobalButton>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Modal>
  )
}
