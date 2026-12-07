import { useState } from 'react'
import { toast } from 'react-toastify'

import { createBackup, restoreBackup } from '#features/backups/backups-data'
import { downloadFile } from '#utils/download-file'

import Header from '#globals/components/header/header'
import { GlobalButton } from '#globals/components/global-button/global-button'
import { UploadBackupModal } from '#pages/library/components/upload-backup-modal/upload-backup-modal.tsx'

import styles from './storage-page.module.css'

export default function StoragePage() {
  const [isUploadBackupModalOpen, setIsUploadBackupModalOpen] = useState<boolean | null>(null)

  const handleBackup = async () => {
    const { blob, filename } = await createBackup()
    downloadFile(blob, filename)
  }

  const handleRestore = async (file: File): Promise<void> => {
    try {
      setIsUploadBackupModalOpen(null)

      await restoreBackup(file)
    } catch (error) {
      console.error('Failed to restore backup:', error)
      toast.error('Failed to restore backup. Please try again.')
    } finally {
      setIsUploadBackupModalOpen(null)
    }
  }

  const openUploadBackupModal = () => {
    setIsUploadBackupModalOpen(true)
  }

  return (
    <div className={styles.background}>
      <Header title="Data & Storage" description="Keep your songwriting workspace safe." />

      <section className={styles.backupContainer}>
        <h2 className="backupContainerTitle">Backups</h2>

        <section className={styles.backupInfoContainer}>
          <h3>Stored on this device</h3>

          <p>
            Songs, lyrics, notes and audio are stored in this browser. They do not automatically appear on your other
            devices.
          </p>

          <p>Clearing browser data can remove your library. Export a complete backup regularly.</p>
        </section>

        <section className={styles.backupActionContainer}>
          <h3>Backup & transfer</h3>
          <p>Take your while library with you.</p>
          <p>
            Export includes songs, section order, lyrics, chords, notes, tags and playable audio, including archived
            songs.
          </p>

          <GlobalButton onClick={handleBackup}>Export complete backup</GlobalButton>

          <h4>Import a backup</h4>
          <p>Choose a backup to validate and review before anything is added to your library.</p>

          <GlobalButton variant="secondary" onClick={openUploadBackupModal}>
            Import a backup
          </GlobalButton>
        </section>

        <section className={styles.movingSongsContainer}>
          <h3>Move songs to another device</h3>

          <ol>
            <li>Export a backup here.</li>
            <li>Transfer the file to your other device.</li>
            <li>Open Data & Storage on your other device and import it.</li>
          </ol>

          <p>Automatic cross-device sync is planned for a later release.</p>
        </section>
      </section>

      {isUploadBackupModalOpen && (
        <UploadBackupModal onClose={() => setIsUploadBackupModalOpen(false)} onUpload={handleRestore} />
      )}
    </div>
  )
}
