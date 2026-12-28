import { FaPlus } from 'react-icons/fa'

import { useIsMobile } from '#utils/use-media-query.ts'

import type { Song } from '#globals/types/global-types'

import { MobileLyricsCard } from '../mobile-lyrics-card/mobile-lyrics-card'
import { GlobalButton } from '#globals/components/global-button/global-button'

import styles from './mobile-lyrics-section.module.css'

interface MobileLyricsSectionProps {
  song: Song
  onAddSection: () => void
  onDelete: (sectionId: string) => void
  onEdit: (sectionId: string) => void
  onMoveUp: (sectionId: string) => void
  onMoveDown: (sectionId: string) => void
}

export const MobileLyricsSection = ({
  song,
  onAddSection,
  onDelete,
  onEdit,
  onMoveUp,
  onMoveDown
}: MobileLyricsSectionProps) => {
  const isMobile = useIsMobile()

  return (
    <section className={styles.mobileLyricsSectionContainer}>
      <section className={styles.songDetails}>
        <p>{song.songKey || 'Unknown key'}</p>
        <p>·</p>
        <p>{song.bpm === null ? 'No BPM set' : `${song.bpm} BPM`}</p>
        <p>·</p>
        <p>{song.tuning ? `${song.tuning} tuning` : 'No tuning set'}</p>
      </section>

      {song.sections.map(section => {
        return (
          <MobileLyricsCard
            key={section.id}
            sectionId={section.id}
            lyrics={section.lyrics || ''}
            isActive={true}
            title={section.title || 'Untitled'}
            chords={section.chords}
            onDelete={() => onDelete(section.id)}
            onEdit={() => onEdit(section.id)}
            onMoveUp={() => onMoveUp(section.id)}
            onMoveDown={() => onMoveDown(section.id)}
          />
        )
      })}

      {isMobile && (
        <GlobalButton
          variant="secondary"
          textAlign="left"
          onClick={() => {
            onAddSection()
          }}
        >
          <span className={styles.addSectionButtonContent}>
            <FaPlus />
            <span>Add section</span>
          </span>
        </GlobalButton>
      )}
    </section>
  )
}
