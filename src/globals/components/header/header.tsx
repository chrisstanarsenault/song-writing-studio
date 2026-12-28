import { MdEdit } from 'react-icons/md'
import { TbArchive, TbArchiveOff } from 'react-icons/tb'

import { useIsMobile } from '#utils/use-media-query.ts'

import styles from './header.module.css'

interface HeaderProps {
  title: string
  description?: string
  editIcon?: boolean
  archiveIcon?: boolean
  isArchived?: boolean
  editIconOnClick?: () => void
  archiveOnClick?: () => void
  restoreOnClick?: () => void
}

const Header = ({
  title,
  description,
  editIcon = false,
  archiveIcon = false,
  isArchived = false,
  editIconOnClick,
  archiveOnClick,
  restoreOnClick
}: HeaderProps) => {
  const isMobile = useIsMobile()

  return (
    <section className={styles.headerContainer}>
      <div>
        <div className={styles.titleContainer}>
          <h2 className={styles.title}>{title}</h2>
          {editIcon && (
            <button aria-label="Edit song details" className={styles.editIcon} onClick={editIconOnClick}>
              <MdEdit aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={styles.descriptionContainer}>
          {description && <h3 className={styles.description}>{description}</h3>}
          <span className={`${styles.archivedBadge} ${isArchived ? styles.visible : ''}`}>Archived</span>
        </div>
      </div>

      {archiveIcon && (
        <button
          aria-label={isArchived ? 'Restore song' : 'Archive song'}
          className={styles.archiveIcon}
          onClick={isArchived ? restoreOnClick : archiveOnClick}
        >
          {isArchived ? <TbArchiveOff aria-hidden="true" /> : <TbArchive aria-hidden="true" />}
          {isMobile ? '' : isArchived ? 'Restore song' : 'Archive song'}
        </button>
      )}
    </section>
  )
}

export default Header
