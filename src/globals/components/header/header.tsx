import { MdEdit } from 'react-icons/md'
import { FaArchive } from 'react-icons/fa'

import styles from './header.module.css'

interface HeaderProps {
  title: string
  description?: string
  editIcon?: boolean
  archiveIcon?: boolean
  editIconOnClick?: () => void
  archiveIconOnClick?: () => void
}

const Header = ({
  title,
  description,
  editIcon = false,
  archiveIcon = false,
  editIconOnClick,
  archiveIconOnClick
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

        {description && <h3>{description}</h3>}
      </div>

      {archiveIcon && (
        <button type="button" aria-label="Archive song" className={styles.archive_icon} onClick={archiveIconOnClick}>
          <FaArchive aria-hidden="true" />
          Archive song
        </button>
      )}
    </section>
  )
}

export default Header
