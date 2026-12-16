import type { InputHTMLAttributes, ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

/**
 * Text field with optional label, right-side slot (eye icon, "Edit"...) and an
 * inline error message. Passing `error` turns the border red and shows the message
 * under the field, which is how every error state in the Figma file looks.
 */
interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'size'> {
  label?: ReactNode
  labelRight?: ReactNode
  error?: string | null
  hint?: ReactNode
  right?: ReactNode
  left?: ReactNode
  /** 'lg' = 56px auth-form field (Figma sign-in cards), 'md' = 40px compact field */
  size?: 'md' | 'lg'
}

export function Input({ label, labelRight, error, hint, right, left, className, id, size = 'md', ...rest }: Props) {
  const inputId = id ?? rest.name
  return (
    <div className="w-full">
      {(label || labelRight) && (
        <div
          className={cn('flex items-center justify-between font-medium text-ink', size === 'lg' ? 'mb-3 text-[13px]' : 'mb-1.5 text-xs')}
        >
          <label htmlFor={inputId}>{label}</label>
          {labelRight}
        </div>
      )}
      <div
        className={cn(
          'flex items-center rounded-lg border bg-white transition-shadow',
          size === 'lg' ? 'h-14 px-4' : 'h-10 px-3',
          'focus-within:ring-2 focus-within:ring-ink/10',
          error ? 'border-danger focus-within:ring-danger/15' : 'border-line focus-within:border-ink/40',
        )}
      >
        {left && <span className={cn('mr-2 text-body', size === 'lg' ? 'text-base' : 'text-sm')}>{left}</span>}
        <input
          id={inputId}
          aria-invalid={!!error}
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted',
            size === 'lg' ? 'text-base' : 'text-sm',
            className,
          )}
          {...rest}
        />
        {right}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 flex items-center gap-1 text-xs text-danger">
          <AlertCircle className="size-3.5 shrink-0" /> {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>
      )}
    </div>
  )
}
