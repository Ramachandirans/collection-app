import { useId, type TextareaHTMLAttributes } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  helperText?: string
  error?: string
  resize?: 'none' | 'vertical' | 'both'
}

function Textarea({
  label,
  helperText,
  error,
  resize = 'vertical',
  className = '',
  id,
  ...props
}: Readonly<TextareaProps>) {
  const generatedId = useId()
  const textareaId = id ?? props.name ?? generatedId
  const hintId = textareaId ? `${textareaId}-hint` : undefined
  const message = error ?? helperText

  return (
    <div className={`field ${className}`}>
      {label && (
        <label className="field-label" htmlFor={textareaId}>
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={`field-control textarea-control resize-${resize} ${error ? 'has-error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? hintId : undefined}
        {...props}
      />
      {message && (
        <span id={hintId} className={error ? 'field-message field-error' : 'field-message'}>
          {message}
        </span>
      )}
    </div>
  )
}

export default Textarea
