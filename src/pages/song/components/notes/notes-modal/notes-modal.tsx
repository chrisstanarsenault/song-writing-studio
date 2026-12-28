import { useId, useState } from 'react'
import { toast } from 'react-toastify'

import type { NoteFormInput } from '#globals/types/global-types'

import { Modal } from '#globals/components/modal-portal/modal-portal'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './notes-modal.module.css'

type NotesModalProps = {
  onSave: (input: NoteFormInput) => Promise<void>
  onEdit: (input: NoteFormInput) => Promise<void>
  onClose: () => void
} & ({ mode: 'create' } | { mode: 'edit'; details: NoteFormInput })

export const NotesModal = (props: NotesModalProps) => {
  const { mode, onSave, onEdit, onClose } = props

  const [isSaving, setIsSaving] = useState(false)
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)
  const [formData, setFormData] = useState<NoteFormInput>(
    props.mode === 'edit'
      ? { ...props.details }
      : {
          name: '',
          content: ''
        }
  )

  const noteId = useId()

  const handleRequestModalClose = () => {
    if (isSaving) return
    const initialValues = props.mode === 'edit' ? { ...props.details } : { name: '', content: '' }
    const isFormDirty = formData.name !== initialValues.name || formData.content !== initialValues.content

    if (isFormDirty) {
      setIsConfirmingClose(true)
      return
    }

    onClose()
  }

  const handleSubmitForm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) return

    if (typeof formData.name !== 'string' || formData.name.trim() === '') {
      toast.error('Please enter a name.')
      return
    }

    const noteDetails: NoteFormInput = {
      name: formData.name.trim() || 'Untitled Recording',
      content: formData.content.trim() || ''
    }

    try {
      setIsSaving(true)

      if (mode === 'create') {
        await onSave(noteDetails)
      } else {
        await onEdit(noteDetails)
      }
    } catch (error) {
      console.error('Failed to save note:', error)
      toast.error('Failed to save note. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Modal titleId={noteId} onClose={handleRequestModalClose} isPending={isSaving}>
        <div>
          <h2 id={noteId}>{mode === 'create' ? 'New note' : 'Edit note'}</h2>

          <form onSubmit={handleSubmitForm} className={styles.notesForm}>
            <fieldset disabled={isSaving} className={styles.formFields}>
              <div className={styles.nameContainer}>
                <label htmlFor="name">Name</label>
                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Name your note..."
                  value={formData.name}
                  onChange={event => setFormData({ ...formData, name: event.target.value })}
                />
              </div>

              <div className={styles.contentContainer}>
                <label htmlFor="content">Content</label>
                <textarea
                  id="content"
                  name="content"
                  placeholder="Enter your note..."
                  value={formData.content}
                  onChange={event => setFormData({ ...formData, content: event.target.value })}
                />
              </div>

              <GlobalButton
                type="submit"
                disabled={formData.content.trim() === '' || formData.name.trim() === '' || isSaving}
              >
                {isSaving ? 'Saving...' : mode === 'create' ? 'Create note' : 'Update note'}
              </GlobalButton>
            </fieldset>
          </form>
        </div>
      </Modal>

      {isConfirmingClose && (
        <ConfirmationModal
          isPending={isSaving}
          title="Discard note"
          message="Are you sure you want to discard this note and close? Any changes you made will be lost."
          confirmLabel="Discard changes"
          cancelLabel="Continue editing"
          onConfirm={() => onClose()}
          onCancel={() => setIsConfirmingClose(false)}
        />
      )}
    </>
  )
}
