import { FaArrowUp, FaArrowDown } from 'react-icons/fa6'
import { MdEdit } from 'react-icons/md'
import { IoTrashOutline } from 'react-icons/io5'

import styles from './mobile-lyrics-card.module.css'

interface MobileLyricsCardProps {
  lyrics: string
  isActive: boolean
  title: string
  chords: string[]
  sectionId: string
  onDelete: (sectionId: string) => void
  onEdit: (sectionId: string) => void
  onMoveUp: (sectionId: string) => void
  onMoveDown: (sectionId: string) => void
}

export const MobileLyricsCard = ({
  lyrics,
  isActive,
  title,
  chords,
  sectionId,
  onDelete,
  onEdit,
  onMoveUp,
  onMoveDown
}: MobileLyricsCardProps) => {
  return (
    <section className={`${styles.lyricCardContainer} ${isActive ? styles.active : ''}`}>
      <header className={styles.lyricCardHeader}>
        <h3 className={styles.lyricCardTitle}>{title}</h3>
        <div className={styles.lyricCardHeaderActions}>
          <button
            aria-label="Move section down"
            className={styles.lyricCardHeaderActionButton}
            onClick={() => onMoveDown(sectionId)}
          >
            <FaArrowDown aria-hidden="true" />
          </button>
          <button
            aria-label="Move section up"
            className={styles.lyricCardHeaderActionButton}
            onClick={() => onMoveUp(sectionId)}
          >
            <FaArrowUp aria-hidden="true" />
          </button>
          <button
            aria-label="Edit section"
            className={styles.lyricCardHeaderActionButton}
            onClick={() => onEdit(sectionId)}
          >
            <MdEdit aria-hidden="true" />
          </button>
          <button
            aria-label="Delete section"
            className={styles.lyricCardHeaderActionButton}
            onClick={() => onDelete(sectionId)}
          >
            <IoTrashOutline aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className={styles.lyricChordsContainer}>
        {chords.map((chord, index) => (
          <p className={styles.lyricCardChords} key={index}>
            {chord}
          </p>
        ))}
      </section>

      <div className={styles.lyricCardContent}>
        <p className={styles.lyricCardLyrics}>{lyrics}</p>
      </div>
    </section>
  )
}
