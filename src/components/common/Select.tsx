import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'

export interface SelectOption {
  value: string
  label: string
}

export interface SelectChangeEvent {
  target: { value: string }
  currentTarget: { value: string }
}

interface SelectProps {
  label?: string
  placeholder?: string
  options: SelectOption[]
  helperText?: string
  error?: string
  className?: string
  id?: string
  name?: string
  value?: string
  defaultValue?: string
  disabled?: boolean
  required?: boolean
  searchable?: boolean
  'aria-label'?: string
  onChange?: (event: SelectChangeEvent) => void
}

function Select({
  label,
  placeholder,
  options,
  helperText,
  error,
  className = '',
  id,
  name,
  value,
  defaultValue,
  disabled = false,
  required = false,
  searchable,
  onChange,
  'aria-label': ariaLabel,
}: Readonly<SelectProps>) {
  const generatedId = useId()
  const selectId = id ?? name ?? ariaLabel?.toLowerCase().replaceAll(' ', '-') ?? generatedId
  const listboxId = `${selectId}-listbox`
  const searchId = `${selectId}-search`
  const hintId = `${selectId}-hint`
  const message = error ?? helperText
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue ?? '')
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const currentValue = value ?? uncontrolledValue
  const selectedOption = options.find((option) => option.value === currentValue)
  const isSearchable = searchable ?? options.length > 8
  const visibleOptions = useMemo(() => {
    const query = search.trim().toLowerCase()
    return query ? options.filter((option) => option.label.toLowerCase().includes(query)) : options
  }, [options, search])
  const safeActiveIndex = Math.min(activeIndex, Math.max(visibleOptions.length - 1, 0))

  useEffect(() => {
    if (!isOpen) return
    if (isSearchable) searchRef.current?.focus()
    else optionRefs.current[safeActiveIndex]?.focus()
  }, [isOpen, isSearchable, safeActiveIndex])

  useEffect(() => {
    if (!isOpen) return
    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [isOpen])

  function openMenu(direction: 'next' | 'previous' = 'next') {
    const selectedIndex = visibleOptions.findIndex((option) => option.value === currentValue)
    let nextIndex = selectedIndex
    if (nextIndex < 0) nextIndex = direction === 'previous' ? visibleOptions.length - 1 : 0
    setActiveIndex(Math.max(0, nextIndex))
    setSearch('')
    setIsOpen(true)
  }

  function closeMenu(returnFocus: boolean) {
    setIsOpen(false)
    setSearch('')
    if (returnFocus) triggerRef.current?.focus()
  }

  function selectOption(option: SelectOption) {
    if (value === undefined) setUncontrolledValue(option.value)
    onChange?.({ target: { value: option.value }, currentTarget: { value: option.value } })
    closeMenu(true)
  }

  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      closeMenu(true)
      return
    }
    if (
      !isOpen &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ')
    ) {
      event.preventDefault()
      openMenu(event.key === 'ArrowUp' ? 'previous' : 'next')
    }
    if (isOpen && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      const option = visibleOptions[safeActiveIndex]
      if (option) selectOption(option)
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLInputElement | HTMLButtonElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      closeMenu(true)
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const option = visibleOptions[safeActiveIndex]
      if (option) selectOption(option)
      return
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    if (visibleOptions.length === 0) return
    const direction = event.key === 'ArrowDown' ? 1 : -1
    const nextIndex = (safeActiveIndex + direction + visibleOptions.length) % visibleOptions.length
    setActiveIndex(nextIndex)
    optionRefs.current[nextIndex]?.focus()
  }

  return (
    <div
      className={`field ${className}`}
      ref={rootRef}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !rootRef.current?.contains(event.relatedTarget)) setIsOpen(false)
      }}
    >
      {label && (
        <label className="field-label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <div className={`select-custom ${isOpen ? 'is-open' : ''}`}>
        <button
          id={selectId}
          ref={triggerRef}
          className={`select-trigger ${error ? 'has-error' : ''} ${selectedOption ? '' : 'is-placeholder'}`}
          type="button"
          role="combobox"
          aria-label={ariaLabel}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-invalid={Boolean(error)}
          aria-required={required || undefined}
          aria-describedby={message ? hintId : undefined}
          disabled={disabled}
          onClick={() => (isOpen ? closeMenu(false) : openMenu())}
          onKeyDown={handleTriggerKeyDown}
        >
          <span className={/^-?\d+(\.\d+)?$/.test(currentValue) ? 'numeric' : ''}>
            {selectedOption?.label ?? placeholder ?? 'Select an option'}
          </span>
          <span className="select-chevron" aria-hidden="true" />
        </button>
        <input type="hidden" name={name} value={currentValue} />
        <div id={listboxId} className="select-popover" aria-hidden={!isOpen}>
          {isSearchable && (
            <div className="select-search-wrap">
              <input
                ref={searchRef}
                id={searchId}
                className="select-search-input"
                type="search"
                value={search}
                placeholder="Search options"
                aria-label={`Search ${label ?? ariaLabel ?? 'options'}`}
                tabIndex={isOpen ? 0 : -1}
                onKeyDown={handleMenuKeyDown}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setActiveIndex(0)
                }}
              />
            </div>
          )}
          <ul className="select-option-list" role="menu" aria-label={label ?? ariaLabel ?? 'Options'}>
            {visibleOptions.length ? (
              visibleOptions.map((option, index) => (
                <li key={option.value}>
                  <button
                    ref={(element) => {
                      optionRefs.current[index] = element
                    }}
                    id={`${selectId}-option-${index}`}
                    className={`select-option ${option.value === currentValue ? 'is-selected' : ''} ${index === safeActiveIndex ? 'is-active' : ''}`}
                    type="button"
                    role="menuitemradio"
                    aria-checked={option.value === currentValue}
                    tabIndex={isOpen ? 0 : -1}
                    onKeyDown={handleMenuKeyDown}
                    onFocus={() => setActiveIndex(index)}
                    onClick={() => selectOption(option)}
                  >
                    <span>{option.label}</span>
                    <span className="select-option-check" aria-hidden="true">
                      ✓
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="select-empty">No matching options</li>
            )}
          </ul>
        </div>
      </div>
      {message && (
        <span id={hintId} className={error ? 'field-message field-error' : 'field-message'}>
          {message}
        </span>
      )}
    </div>
  )
}

export default Select
