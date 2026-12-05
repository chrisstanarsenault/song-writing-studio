import { useState } from 'react'

import Header from '#globals/components/header/header.tsx'

import styles from './archive-page.module.css'

export default function ArchivePage() {
  return (
    <div className={styles.background}>
      <Header title="Archive" description="A place for songs you may return to." />
    </div>
  )
}
