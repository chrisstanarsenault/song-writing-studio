import { useId, useRef, useState } from 'react'

import type { Song, RecordingDetails, NotesDetails, ListQueryResult } from '#globals/types/global-types'

import { MobileLyricsSection } from './components/mobile-lyrics-section/mobile-lyrics-section'
import { MobileRecordingsSection } from './components/mobile-recordings-section/mobile-recordings-section'
import { MobileNotesSection } from './components/mobile-notes-section/mobile-notes-section'

import styles from './mobile-song-layout.module.css'

interface MobileSongLayoutProps {
  song: Song
  recordingsResult: ListQueryResult<RecordingDetails>
  notesResult: ListQueryResult<NotesDetails>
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
  const tabId = useId()
  const tabs: Tab[] = ['lyrics', 'recordings', 'notes']
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement>>>({})
  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, tab: Tab) => {
    const index = tabs.indexOf(tab)
    let next: Tab
    switch (event.key) {
      case 'ArrowRight':
        next = tabs[(index + 1) % tabs.length]
        break
      case 'ArrowLeft':
        next = tabs[(index + tabs.length - 1) % tabs.length]
        break
      case 'Home':
        next = tabs[0]
        break
      case 'End':
        next = tabs[tabs.length - 1]
        break
      default:
        return
    }
    event.preventDefault()
    setActiveTab(next)
    tabRefs.current[next]?.focus()
  }

  const sectionId = song.sections.some(section => section.id === selectedSectionId) ? selectedSectionId : null
  const selectedSection = song.sections.find(section => section.id === sectionId)

  return (
    <div className={styles.mobileSongLayoutContainer}>
      <div role="tablist" aria-label="Song workspace" className={styles.tabList}>
        <button
          role="tab"
          id={`${tabId}-lyrics-tab`}
          aria-controls={`${tabId}-lyrics-panel`}
          tabIndex={activeTab === 'lyrics' ? 0 : -1}
          ref={element => {
            tabRefs.current.lyrics = element ?? undefined
          }}
          onKeyDown={event => handleTabKeyDown(event, 'lyrics')}
          aria-selected={activeTab === 'lyrics'}
          className={`${styles.tab} ${activeTab === 'lyrics' ? styles.active : ''}`}
          onClick={() => setActiveTab('lyrics')}
        >
          Lyrics
        </button>

        <button
          role="tab"
          id={`${tabId}-recordings-tab`}
          aria-controls={`${tabId}-recordings-panel`}
          tabIndex={activeTab === 'recordings' ? 0 : -1}
          ref={element => {
            tabRefs.current.recordings = element ?? undefined
          }}
          onKeyDown={event => handleTabKeyDown(event, 'recordings')}
          aria-selected={activeTab === 'recordings'}
          className={`${styles.tab} ${activeTab === 'recordings' ? styles.active : ''}`}
          onClick={() => setActiveTab('recordings')}
        >
          Recordings
        </button>

        <button
          role="tab"
          id={`${tabId}-notes-tab`}
          aria-controls={`${tabId}-notes-panel`}
          tabIndex={activeTab === 'notes' ? 0 : -1}
          ref={element => {
            tabRefs.current.notes = element ?? undefined
          }}
          onKeyDown={event => handleTabKeyDown(event, 'notes')}
          aria-selected={activeTab === 'notes'}
          className={`${styles.tab} ${activeTab === 'notes' ? styles.active : ''}`}
          onClick={() => setActiveTab('notes')}
        >
          Notes
        </button>
      </div>

      <section
        role="tabpanel"
        id={`${tabId}-${activeTab}-panel`}
        aria-labelledby={`${tabId}-${activeTab}-tab`}
        className={styles.tabPanel}
        tabIndex={0}
      >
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
        {activeTab === 'recordings' &&
          (recordingsResult === undefined || recordingsResult.status === 'loading' ? (
            <p role="status">Loading recordings...</p>
          ) : recordingsResult.status === 'success' ? (
            <MobileRecordingsSection
              recordingsResult={recordingsResult.items}
              songSections={song.sections}
              songId={song.id}
              sectionId={sectionId}
            />
          ) : (
            <p role="alert">Couldn’t load recordings. Please reload to try again.</p>
          ))}
        {activeTab === 'notes' &&
          (notesResult === undefined || notesResult.status === 'loading' ? (
            <p role="status">Loading notes...</p>
          ) : notesResult.status === 'success' ? (
            <MobileNotesSection
              notesResult={notesResult.items}
              songSections={song.sections}
              songId={song.id}
              sectionId={sectionId}
            />
          ) : (
            <p role="alert">Couldn’t load notes. Please reload to try again.</p>
          ))}
      </section>
      {tabs
        .filter(tab => tab !== activeTab)
        .map(tab => (
          <section
            key={tab}
            role="tabpanel"
            id={`${tabId}-${tab}-panel`}
            aria-labelledby={`${tabId}-${tab}-tab`}
            hidden
          />
        ))}
    </div>
  )
}
