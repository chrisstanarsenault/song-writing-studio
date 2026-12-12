import styles from './archive-card.module.css'

import { GlobalButton } from '#globals/components/global-button/global-button.tsx'

interface ArchiveCardProps {
  title: string
  tags: string[]
  archivedAt: string
  takes: number
  onRestore: () => void
  onDelete: () => void
}

const ArchiveCard = ({ title, tags, archivedAt, takes, onRestore, onDelete }: ArchiveCardProps) => {
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })

  return (
    <section className={styles.archiveCard}>
      <div className={styles.archiveCardDetailsContainer}>
        <div className={styles.archiveCardDetailsItem}>
          <h3 className={styles.archiveCardTitle}>{title}</h3>
          <div className={styles.archiveCardDetailsList}>
            <p className={styles.archiveCardTags}>{tags.join(' · ')}</p>
            <p className={styles.archiveCardTakes}>
              {'\u00A0·\u00A0'}
              {takes} takes
            </p>
            <p className={styles.archiveCardArchivedAt}>
              {'\u00A0·\u00A0'}Archived {formatDate(archivedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.archiveCardButtonsContainer}>
        <GlobalButton onClick={onRestore} style={{ width: '180px' }}>
          Restore
        </GlobalButton>

        <GlobalButton variant="secondary" onClick={onDelete} style={{ width: '180px' }}>
          Delete
        </GlobalButton>
      </div>
    </section>
  )
}

export default ArchiveCard
