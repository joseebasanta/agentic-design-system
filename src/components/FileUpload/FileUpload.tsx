import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, ComponentPropsWithRef, CSSProperties, DragEvent, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { Avatar } from '../Avatar'
import { Button } from '../Button'
import { CompactButton } from '../CompactButton'
import { LinkButton } from '../LinkButton'
import { fileFormatIconDefaults, fileUploadCardDefaults, fileUploadDefaults, imageUploadDefaults } from './FileUpload.defaults'
import {
  fileFormatIconColors, fileFormatIconSizes, fileUploadCardStatuses,
  getFileFormatIconIssues, getFileUploadCardIssues, getFileUploadIssues, getImageUploadIssues,
} from './FileUpload.contract'
import { checkFiles, readDrop } from './FileUpload.files'
import type { FileRejection } from './FileUpload.files'
import './FileUpload.css'

/** uploading shows a spinner and the bar, success a green check, error a red border and "Try again". */
export type FileUploadCardStatus = 'uploading' | 'success' | 'error'
export type FileFormatIconColor = 'red' | 'orange' | 'yellow' | 'green' | 'sky' | 'blue' | 'purple' | 'pink' | 'gray'
/** Width and height in pixels. */
export type FileFormatIconSize = 40 | 32

type ManagedInputProps = 'type' | 'value' | 'defaultValue' | 'onChange' | 'name' | 'required' | 'size' | 'children' | 'className' | 'style'
  | 'aria-label' | 'aria-labelledby' | 'aria-invalid'

export interface FileUploadProps extends Omit<ComponentPropsWithRef<'input'>, ManagedInputProps> {
  /** What people can do here: "Choose a file or drag & drop it here." Also the name of the field. */
  label: string
  /** The formats and the size limit, in words: "PDF or PNG, up to 50 MB." Always write the limits that you set. */
  description?: string
  /**
   * Runs with the files that pass the limits, whether people chose or dropped them. Your code uploads
   * them. The field keeps nothing, so the same file can be chosen again.
   */
  onFilesAdd: (files: File[]) => void
  /**
   * Runs with the files that do not pass, and why: `type`, `size` or `count`. Set `error` here. When one
   * drop has both kinds, it runs after `onFilesAdd`.
   */
  onFilesReject?: (rejections: FileRejection[]) => void
  /**
   * Allowed formats, separated by commas: ".pdf, image/*". For a format like CSV, write the ending and
   * the type, ".csv, text/csv", because computers do not agree on the type.
   */
  accept?: string
  /** Largest size of one file, in bytes: `50 * 1024 * 1024`. */
  maxSize?: number
  /**
   * Lets people add more than one file at a time.
   * @default false
   */
  multiple?: boolean
  /** What went wrong and how to fix it: "photo.heic is not a PDF or PNG." Shown below the area. */
  error?: string
  /** Decorative picture at the top, instead of the cloud: `<FileFormatIcon format="csv" size={32} />`. */
  icon?: ReactNode
  /** Text that looks like a button. Without it: "Browse file", or "Browse files" with `multiple`. */
  browseLabel?: string
  /**
   * Nobody can add a file. Say why nearby.
   * @default false
   */
  disabled?: boolean
  /** Class for the root, which holds the area and the error. Native attributes and `ref` go to the input. */
  className?: string
  /** Style for the root. */
  style?: CSSProperties
}

export interface FileUploadCardProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** File name with its extension: "my-cv.pdf". */
  children: string
  /** How the upload is going. Leave it out for a file that is already there. */
  status?: FileUploadCardStatus
  /** Percentage that is done, from 0 to 100. Shows a bar while `status` is `uploading`. Leave it out when you do not know. */
  progress?: number
  /** The size, or how much is done: "60 KB of 120 KB". */
  description?: string
  /**
   * The status in words. Without it: "Uploading…", "Completed" or "Failed". Say more when you can: "No connection".
   */
  statusLabel?: string
  /** Stops the upload or removes the file. Adds a button at the end: a cross while uploading, then a bin. */
  onRemove?: () => void
  /** Full name of that button. Without it: "Cancel upload of my-cv.pdf" or "Remove my-cv.pdf". */
  removeLabel?: string
  /** Uploads the file again. Adds a "Try again" link when `status` is `error`. */
  onRetry?: () => void
  /**
   * Text of that link.
   * @default 'Try again'
   */
  retryLabel?: string
  /** Picture instead of the format icon, such as a small preview. Hidden from screen readers. */
  media?: ReactNode
}

export interface FileFormatIconProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color'> {
  /** Up to 4 letters: "pdf". Longer ones show "FILE". */
  format: string
  /** Color of the label. Without it, the usual one for the format: PDF is red, DOCX blue, XLSX green. */
  color?: FileFormatIconColor
  /**
   * Width and height in pixels.
   * @default 40
   */
  size?: FileFormatIconSize
}

export interface ImageUploadProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role' | 'aria-label' | 'aria-labelledby'> {
  /** Which image it is: "Profile photo". Also the name of the group. */
  label: string
  /** The limits, in words: "PNG or JPEG, at least 400 × 400 px." */
  description?: string
  /** Address of the image. With it, people can change or remove it. For a new file, use `URL.createObjectURL(file)`. */
  src?: string
  /** Runs with the image that people chose. Your code uploads it and sets `src`. */
  onFileAdd: (file: File) => void
  /** Runs with an image that does not pass the limits, and why: `type` or `size`. Set `error` here. */
  onFileReject?: (rejection: FileRejection) => void
  /** Removes the image. Adds a button while there is a `src`. */
  onRemove?: () => void
  /**
   * Allowed formats, separated by commas.
   * @default 'image/png, image/jpeg'
   */
  accept?: string
  /** Largest size, in bytes: `5 * 1024 * 1024`. */
  maxSize?: number
  /** What went wrong and how to fix it: "The image is too large. Choose one under 5 MB." */
  error?: string
  /**
   * What shows without an image: a person, or a building for a company.
   * @default 'person'
   */
  fallback?: 'person' | 'company'
  /**
   * Only the image, at 56 px, and the buttons. Screen readers still say the `label`.
   * @default false
   */
  compact?: boolean
  /**
   * True while your code sends the image.
   * @default false
   */
  loading?: boolean
  /**
   * Nobody can change the image.
   * @default false
   */
  disabled?: boolean
  /**
   * Text of the button without an image.
   * @default 'Upload'
   */
  uploadLabel?: string
  /**
   * Text of the button with an image.
   * @default 'Change'
   */
  changeLabel?: string
  /**
   * Text of the button that removes it.
   * @default 'Remove'
   */
  removeLabel?: string
}

/** Always there, so screen readers say the text when it appears. */
function ErrorMessage({ id, children }: { id: string; children?: string }) {
  return (
    <div role="alert" className="ads-file-upload__alert">
      {children && (
        <p id={id} className="ads-type-paragraph-xs ads-file-upload__error">
          <Icon name="error-warning-fill" size={16} className="ads-file-upload__error-icon" />
          <span>{children}</span>
        </p>
      )}
    </div>
  )
}

/**
 * An area where people choose files or drop them. It checks the format and the size, and gives the
 * files to your code. Show each file with a FileUploadCard below it.
 *
 * Use ImageUpload for one profile photo or logo.
 * @example
 * ```tsx
 * import { FileUpload } from '@joseebasanta/agentic-design-system'
 *
 * <FileUpload label="Choose a file or drag & drop it here." description="PDF, up to 50 MB."
 *   accept=".pdf" maxSize={50 * 1024 * 1024} error={error}
 *   onFilesAdd={(files) => { setError(undefined); upload(files) }}
 *   onFilesReject={([{ file }]) => setError(`${file.name} is not a PDF under 50 MB.`)} />
 * ```
 */
export function FileUpload(props: FileUploadProps) {
  const {
    label, description, onFilesAdd, onFilesReject, accept, maxSize, multiple = fileUploadDefaults.multiple, error, icon,
    browseLabel = multiple ? 'Browse files' : 'Browse file', disabled = fileUploadDefaults.disabled, className, style,
    id: requestedId, 'aria-describedby': describedBy, ...rest
  } = props
  devWarn('FileUpload', getFileUploadIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.name
  delete attributes.required

  const generatedId = useId()
  const id = requestedId ?? generatedId
  const [dragging, setDragging] = useState(false)

  function add(files: File[], folders?: Set<File>) {
    const { added, rejected } = checkFiles(files, { accept, maxSize, multiple }, folders)
    if (added.length > 0) onFilesAdd?.(added)
    if (rejected.length > 0) onFilesReject?.(rejected)
  }

  function drag(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return
    // Also when disabled: otherwise the browser leaves the page to open the file.
    event.preventDefault()
    event.dataTransfer.dropEffect = disabled ? 'none' : 'copy'
    setDragging(!disabled)
  }

  function drop(event: DragEvent) {
    if (!event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    setDragging(false)
    const { files, folders } = readDrop(event.dataTransfer)
    if (!disabled) add(files, folders)
  }

  return (
    <div className={cx('ads-file-upload', className)} style={style}>
      <div className={cx('ads-file-upload__area', error && 'ads-file-upload__area--invalid', dragging && 'ads-file-upload__area--dragging', disabled && 'ads-file-upload__area--disabled')}
        onDragEnter={drag} onDragOver={drag} onDragLeave={() => setDragging(false)} onDrop={drop}>
        <span aria-hidden="true" className="ads-file-upload__icon">{icon ?? <Icon name="upload-cloud-2-line" size={24} />}</span>
        <div className="ads-file-upload__text">
          <label id={`${id}-label`} htmlFor={id} className="ads-type-label-sm ads-file-upload__label">{label}</label>
          {description && <span id={`${id}-description`} className="ads-type-paragraph-xs ads-file-upload__description">{description}</span>}
        </div>
        {/* Only a look. The field below covers the whole area, and its name includes this text. */}
        <span id={`${id}-browse`} aria-hidden="true" className="ads-type-label-sm ads-file-upload__browse">{browseLabel}</span>
        <input title="" {...attributes} id={id} type="file" className="ads-file-upload__input" accept={accept} multiple={multiple} disabled={disabled}
          aria-labelledby={`${id}-label ${id}-browse`} aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const files = [...event.target.files ?? []]
            // Empty again, so choosing the same file after a failure still runs.
            event.target.value = ''
            add(files)
          }} />
      </div>
      <ErrorMessage id={`${id}-error`}>{error}</ErrorMessage>
    </div>
  )
}

const statusLook = {
  uploading: { icon: 'loader-2-fill', label: 'Uploading…' },
  success: { icon: 'select-box-circle-fill', label: 'Completed' },
  error: { icon: 'error-warning-fill', label: 'Failed' },
} as const

/**
 * One file: its name, its size and how the upload is going.
 * @example
 * ```tsx
 * import { FileUploadCard } from '@joseebasanta/agentic-design-system'
 *
 * <FileUploadCard status="uploading" progress={50} description="60 KB of 120 KB" onRemove={cancel}>my-cv.pdf</FileUploadCard>
 * <FileUploadCard status="error" statusLabel="No connection" onRetry={retry} onRemove={remove}>my-cv.pdf</FileUploadCard>
 * ```
 */
export function FileUploadCard(props: FileUploadCardProps) {
  const {
    children, status: requestedStatus, progress, description, statusLabel, onRemove, removeLabel, onRetry,
    retryLabel = fileUploadCardDefaults.retryLabel, media, className, ...attributes
  } = props
  devWarn('FileUploadCard', getFileUploadCardIssues(props))
  const status = fileUploadCardStatuses.find((option) => option === requestedStatus)
  const look = status && statusLook[status]
  const uploading = status === 'uploading'

  const remove = useRef<HTMLButtonElement>(null)
  const retried = useRef(false)
  useLayoutEffect(() => {
    // "Try again" is gone, so the focus would be lost.
    if (retried.current && status !== 'error' && document.activeElement === document.body) remove.current?.focus()
    retried.current = false
  }, [status])

  return (
    <div {...attributes} className={cx('ads-file-upload-card', status === 'error' && 'ads-file-upload-card--error', className)}>
      <div className="ads-file-upload-card__row">
        <span aria-hidden="true" className="ads-file-upload-card__media">{media ?? <FileFormatIcon format={formatOf(children)} />}</span>
        <div className="ads-file-upload-card__text">
          <span className="ads-type-label-sm ads-file-upload-card__name">{children}</span>
          {(description || look) && (
            <div className="ads-type-paragraph-xs ads-file-upload-card__details">
              {description && <span>{description}</span>}
              {description && look && <span aria-hidden="true">∙</span>}
              {/* Screen readers say when it changes, and for which file. */}
              <span role="status" className="ads-file-upload-card__status">
                {look && <>
                  <Icon name={look.icon} size={16} className={`ads-file-upload-card__status-icon ads-file-upload-card__status-icon--${status}`} />
                  <span><span className="ads-file-upload__visually-hidden">{children}: </span>{statusLabel ?? look.label}</span>
                </>}
              </span>
            </div>
          )}
          {status === 'error' && onRetry && (
            <LinkButton appearance="error" className="ads-file-upload-card__retry" aria-label={`${retryLabel}: ${children}`}
              onClick={() => { retried.current = true; onRetry() }}>{retryLabel}</LinkButton>
          )}
        </div>
        {onRemove && (
          <CompactButton ref={remove} icon={<Icon name={uploading ? 'close-line' : 'delete-bin-line'} />}
            aria-label={removeLabel ?? (uploading ? `Cancel upload of ${children}` : `Remove ${children}`)} onClick={() => onRemove()} />
        )}
      </div>
      {uploading && progress !== undefined && <Progress value={progress} label={children} />}
    </div>
  )
}

function Progress({ value, label }: { value: number; label: string }) {
  const percent = Math.round(Math.min(100, Math.max(0, Number(value) || 0)))
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="ads-file-upload-card__progress">
      <div className="ads-file-upload-card__bar" style={{ inlineSize: `${percent}%` }} />
    </div>
  )
}

const formats: Record<Exclude<FileFormatIconColor, 'gray'>, string> = {
  red: 'pdf',
  blue: 'doc docx odt rtf',
  green: 'csv xls xlsx ods',
  orange: 'ppt pptx odp key',
  purple: 'avif gif heic jpeg jpg png svg webp',
  pink: 'avi mkv mov mp4 webm',
  sky: 'aac flac m4a mp3 ogg wav',
  yellow: '7z gz rar tar zip',
}
const formatColors = new Map(Object.entries(formats).flatMap(([color, names]) => names.split(' ').map((name) => [name, color as FileFormatIconColor])))

/** "my-cv.pdf" gives "pdf". A name without an ending gives "file". */
function formatOf(name: unknown) {
  return (typeof name === 'string' && /[^.]\.([\p{L}\p{N}]{1,4})$/u.exec(name.trim())?.[1]) || 'file'
}

/** The page and its folded corner, from Figma. */
const pages = {
  40: { page: 'M6 40H26C29.3137 40 32 37.3137 32 34V15.4853C32 13.894 31.3679 12.3679 30.2426 11.2426L20.7574 1.75736C19.6321 0.632142 18.106 0 16.5147 0H6C2.68629 0 0 2.68629 0 6V34C0 37.3137 2.68629 40 6 40Z', place: 'translate(4.75 0.75) scale(0.953 0.9625)', fold: 'M0.75 0V8C0.75 10.2091 2.54086 12 4.75 12H12.75', foldPlace: 'translate(22.25 1)', stroke: 1.5 },
  32: { page: 'M4.8 32H21.2C23.851 32 26 29.851 26 27.2V12.4101C26 11.1241 25.484 9.89196 24.5677 8.98974L16.8387 1.37968C15.9408 0.495552 14.7312 0 13.471 0H4.8C2.14903 0 0 2.14903 0 4.8V27.2C0 29.851 2.14903 32 4.8 32Z', place: 'translate(3.6 0.6) scale(0.954 0.9625)', fold: 'M0.6 0V6.8C0.6 8.56731 2.03269 10 3.8 10H10.6', foldPlace: 'translate(17.4 1)', stroke: 1.2 },
} as const

/**
 * A page with the format of a file. It is a picture: hidden from screen readers unless it has an
 * `aria-label`, because the file name next to it already says the format.
 * @example
 * ```tsx
 * import { FileFormatIcon } from '@joseebasanta/agentic-design-system'
 *
 * <FileFormatIcon format="pdf" /> report.pdf
 * ```
 */
export function FileFormatIcon(props: FileFormatIconProps) {
  const { format, color, size, className, 'aria-label': label, ...attributes } = props
  devWarn('FileFormatIcon', getFileFormatIconIssues(props))
  const given = typeof format === 'string' ? format.trim().replace(/^\./, '').toLowerCase() : ''
  const name = given && given.length <= 4 ? given : 'file'
  const tone = fileFormatIconColors.find((option) => option === color) ?? formatColors.get(name) ?? 'gray'
  const pixels = fileFormatIconSizes.find((option) => option === size) ?? fileFormatIconDefaults.size
  const { page, place, fold, foldPlace, stroke } = pages[pixels]
  return (
    <span {...attributes} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      className={cx('ads-file-format-icon', `ads-file-format-icon--${pixels}`, `ads-file-format-icon--${tone}`, className)}>
      <svg aria-hidden="true" viewBox={`0 0 ${pixels} ${pixels}`} width={pixels} height={pixels} className="ads-file-format-icon__page" strokeWidth={stroke}>
        <path d={page} transform={place} />
        <path d={fold} transform={foldPlace} className="ads-file-format-icon__fold" />
      </svg>
      <span aria-hidden="true" className="ads-type-subheading-2xs ads-file-format-icon__format">{name}</span>
    </span>
  )
}

/** Two buildings, from Figma. */
function Company() {
  const windows = [[9, 20], [9, 27], [9, 34], ...[12.2142, 19.2144, 26.2144, 33.2144].flatMap((y) => [[19, y], [26, y]])]
  return (
    <svg viewBox="0 0 40 40" className="ads-image-upload__company" aria-hidden="true">
      <rect x="5" y="15.7858" width="19" height="39" rx="2" fillOpacity="0.48" />
      <rect x="15" y="8" width="19" height="39" rx="2" fillOpacity="0.8" />
      {windows.map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width="4" height="4" rx="0.5" className="ads-image-upload__window" />)}
    </svg>
  )
}

/**
 * One round image, such as a profile photo or a company logo, with buttons to upload, change and
 * remove it. Use FileUpload for documents or several files.
 * @example
 * ```tsx
 * import { ImageUpload } from '@joseebasanta/agentic-design-system'
 *
 * <ImageUpload label="Profile photo" description="PNG or JPEG, up to 5 MB." maxSize={5 * 1024 * 1024}
 *   src={photo} error={error} onRemove={() => setPhoto(undefined)}
 *   onFileAdd={(file) => { setError(undefined); setPhoto(URL.createObjectURL(file)) }}
 *   onFileReject={() => setError('Choose a PNG or JPEG under 5 MB.')} />
 * ```
 */
export function ImageUpload(props: ImageUploadProps) {
  const {
    label, description, src, onFileAdd, onFileReject, onRemove, accept = imageUploadDefaults.accept, maxSize, error,
    fallback = imageUploadDefaults.fallback, compact = imageUploadDefaults.compact, loading = imageUploadDefaults.loading,
    disabled = imageUploadDefaults.disabled, uploadLabel = imageUploadDefaults.uploadLabel, changeLabel = imageUploadDefaults.changeLabel,
    removeLabel = imageUploadDefaults.removeLabel, className, 'aria-describedby': describedBy, ...attributes
  } = props
  devWarn('ImageUpload', getImageUploadIssues(props))
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const size = compact ? 56 : 64
  const details = [describedBy, !compact && description && `${id}-description`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  return (
    <div {...attributes} role="group" aria-labelledby={`${id}-label`} className={cx('ads-image-upload', compact && 'ads-image-upload--compact', className)}>
      {!src && fallback === 'company' ? <span className="ads-image-upload__empty"><Company /></span> : <Avatar aria-hidden name={label} fallback="icon" size={size} src={src} />}
      <div className="ads-image-upload__content">
        <div className={compact ? 'ads-file-upload__visually-hidden' : 'ads-image-upload__text'}>
          <span id={`${id}-label`} className="ads-type-label-md ads-image-upload__label">{label}</span>
          {!compact && description && <span id={`${id}-description`} className="ads-type-paragraph-sm ads-image-upload__description">{description}</span>}
        </div>
        <div className="ads-image-upload__actions">
          {src && onRemove && <Button key="remove" className="ads-image-upload__remove" size="x-small" appearance="error" visualStyle="stroke" disabled={disabled || loading} onClick={() => {
            // This button goes away, and the other one stays.
            input.current?.parentElement?.querySelector<HTMLElement>('.ads-image-upload__choose')?.focus()
            onRemove()
          }}>{removeLabel}</Button>}
          <Button key="choose" size="x-small" appearance="neutral" visualStyle="stroke" className="ads-image-upload__choose" disabled={disabled} loading={loading}
            aria-describedby={details} onClick={() => input.current?.click()}>{src ? changeLabel : uploadLabel}</Button>
          {/* The button opens it. Hidden, so it is not a second stop for the keyboard. */}
          <input ref={input} type="file" hidden accept={accept} disabled={disabled} aria-label={label} onChange={(event) => {
            const files = [...event.target.files ?? []]
            event.target.value = ''
            const { added: [file], rejected: [rejection] } = checkFiles(files, { accept, maxSize })
            if (file) onFileAdd?.(file)
            else if (rejection) onFileReject?.(rejection)
          }} />
        </div>
        <ErrorMessage id={`${id}-error`}>{error}</ErrorMessage>
      </div>
    </div>
  )
}
