import { IoArrowBackOutline } from 'react-icons/io5'
import { Link, useLocation } from 'react-router'

import styles from './mobile-header.module.css'

export const MobileHeader = () => {
  return (
    <section className={styles.mobileHeaderContainer}>
      <Link to="/" className={styles.mobileHeaderBackButton}>
        <IoArrowBackOutline /> Library
      </Link>

      <h1 className={styles.mobileHeaderTitle}>Songwriting Studio</h1>
    </section>
  )
}
