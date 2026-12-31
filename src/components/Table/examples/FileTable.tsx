import { useRef, useState } from 'react'
import {
  Avatar, Button, FileFormatIcon, Icon, IconButton, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow,
} from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type SharedFile = {
  id: string
  name: string
  format: string
  size: string
  owner: { name: string; email: string; photo?: string; color?: AvatarColor }
  updated: string
}

export type FileTableProps = {
  files: SharedFile[]
  onDelete: (ids: string[]) => void
  onRename: (id: string) => void
}

/**
 * Files that people select to delete several at once.
 * - The text above says how many are selected, also to screen readers.
 * - The button that deletes goes away with the last file, so the focus moves to that text.
 */
export function FileTable({ files, onDelete, onRename }: FileTableProps) {
  const [selected, setSelected] = useState<string[]>([])
  const status = useRef<HTMLParagraphElement>(null)

  function remove(ids: string[]) {
    onDelete(ids)
    setSelected(selected.filter((id) => !ids.includes(id)))
    status.current?.focus()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--ads-spacing-12)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ads-spacing-12)', minBlockSize: 36 }}>
        <p ref={status} role="status" tabIndex={-1} className="ads-type-paragraph-sm" style={{ margin: 0, marginInlineEnd: 'auto', color: 'var(--ads-color-text-sub-600)' }}>
          {files.length === 0 ? 'No files yet. Upload one to share it.' : `${selected.length} of ${files.length} files selected`}
        </p>
        {selected.length > 0 && (
          <Button size="small" appearance="error" visualStyle="stroke" leadingIcon={<Icon name="delete-bin-line" size={20} />} onClick={() => remove(selected)}>
            {selected.length === 1 ? 'Delete 1 file' : `Delete ${selected.length} files`}
          </Button>
        )}
      </div>
      <Table aria-label="Shared files" minWidth={760} selectedRows={selected} onSelectedRowsChange={setSelected} selectAllLabel="Select all files">
        <TableHeader disabled={files.length === 0}>
          <TableHeaderCell width="34%">File name</TableHeaderCell>
          <TableHeaderCell width="32%">Uploaded by</TableHeaderCell>
          <TableHeaderCell>Last updated</TableHeaderCell>
          <TableHeaderCell labelHidden>Actions</TableHeaderCell>
        </TableHeader>
        <TableBody>
          {files.map(({ id, name, format, size, owner, updated }) => (
            <TableRow key={id} value={id}>
              <TableCell rowHeader media={<FileFormatIcon format={format} size={32} />} description={size}>{name}</TableCell>
              <TableCell media={<Avatar name={owner.name} src={owner.photo} color={owner.color} size={40} />} description={owner.email}>{owner.name}</TableCell>
              <TableCell priority="passive">{updated}</TableCell>
              <TableCell actions={(
                <>
                  <IconButton size="x-small" appearance="neutral" visualStyle="ghost" icon={<Icon name="delete-bin-line" size={20} />} aria-label={`Delete ${name}`} onClick={() => remove([id])} />
                  <IconButton size="x-small" appearance="neutral" visualStyle="ghost" icon={<Icon name="pencil-line" size={20} />} aria-label={`Rename ${name}`} onClick={() => onRename(id)} />
                </>
              )} />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
