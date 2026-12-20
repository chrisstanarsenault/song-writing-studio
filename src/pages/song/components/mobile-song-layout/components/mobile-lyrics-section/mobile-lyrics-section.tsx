import { FaPlus } from 'react-icons/fa'

import { useIsMobile } from '#utils/use-media-query.ts'

import type { Song } from '#globals/types/global-types'

import { MobileLyricsCard } from '../mobile-lyrics-card/mobile-lyrics-card'

import styles from './mobile-lyrics-section.module.css'

interface MobileLyricsSectionProps {
  song: Song
  onAddSection: () => void
}

export const MobileLyricsSection = ({ song, onAddSection }: MobileLyricsSectionProps) => {
  const isMobile = useIsMobile()

  return (
    <section className={styles.mobileLyricsSectionContainer}>
      <section className={styles.songDetails}>
        <p>{song.songKey || 'Unknown key'}</p>
        <p>·</p>
        <p>{song.bpm + ' BPM' || 'No BPM set'}</p>
        <p>·</p>
        <p>{song.tuning + ' tuning' || 'No tuning set'}</p>
      </section>

      {song.sections.map(section => {
        return (
          <MobileLyricsCard
            lyrics={section.lyrics || ''}
            isActive={true}
            title={section.title || 'Untitled'}
            chords={section.chords}
            onSelect={() => {}}
            onDelete={() => {}}
            onEdit={() => {}}
            onMoveUp={() => {}}
            onMoveDown={() => {}}
          />
        )
      })}

      {isMobile && (
        <button
          onClick={() => {
            onAddSection()
          }}
          className={styles.newSectionButton}
        >
          <FaPlus />
        </button>
      )}
    </section>
  )
}
