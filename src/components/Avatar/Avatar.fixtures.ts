import type { AvatarColor } from '@joseebasanta/agentic-design-system'

// Story data only. The pictures are simple drawings, not real people and not the Figma personas.
// Their background is transparent, so the avatar color shows, as in Figma's Illustration style.

function portrait(skin: string, hair: string, shirt: string, longHair = false) {
  const back = longHair ? `<path d="M20 78V34a20 20 0 0 1 40 0v44z" fill="${hair}"/>` : ''
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">${back}`
    + `<path d="M12 80c0-16 12-24 28-24s28 8 28 24z" fill="${shirt}"/><path d="M33 46h14v12a7 7 0 0 1-14 0z" fill="${skin}"/>`
    + `<circle cx="40" cy="35" r="15" fill="${skin}"/><path d="M24 35a16 16 0 0 1 32 0c-6 0-10-3-12-8-4 5-11 8-20 8z" fill="${hair}"/></svg>`,
  )}`
}

type Person = { name: string; photo: string; color: AvatarColor }

export const people: Person[] = [
  { name: 'James Brown', photo: portrait('#8d5a3b', '#2b1a12', '#e4632b'), color: 'gray' },
  { name: 'Sophia Williams', photo: portrait('#e6b08a', '#4a1f2b', '#3f8f7c', true), color: 'yellow' },
  { name: 'Arthur Taylor', photo: portrait('#f2c6a5', '#8a3b2a', '#335cff'), color: 'blue' },
  { name: 'Emma Wright', photo: portrait('#a9714b', '#26140f', '#e4632b', true), color: 'sky' },
  { name: 'Matthew Johnson', photo: portrait('#6f4430', '#1c1210', '#7d52f4'), color: 'purple' },
  { name: 'Laura Perez', photo: portrait('#dea27c', '#5b2c1c', '#fb3748', true), color: 'red' },
]

/** A company logo made for the stories. */
export const apexLogo = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><rect width="24" height="24" fill="#335cff"/><path d="M12 5l7 13h-4l-3-6-3 6H5z" fill="#fff"/></svg>',
)}`
