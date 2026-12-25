import { BreadcrumbItem, Breadcrumbs } from '@joseebasanta/agentic-design-system'

interface Folder {
  id: string
  name: string
}

/**
 * The path to a folder, from data.
 * - Pass the folders from the top level to the open one.
 * - Only the open folder, the last one, has no link.
 * - Name the navigation after what it shows, because the page may have other breadcrumbs.
 */
export function FolderPath({ folders }: { folders: Folder[] }) {
  return (
    <Breadcrumbs divider="slash" aria-label="Folder path">
      {folders.map((folder, index) => (
        <BreadcrumbItem key={folder.id} href={index < folders.length - 1 ? `#folders/${folder.id}` : undefined}>
          {folder.name}
        </BreadcrumbItem>
      ))}
    </Breadcrumbs>
  )
}
