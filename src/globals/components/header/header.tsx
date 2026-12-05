import { MdEdit } from 'react-icons/md'
import { FaArchive } from 'react-icons/fa'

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
  return (
    <section className={styles.header_container}>
      <div>
        <div>
          <h2>{title}</h2>
          {editIcon && (
            <button type="button" aria-label="Edit song details" className={styles.edit_icon} onClick={editIconOnClick}>
              <MdEdit aria-hidden="true" />
            </button>
          )}
        </div>

        <div className={styles.description_container}>
          {description && <h3>{description}</h3>}
          <span className={`${styles.archived_badge} ${isArchived ? styles.visible : ''}`}>Archived</span>
        </div>
      </div>

      {archiveIcon && (
        <button
          type="button"
          aria-label="Archive song"
          className={styles.archive_icon}
          onClick={isArchived ? restoreOnClick : archiveOnClick}
        >
          <FaArchive aria-hidden="true" />
          {isArchived ? 'Restore song' : 'Archive song'}
        </button>
      )}
    </section>
  )
}

export default Header
