import { useEffect, useState } from 'react'
import { ImageUpload } from '@joseebasanta/agentic-design-system'

export type ProfilePhotoProps = {
  /** The photo that is saved now. */
  savedSrc?: string
  /** Sends the new photo, or `undefined` to remove it. Reject the promise when it fails. */
  onSave: (file: File | undefined) => Promise<void>
}

/**
 * A profile photo that is saved at once.
 * - People see the new photo while it uploads. When that fails, the old one comes back with a message.
 */
export function ProfilePhoto({ savedSrc, onSave }: ProfilePhotoProps) {
  const [src, setSrc] = useState(savedSrc)
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  // Frees the memory of a preview that is no longer shown.
  useEffect(() => () => { if (src?.startsWith('blob:')) URL.revokeObjectURL(src) }, [src])

  async function save(file: File | undefined) {
    setError(undefined)
    setSaving(true)
    try {
      const preview = file && URL.createObjectURL(file)
      if (preview) setSrc(preview)
      await onSave(file)
      if (!file) setSrc(undefined)
    } catch {
      if (file) setSrc(savedSrc)
      setError('The photo was not saved. Check your connection and try again.')
    }
    setSaving(false)
  }

  return (
    <ImageUpload label="Profile photo" description="PNG or JPEG, up to 5 MB." maxSize={5 * 1024 * 1024}
      src={src} loading={saving} error={error} onFileAdd={save} onRemove={() => save(undefined)}
      onFileReject={({ reason }) => setError(reason === 'size' ? 'The photo is larger than 5 MB. Choose a smaller one.' : 'Choose a PNG or JPEG photo.')} />
  )
}
