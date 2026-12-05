import { useState } from 'react'

import Header from '#globals/components/header/header.tsx'

import styles from './archive-page.module.css'

export default function ArchivePage() {
  return (
    <div className={styles.background}>
      <Header title="Archive" description="A place for songs you may return to." />

      <div className={styles.archivePageInfoContainer}>
        <div className={styles.archivePageInfoItem}>
          <h3 className={styles.archivePageInfoItemTitle}>Archived, not deleted</h3>
          <p className={styles.archivePageInfoItemDescription}>
            Your lyrics, notes, and audio stay together. Restore a song to put it back in your library.
          </p>
        </div>
      </div>
    </div>
  )
}
