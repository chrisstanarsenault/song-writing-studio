import { Link, useMatch } from 'react-router'

import styles from './mobile-nav.module.css'

export const MobileNav = () => {
  const isRoot = useMatch({ path: '/' })
  const isSong = useMatch({ path: '/song', end: false })
  const isLibraryActive = Boolean(isRoot || isSong)
  const isArchiveActive = Boolean(useMatch({ path: '/archive' }))
  const isStorageActive = Boolean(useMatch({ path: '/storage' }))

  return (
    <nav className={styles.mobileNav} aria-label="Main navigation">
      <ul className={styles.mobileNavList}>
        <li className={styles.mobileNavItem}>
          <Link to="/" className={`${styles.mobileNavLink} ${isLibraryActive ? styles.isActive : ''}`}>
            Library
          </Link>
        </li>

        <li className={styles.mobileNavItem}>
          <Link to="/archive" className={`${styles.mobileNavLink} ${isArchiveActive ? styles.isActive : ''}`}>
            Archive
          </Link>
        </li>

        <li className={styles.mobileNavItem}>
          <Link to="/storage" className={`${styles.mobileNavLink} ${isStorageActive ? styles.isActive : ''}`}>
            Data & Storage
          </Link>
        </li>
      </ul>
    </nav>
  )
}
