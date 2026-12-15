import styles from './archive-card.module.css'

import { useIsMobile } from '#utils/useMediaQuery.ts'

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
  const isMobile = useIsMobile()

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
              <span className={styles.archiveCardDetailsItemSeparator}>{'\u00A0·\u00A0'}</span>
              {takes} takes
            </p>
            <p className={styles.archiveCardArchivedAt}>
              <span className={styles.archiveCardDetailsItemSeparator}>{'\u00A0·\u00A0'}</span>Archived{' '}
              {formatDate(archivedAt)}
            </p>
          </div>
        </div>
      </div>

      <div className={styles.archiveCardButtonsContainer}>
        <GlobalButton onClick={onRestore} style={isMobile ? undefined : { width: '180px' }} fullWidth>
          Restore
        </GlobalButton>

        <GlobalButton variant="alert" onClick={onDelete} style={isMobile ? undefined : { width: '180px' }} fullWidth>
          Delete
        </GlobalButton>
      </div>
    </section>
  )
}

export default ArchiveCard
