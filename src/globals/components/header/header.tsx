import { MdEdit } from 'react-icons/md'

import styles from './header.module.css'

interface HeaderProps {
  title: string
  description?: string
  editIcon?: boolean
  editIconOnClick?: () => void
}

const Header = ({ title, description, editIcon = false, editIconOnClick }: HeaderProps) => {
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
    </section>
  )
}

export default Header
