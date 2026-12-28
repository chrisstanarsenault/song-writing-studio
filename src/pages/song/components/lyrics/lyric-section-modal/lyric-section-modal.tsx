import { useId, useState } from 'react'
import { toast } from 'react-toastify'

import { useIsMobile } from '#utils/use-media-query'

import type { LyricsSection } from '#globals/types/global-types.tsx'

import { Modal } from '#globals/components/modal-portal/modal-portal.tsx'
import { GlobalButton } from '#globals/components/global-button/global-button.tsx'
import { ConfirmationModal } from '#globals/components/confirmation-modal/confirmation-modal.tsx'

import styles from './lyric-section-modal.module.css'

type LyricsSectionFormData = Pick<LyricsSection, 'title' | 'chords' | 'lyrics' | 'id'>
type LyricSectionModalMode = 'create' | 'edit'

interface LyricsSectionModalProps {
  onClose: () => void
  onSave: (formData: LyricsSectionFormData) => Promise<void>
  sectionDetails: Partial<LyricsSectionFormData>
  mode: LyricSectionModalMode
}

export const LyricSectionModal = ({ onClose, onSave, sectionDetails, mode }: LyricsSectionModalProps) => {
  const titleId = useId()
  const isMobile = useIsMobile()

  const [isSaving, setIsSaving] = useState(false)
  const [selectedChord, setSelectedChord] = useState<string>('')
  const [isConfirmingClose, setIsConfirmingClose] = useState(false)
  const [initialValues] = useState<LyricsSectionFormData>(() => ({
    id: sectionDetails.id ?? crypto.randomUUID(),
    title: sectionDetails.title ?? '',
    chords: sectionDetails.chords ?? [],
    lyrics: sectionDetails.lyrics ?? ''
  }))
  const [formData, setFormData] = useState<LyricsSectionFormData>(initialValues)

  const handleRequestModalClose = () => {
    if (isSaving) return
    const isFormDirty =
      formData.title !== initialValues.title ||
      formData.chords.length !== initialValues.chords.length ||
      formData.chords.some((chord, index) => chord !== initialValues.chords[index]) ||
      formData.lyrics !== initialValues.lyrics ||
      selectedChord.trim() !== ''

    if (isFormDirty) {
      setIsConfirmingClose(true)
      return
    }

    onClose()
  }

  const handleAddChord = (chord: string) => {
    if (!chord) return

    setFormData(previous => ({
      ...previous,
      chords: [...(previous.chords ?? []), chord]
    }))

    setSelectedChord('')
  }

  const handleRemoveChord = (indexToRemove: number) => {
    setFormData(previous => ({
      ...previous,
      chords: (previous.chords ?? []).filter((_, index) => index !== indexToRemove)
    }))
  }

  const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isSaving) return

    try {
      setIsSaving(true)

      await onSave(formData)
      onClose()
    } catch {
      console.error('error saving section:', 'Couldnt save this sectionDetails. Please try again.')
      toast.error('Couldnt save this sectionDetails. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      <Modal titleId={titleId} onClose={handleRequestModalClose} isPending={isSaving}>
        <div className={styles.newLyricModalContentContainer}>
          <h3 id={titleId}>{mode === 'create' ? 'New Section' : 'Edit Section'}</h3>

          <form className={styles.newLyricModalForm} onSubmit={handleSubmit}>
            <fieldset disabled={isSaving} className={styles.formFields}>
              <div className={styles.newLyricModalFormItem}>
                <label htmlFor="title">Section Title</label>
                <input
                  data-initial-focus
                  autoFocus
                  type="text"
                  id="title"
                  name="title"
                  placeholder="Verse, Chorus, etc."
                  value={formData.title ?? ''}
                  onChange={event => setFormData({ ...formData, title: event.target.value })}
                />
              </div>

              <div className={styles.newLyricModalFormItem}>
                <label htmlFor="chords">Section chords</label>

                <div className={styles.newLyricModalFormItemChordsContainer}>
                  <div className={styles.newLyricModalFormItemChordsInput}>
                    <input
                      type="text"
                      id="chords"
                      name="chords"
                      placeholder={isMobile ? 'Add a chord name...' : 'Add a chord name and press Add Chord'}
                      value={selectedChord}
                      onChange={event => setSelectedChord(event.target.value)}
                    />

                    <GlobalButton type="button" variant="primary" onClick={() => handleAddChord(selectedChord)}>
                      Add chord
                    </GlobalButton>
                  </div>

                  <div className={styles.newLyricModalFormItemChordsContainer}>
                    {formData.chords?.map((chord, indexToRemove) => (
                      <div key={indexToRemove} className={styles.newLyricModalFormItemChordTag}>
                        <p>{chord}</p>

                        <button
                          type="button"
                          aria-label={`Remove ${chord} chord at position ${indexToRemove + 1}`}
                          onClick={() => handleRemoveChord(indexToRemove)}
                        >
                          X
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className={styles.newLyricModalFormItem}>
                <label htmlFor="lyrics">Section lyrics</label>
                <textarea
                  id="lyrics"
                  name="lyrics"
                  placeholder="What are the lyrics of this section..."
                  value={formData.lyrics ?? ''}
                  onChange={event => setFormData({ ...formData, lyrics: event.target.value })}
                />
              </div>

              <GlobalButton type="submit" disabled={isSaving}>
                {isSaving ? 'Saving...' : mode === 'create' ? 'Add section' : 'Update section'}
              </GlobalButton>
            </fieldset>
          </form>
        </div>
      </Modal>

      {isConfirmingClose && (
        <ConfirmationModal
          isPending={isSaving}
          title="Discard section"
          message="Are you sure you want to discard this section and close? Any changes you made will be lost."
          confirmLabel="Discard"
          cancelLabel="Continue editing"
          onConfirm={() => onClose()}
          onCancel={() => setIsConfirmingClose(false)}
        />
      )}
    </>
  )
}
