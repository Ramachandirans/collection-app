import { useId, type InputHTMLAttributes } from 'react'

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  helperText?: string
  error?: string
  prefix?: string
  suffix?: string
  clearable?: boolean
  onClear?: () => void
}

function Input({
  label,
  helperText,
  error,
  prefix,
  suffix,
  clearable = false,
  onClear,
  className = '',
  id,
  type = 'text',
  ...props
}: Readonly<InputProps>) {
  const generatedId = useId()
  const inputId = id ?? props.name ?? props['aria-label']?.toString().toLowerCase().replaceAll(' ', '-') ?? generatedId
  const hintId = inputId ? `${inputId}-hint` : undefined
  const message = error ?? helperText

  return (
    <div className={`field ${className}`}>
      {label && (
        <label className="field-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <span className={`input-shell ${error ? 'has-error' : ''}`}>
        {prefix && <span className="input-affix">{prefix}</span>}
        <input
          id={inputId}
          className="field-control"
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? hintId : undefined}
          {...props}
        />
        {suffix && <span className="input-affix">{suffix}</span>}
        {clearable && props.value && onClear && (
          <button type="button" className="input-clear" onClick={onClear} aria-label={`Clear ${label ?? 'input'}`}>
            ×
          </button>
        )}
      </span>
      {message && (
        <span id={hintId} className={error ? 'field-message field-error' : 'field-message'}>
          {message}
        </span>
      )}
    </div>
  )
}

export default Input
