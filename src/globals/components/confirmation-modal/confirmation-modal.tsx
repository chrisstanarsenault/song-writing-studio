import React, { useState } from 'react'

import { GlobalButton } from '#globals/components/global-button/global-button'

import { Modal } from '#globals/components/modal-portal/modal-portal'

import styles from './confirmation-modal.module.css'

interface ConfirmationModalProps {
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  isPending?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel?: () => void
}

export const ConfirmationModal = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  isPending,
  error,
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
          <GlobalButton onClick={handleConfirm} disabled={isPending} fullWidth textAlign="center" isPending={isPending}>
            {confirmLabel}
          </GlobalButton>

          <GlobalButton
            dataInitialFocus
            variant="alert"
            onClick={handleCancel}
            disabled={isPending}
            fullWidth
            isPending={isPending}
          >
            {cancelLabel}
          </GlobalButton>
        </div>
      </section>
    </Modal>
  )
}
