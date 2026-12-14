import { IoArrowBackOutline } from 'react-icons/io5'
import { Link, useMatch } from 'react-router'

import styles from './mobile-header.module.css'

export const MobileHeader = () => {
  const isSongRoute = useMatch({ path: '/song', end: false })

  return (
    <section className={styles.mobileHeaderContainer}>
      {isSongRoute && (
        <Link to="/" className={styles.mobileHeaderBackButton}>
          <IoArrowBackOutline /> Library
        </Link>
      )}

      <h1 className={styles.mobileHeaderTitle}>Songwriting Studio</h1>
    </section>
  )
}
