import { useId, useState } from 'react'

import type { Song, RecordingDetails, NotesDetails } from '#globals/types/global-types'

import { MobileLyricsSection } from './components/mobile-lyrics-section/mobile-lyrics-section'
import { MobileRecordingsSection } from './components/mobile-recordings-section/mobile-recordings-section'
import { MobileNotesSection } from './components/mobile-notes-section/mobile-notes-section'

import styles from './mobile-song-layout.module.css'

interface MobileSongLayoutProps {
  song: Song
  recordingsResult: RecordingDetails[] | undefined
  notesResult: NotesDetails[] | undefined
  onMoveDown: (sectionId: string) => void
  onMoveUp: (sectionId: string) => void
  onEdit: (sectionId: string) => void
  onDelete: (sectionId: string) => void
  onAddSection: () => void
}

type Tab = 'lyrics' | 'recordings' | 'notes'

export const MobileSongLayout = ({
  song,
  recordingsResult,
  notesResult,
  onMoveDown,
  onMoveUp,
  onEdit,
  onDelete,
  onAddSection
}: MobileSongLayoutProps) => {
  const [activeTab, setActiveTab] = useState<Tab>('lyrics')
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null)
  const sectionFilterId = useId()

  const sectionId = song.sections.some(section => section.id === selectedSectionId) ? selectedSectionId : null
  const selectedSection = song.sections.find(section => section.id === sectionId)

  return (
    <div className={styles.mobileSongLayoutContainer}>
      <div role="tablist" aria-label="Song workspace" className={styles.tabList}>
        <button
          role="tab"
          aria-controls="lyrics-tab"
          aria-selected={activeTab === 'lyrics'}
          className={`${styles.tab} ${activeTab === 'lyrics' ? styles.active : ''}`}
          onClick={() => setActiveTab('lyrics')}
        >
          Lyrics
        </button>

        <button
          role="tab"
          aria-controls="recordings-tab"
          aria-selected={activeTab === 'recordings'}
          className={`${styles.tab} ${activeTab === 'recordings' ? styles.active : ''}`}
          onClick={() => setActiveTab('recordings')}
        >
          Recordings
        </button>

        <button
          role="tab"
          aria-controls="notes-tab"
          aria-selected={activeTab === 'notes'}
          className={`${styles.tab} ${activeTab === 'notes' ? styles.active : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
      </div>

      {activeTab !== 'lyrics' && (
        <div className={styles.sectionFilter}>
          <label htmlFor={sectionFilterId} className={styles.sectionFilterLabel}>
            Show items for:
          </label>
          <select
            id={sectionFilterId}
            className={styles.sectionFilterSelect}
            value={sectionId ?? ''}
            onChange={event => setSelectedSectionId(event.target.value || null)}
          >
            <option value="">All sections</option>
            {song.sections.map(section => (
              <option key={section.id} value={section.id}>
                {section.title || 'Untitled section'}
              </option>
            ))}
          </select>
          <p className={styles.sectionFilterHint}>
            {sectionId === null
              ? 'New recordings and notes will be attached to the entire song.'
              : `New recordings and notes will be attached to ${selectedSection?.title || 'the selected section'}.`}
          </p>
        </div>
      )}

      {activeTab === 'lyrics' && (
        <MobileLyricsSection
          song={song}
          onAddSection={onAddSection}
          onDelete={onDelete}
          onEdit={onEdit}
          onMoveUp={(sectionId: string) => onMoveUp(sectionId)}
          onMoveDown={(sectionId: string) => onMoveDown(sectionId)}
        />
      )}
      {activeTab === 'recordings' && (
        <MobileRecordingsSection
          recordingsResult={recordingsResult}
          songSections={song.sections}
          songId={song.id}
          sectionId={sectionId}
        />
      )}
      {activeTab === 'notes' && (
        <MobileNotesSection
          notesResult={notesResult ?? []}
          songSections={song.sections}
          songId={song.id}
          sectionId={sectionId}
        />
      )}
    </div>
  )
}
