import { useId } from 'react'

import { GlobalButton } from '#globals/components/global-button/global-button'

import { Modal } from '#globals/components/modal-portal/modal-portal'

import styles from './confirmation-modal.module.css'

interface ConfirmationModalProps {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  isPending?: boolean
  onConfirm: () => void
  onCancel?: () => void
}

export const ConfirmationModal = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  isPending,
  onConfirm,
  onCancel
}: ConfirmationModalProps) => {
  const titleId = useId()

  const handleConfirm = () => {
    if (isPending) return
    onConfirm()
  }

  const handleCancel = () => {
    if (isPending) return
    onCancel?.()
  }

  return (
    <Modal onClose={handleCancel} titleId={titleId} isPending={isPending}>
      <section className={styles.confirmationModalContainer}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>

        <p className={styles.message}>{message}</p>

        <div className={styles.actionButtonContainer}>
          <GlobalButton
            dataInitialFocus
            onClick={handleCancel}
            disabled={isPending}
            fullWidth
            textAlign="center"
            isPending={isPending}
          >
            {cancelLabel}
          </GlobalButton>

          <GlobalButton variant="alert" onClick={handleConfirm} disabled={isPending} fullWidth isPending={isPending}>
            {confirmLabel}
          </GlobalButton>
        </div>
      </section>
    </Modal>
  )
}
