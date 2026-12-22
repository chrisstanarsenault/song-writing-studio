import { FaArrowUp, FaArrowDown } from 'react-icons/fa6'
import { MdEdit } from 'react-icons/md'
import { IoIosMore } from 'react-icons/io'
import { IoTrashOutline } from 'react-icons/io5'

import styles from './mobile-lyrics-card.module.css'

interface MobileLyricsCardProps {
  lyrics: string
  isActive: boolean
  title: string
  chords: string[]
  sectionId: string
  onSelect: (sectionId: string) => void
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
  onSelect,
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
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onMoveDown(sectionId)}>
            <FaArrowDown aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onMoveUp(sectionId)}>
            <FaArrowUp aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onEdit(sectionId)}>
            <MdEdit aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onDelete(sectionId)}>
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
