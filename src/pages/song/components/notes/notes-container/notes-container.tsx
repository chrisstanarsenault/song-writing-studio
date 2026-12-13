import { useState } from 'react'
import { toast } from 'react-toastify'

import type { NoteFormInput, NotesDetails, CreateNoteInput, LyricsSection } from '#globals/types/global-types.tsx'

import { addNote, updateNote, deleteNote } from '#features/notes/notes-data'

import { GlobalButton } from '#globals/components/global-button/global-button.tsx'
import { NotesModal } from '#pages/song/components/notes/notes-modal/notes-modal'
import { NotesCard } from '#pages/song/components/notes/notes-card/notes-card.tsx'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './notes-container.module.css'

interface NotesContainerProps {
  songId: string
  sectionId: string | null
  sections: LyricsSection[]
  notes: NotesDetails[]
}

export const NotesContainer = ({ songId, sectionId, sections, notes }: NotesContainerProps) => {
  const [showNotesModal, setShowNotesModal] = useState(false)
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [noteIdToDelete, setNoteIdToDelete] = useState<string | null>(null)
  const [modalMode, setModalMode] = useState<{ mode: 'create' } | { mode: 'edit'; details: NoteFormInput }>({
    mode: 'create'
  })

  const handleSaveNote = async (input: NoteFormInput) => {
    const noteDetails: CreateNoteInput = {
      songId,
      sectionId: sectionId || null,
      name: input.name.trim() || 'Untitled Note',
      content: input.content.trim() || ''
    }

    await addNote(noteDetails)
    setShowNotesModal(false)
  }

  const handleOnEditNote = async (input: NoteFormInput) => {
    if (!selectedNoteId) {
      throw new Error('No note selected')
    }

    await updateNote(selectedNoteId || '', input)
    setShowNotesModal(false)
  }

  const requestDeleteNote = (id: string) => {
    setNoteIdToDelete(id)
    setIsConfirmingDelete(true)
  }

  const handleOnRemoveNote = async (id: string) => {
    if (isSaving) return

    setIsSaving(true)

    try {
      await deleteNote(id)
      setNoteIdToDelete(null)
      setIsConfirmingDelete(false)
    } catch (error) {
      console.error('error deleting note:', error)
      toast.error('Failed to delete note.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleOpenNotesModalForCreate = () => {
    setModalMode({ mode: 'create' })
    setSelectedNoteId(null)
    setShowNotesModal(true)
  }

  const handleOpenNotesModalForEdit = (id: string | null, input: NoteFormInput) => {
    setSelectedNoteId(id)
    setModalMode({ mode: 'edit', details: input })
    setShowNotesModal(true)
  }

  const handleCloseNotesModal = () => {
    setShowNotesModal(false)
  }

  return (
    <section className={styles.notesContainer}>
      {notes.length === 0 ? (
        <p>{`No notes found ${sectionId ? 'for this section' : ''}`}</p>
      ) : (
        notes.map(note => {
          const sectionTitle =
            note.sectionId === null
              ? 'Entire song'
              : (sections.find(section => section.id === note.sectionId)?.title ?? 'Section unavailable')

          return (
            <NotesCard
              key={note.id}
              note={note}
              sectionTitle={sectionTitle}
              handleOnEdit={() => handleOpenNotesModalForEdit(note.id, { name: note.name, content: note.content })}
              handleOnRemove={() => requestDeleteNote(note.id)}
            />
          )
        })
      )}

      <GlobalButton onClick={handleOpenNotesModalForCreate} disabled={isSaving || !songId}>
        Add Note
      </GlobalButton>

      {showNotesModal && modalMode.mode === 'create' && (
        <NotesModal mode="create" onSave={handleSaveNote} onEdit={handleOnEditNote} onClose={handleCloseNotesModal} />
      )}

      {showNotesModal && modalMode.mode === 'edit' && (
        <NotesModal
          mode="edit"
          details={modalMode.details}
          onSave={handleSaveNote}
          onEdit={handleOnEditNote}
          onClose={handleCloseNotesModal}
        />
      )}

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete note"
          message="Are you sure you want to delete this note? This will permanently remove it from your song."
          confirmLabel="Delete note"
          cancelLabel="Cancel"
          isPending={isSaving}
          onConfirm={() => handleOnRemoveNote(noteIdToDelete ?? '')}
          onCancel={() => setIsConfirmingDelete(false)}
        />
      )}
    </section>
  )
}
