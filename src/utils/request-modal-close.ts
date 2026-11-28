interface RequestModalCloseProps {
  onClose: () => void
  hasUnsavedChanges: boolean
  message?: string
}

export const requestModalClose = async ({ onClose, hasUnsavedChanges, message = 'Discard your unsaved changes?' }: RequestModalCloseProps) => {
  if (hasUnsavedChanges && !window.confirm(message)) {
    return
  }

  onClose()
}
