import { useState, type DragEvent } from 'react'

type DropZoneProps = {
  label: string
  multiple: boolean
  onFiles: (files: File[]) => void
  actionLabel?: string
  disabled?: boolean
  onSelect?: () => void
}

export function DropZone({
  label,
  multiple,
  onFiles,
  actionLabel,
  disabled = false,
  onSelect,
}: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false)

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()

    if (!disabled) {
      setIsDragging(true)
    }
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return
    }

    setIsDragging(false)
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)

    if (disabled) {
      return
    }

    const droppedFiles = Array.from(event.dataTransfer.files)
    onFiles(multiple ? droppedFiles : droppedFiles.slice(0, 1))
  }

  return (
    <div
      aria-disabled={disabled}
      className={`drop-zone${isDragging ? ' is-dragging' : ''}${disabled ? ' is-disabled' : ''}`}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <span>{label}</span>
      {onSelect ? (
        <button disabled={disabled} onClick={onSelect} type="button">
          {actionLabel ?? 'Choose files'}
        </button>
      ) : null}
    </div>
  )
}
