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
  const handleConfirm = () => {
    onConfirm()
  }

  const handleCancel = () => {
    onCancel?.()
  }

  return (
    <Modal onClose={handleCancel} titleId={title}>
      <section className={styles.confirmationModalContainer}>
        <h2 className={styles.title}>{title}</h2>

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
