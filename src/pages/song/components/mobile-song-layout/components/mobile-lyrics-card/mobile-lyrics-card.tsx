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
  onSelect: () => void
  onDelete: () => void
  onEdit: () => void
  onMoveUp: () => void
  onMoveDown: () => void
}

export const MobileLyricsCard = ({
  lyrics,
  isActive,
  title,
  chords,
  onSelect,
  onDelete,
  onEdit,
  onMoveUp,
  onMoveDown
}: MobileLyricsCardProps) => {
  return (
    <section className={styles.lyricCardContainer}>
      <header className={styles.lyricCardHeader}>
        <h3 className={styles.lyricCardTitle}>{title}</h3>
        <div className={styles.lyricCardHeaderActions}>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onMoveDown()}>
            <FaArrowDown aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onMoveUp()}>
            <FaArrowUp aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onEdit()}>
            <MdEdit aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onDelete()}>
            <IoTrashOutline aria-hidden="true" />
          </button>
          <button className={styles.lyricCardHeaderActionButton} onClick={() => onSelect()}>
            <IoIosMore aria-hidden="true" />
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
