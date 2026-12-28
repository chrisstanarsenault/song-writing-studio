import { useState } from 'react'
import { toast } from 'react-toastify'

import { addNote, updateNote, deleteNote } from '#features/notes/notes-data.ts'

import type { NotesDetails, LyricsSection, NoteFormInput } from '#globals/types/global-types'

import { NotesCard } from '#pages/song/components/notes/notes-card/notes-card'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { NotesModal } from '#pages/song/components/notes/notes-modal/notes-modal'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './mobile-notes-section.module.css'

interface MobileNotesSectionProps {
  notesResult: NotesDetails[]
  songId: string
  sectionId: string | null
  songSections: LyricsSection[]
}

type NoteModalState = { mode: 'create' } | { mode: 'edit'; note: NotesDetails } | null

export const MobileNotesSection = ({ notesResult, songId, sectionId, songSections }: MobileNotesSectionProps) => {
  const [noteModalState, setNoteModalState] = useState<NoteModalState>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [noteIdToDelete, setNoteIdToDelete] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleAddNote = async (input: NoteFormInput): Promise<void> => {
    await addNote({
      ...input,
      songId,
      sectionId
    })

    setNoteModalState(null)
  }

  const handleEditNote = async (input: NoteFormInput): Promise<void> => {
    if (noteModalState?.mode !== 'edit') {
      throw new Error('No note selected')
    }

    await updateNote(noteModalState.note.id, input)
    setNoteModalState(null)
  }

  const requestDeleteNote = (noteId: string) => {
    setNoteIdToDelete(noteId)
    setIsConfirmingDelete(true)
  }

  const handleDeleteNote = async (): Promise<void> => {
    if (!noteIdToDelete || isDeleting) return
    setIsDeleting(true)
    try {
      await deleteNote(noteIdToDelete)
      setIsConfirmingDelete(false)
      setNoteIdToDelete(null)
    } catch (error) {
      console.error('Failed to delete note', error)
      toast.error('Failed to delete note. Please try again.')
    } finally {
      setIsDeleting(false)
    }
  }

  const filteredNotes = notesResult.filter(note => sectionId === null || note.sectionId === sectionId)

  return (
    <section className={styles.mobileNotesContainer}>
      <GlobalButton onClick={() => setNoteModalState({ mode: 'create' })}>Add Note</GlobalButton>

      {filteredNotes.length === 0 && <p>No notes found</p>}

      {filteredNotes.map(note => (
        <NotesCard
          key={note.id}
          note={note}
          sectionTitle={
            note.sectionId === null
              ? 'Entire song'
              : songSections.find(section => section.id === note.sectionId)?.title || 'Untitled section'
          }
          handleOnRemove={() => requestDeleteNote(note.id)}
          handleOnEdit={() => setNoteModalState({ mode: 'edit', note })}
        />
      ))}

      {noteModalState?.mode === 'create' && (
        <NotesModal
          key="create"
          mode="create"
          onSave={handleAddNote}
          onEdit={handleEditNote}
          onClose={() => setNoteModalState(null)}
        />
      )}

      {noteModalState?.mode === 'edit' && (
        <NotesModal
          key={noteModalState.note.id}
          mode="edit"
          details={{
            name: noteModalState.note.name,
            content: noteModalState.note.content
          }}
          onSave={handleAddNote}
          onEdit={handleEditNote}
          onClose={() => setNoteModalState(null)}
        />
      )}

      {isConfirmingDelete && (
        <ConfirmationModal
          title="Delete note"
          message="Are you sure you want to delete this note?"
          isPending={isDeleting}
          onConfirm={handleDeleteNote}
          onCancel={() => setIsConfirmingDelete(false)}
          confirmLabel="Delete"
          cancelLabel="Cancel"
        />
      )}
    </section>
  )
}
