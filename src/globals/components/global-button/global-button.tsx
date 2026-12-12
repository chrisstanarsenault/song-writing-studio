import { AiOutlineLoading3Quarters } from 'react-icons/ai'
import styles from './global-button.module.css'

type Variant = 'primary' | 'secondary' | 'alert'

interface GlobalButtonProps {
  children: React.ReactNode
  variant?: Variant
  disabled?: boolean
  fullWidth?: boolean
  type?: 'button' | 'submit' | 'reset'
  textAlign?: 'left' | 'center' | 'right'
  style?: React.CSSProperties
  isPending?: boolean
  dataInitialFocus?: boolean
  onClick?: () => void
}

export const GlobalButton = ({
  children,
  variant = 'primary',
  disabled,
  fullWidth,
  type = 'button',
  textAlign = 'center',
  style = {},
  isPending,
  dataInitialFocus: initialFocus,
  onClick
}: GlobalButtonProps) => {
  return (
    <button
      className={`${styles.globalButton} ${styles[variant]} ${fullWidth ? styles.fullWidth : ''} ${styles[textAlign]}`}
      style={style}
      disabled={disabled || isPending}
      onClick={onClick}
      type={type}
      data-initial-focus={initialFocus ? '' : undefined}
    >
      {isPending ? <AiOutlineLoading3Quarters className={styles.loadingIcon} /> : children}
    </button>
  )
}
