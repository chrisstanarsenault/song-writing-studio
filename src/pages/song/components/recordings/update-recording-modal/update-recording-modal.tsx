import { useId, useState } from 'react'
import { toast } from 'react-toastify'

import { Modal } from '#globals/components/modal-portal/modal-portal'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './update-recording-modal.module.css'

type UpdateRecordingFormInput = {
  name: string
  sectionId: string | null
}

type UpdateRecordingModalProps = {
  name: string
  sectionId: string | null
  handleSubmit: (updateRecordingFormInput: UpdateRecordingFormInput) => Promise<void>
  onClose: () => void
}

export const UpdateRecordingModal = ({ name, sectionId, handleSubmit, onClose }: UpdateRecordingModalProps) => {
  const [isSaving, setIsSaving] = useState(false)
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)
  const [formData, setFormData] = useState<UpdateRecordingFormInput>({
    name: name || '',
    sectionId: sectionId
  })

  const titleId = useId()
  const nameId = useId()

  const isFormDirty = formData.name !== name

  const handleRequestModalClose = () => {
    if (isSaving) return
    if (isFormDirty) {
      setIsConfirmingClose(true)
      return
    }

    onClose()
  }

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) return

    if (typeof formData.name !== 'string') {
      console.error('error submitting form: name is not a string')
      toast.error('Please enter a name')
      return
    }

    const updatedRecordingDetails: UpdateRecordingFormInput = {
      name: formData.name.trim() || 'Untitled Recording',
      sectionId
    }

    try {
      setIsSaving(true)
      await handleSubmit(updatedRecordingDetails)
    } catch (error) {
      console.error('Failed to update recording:', error)
      toast.error('Failed to update recording. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Modal titleId={titleId} onClose={handleRequestModalClose} isPending={isSaving}>
        <div>
          <h2 id={titleId}>Edit Recording</h2>

          <form onSubmit={handleSubmitForm} className={styles.updateRecordingForm}>
            <fieldset disabled={isSaving} className={styles.formFields}>
              <label htmlFor={nameId}>Recording name</label>
              <input
                id={nameId}
                type="text"
                name="name"
                placeholder="Name your recording..."
                value={formData.name}
                onChange={event => setFormData({ ...formData, name: event.target.value })}
              />

              <GlobalButton type="submit" variant="primary" disabled={formData.name.length === 0 || isSaving}>
                {isSaving ? 'Updating...' : 'Update Recording'}
              </GlobalButton>
            </fieldset>
          </form>
        </div>
      </Modal>

      {isConfirmingClose && (
        <ConfirmationModal
          isPending={isSaving}
          title="Discard recording"
          message="Are you sure you want to discard this recording update and close? Any changes you made will be lost."
          confirmLabel="Discard changes"
          cancelLabel="Continue editing"
          onConfirm={() => onClose()}
          onCancel={() => setIsConfirmingClose(false)}
        />
      )}
    </>
  )
}
