import { useEffect, useRef, type InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  description?: string
  error?: string
  indeterminate?: boolean
}

function Checkbox({
  label,
  description,
  error,
  indeterminate = false,
  className = '',
  id,
  ...props
}: Readonly<CheckboxProps>) {
  const inputRef = useRef<HTMLInputElement>(null)
  const inputId = id ?? props.name

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  return (
    <label className={`checkbox-control ${error ? 'has-error' : ''} ${className}`} htmlFor={inputId}>
      <input ref={inputRef} id={inputId} type="checkbox" aria-invalid={Boolean(error)} {...props} />
      <span className="checkbox-mark" aria-hidden="true" />
      <span className="checkbox-copy">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
        {error && <small className="field-error">{error}</small>}
      </span>
    </label>
  )
}

export default Checkbox
