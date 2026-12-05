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
  onClick
}: GlobalButtonProps) => {
  return (
    <button
      className={`${styles.globalButton} ${styles[variant]} ${fullWidth ? styles.fullWidth : ''} ${styles[textAlign]}`}
      style={style}
      disabled={disabled}
      onClick={onClick}
      type={type}
    >
      {children}
    </button>
  )
}
