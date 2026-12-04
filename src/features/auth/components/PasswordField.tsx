import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { forwardRef, useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '../../../shared/ui'

type Props = Omit<ComponentProps<typeof Input>, 'type' | 'trailing'>

/**
 * Campo de contraseña con icono de candado y botón accesible para mostrar u
 * ocultar el valor. El patrón visual viene de `stich/vice_nueva_contrase_a`.
 */
export const PasswordField = forwardRef<HTMLInputElement, Props>(function PasswordField(
  { label, ...props },
  ref,
) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)

  return (
    <Input
      {...props}
      ref={ref}
      label={label}
      type={visible ? 'text' : 'password'}
      leading={<LockKeyhole size={16} />}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          aria-pressed={visible}
          className="grid h-8 w-8 place-items-center rounded-full text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text focus-visible:outline-none"
        >
          {visible ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        </button>
      }
    />
  )
})
