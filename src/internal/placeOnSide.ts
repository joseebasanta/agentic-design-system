export type PanelSide = 'top' | 'bottom' | 'left' | 'right'

export interface SidePlacement {
  /** Side of the button, in reading direction. */
  side: 'top' | 'bottom' | 'start' | 'end'
  /** Along that side: which edges line up. Next to the button, `start` is the top. */
  align: 'start' | 'center' | 'end'
  /** Whether a tail points at the middle of the button. */
  tail: boolean
}

/** Space to the edge of the window. */
const edge = 8
/** From the corner of the panel to the middle of the tail, as in Figma, and the least the round corner allows. */
const tailInset = 40
const smallestInset = 24
/** A lower panel is not worth reading. It rather covers the button. */
const lowestPanel = 160

const opposite = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' } as const
const isVertical = (side: PanelSide) => side === 'top' || side === 'bottom'
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/**
 * Puts a fixed panel on one side of a button. Without room there, it tries the opposite side and
 * then the others, and never leaves the window. It writes the result on the panel:
 * `data-side`, `data-tail` when the tail has something to point at, `--ads-panel-tail`, the middle of the tail,
 * and `--ads-panel-room`, the height that `scroller`, the part that scrolls, may have.
 */
export function placeOnSide(panel: HTMLElement, scroller: HTMLElement, anchor: HTMLElement, placement: SidePlacement) {
  const button = anchor.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const ltr = getComputedStyle(anchor).direction !== 'rtl'
  const gap = placement.tail ? 12 : 10
  const width = panel.offsetWidth
  const fullHeight = panel.offsetHeight - scroller.clientHeight + scroller.scrollHeight

  const room = {
    top: button.top - gap - edge,
    bottom: clientHeight - button.bottom - gap - edge,
    left: button.left - gap - edge,
    right: clientWidth - button.right - gap - edge,
  }
  const wanted: PanelSide = placement.side === 'start' || placement.side === 'end'
    ? ((placement.side === 'end') === ltr ? 'right' : 'left')
    : placement.side
  const side = ([wanted, opposite[wanted], 'bottom', 'top', 'right', 'left'] as const)
    .find((option) => room[option] >= (isVertical(option) ? fullHeight : width))
    ?? (room.bottom >= room.top ? 'bottom' : 'top')
  const vertical = isVertical(side)
  const limit = vertical ? Math.max(room[side], lowestPanel) : clientHeight - 2 * edge
  const height = Math.min(fullHeight, limit)

  // Along the side of the button.
  const [from, to, size, space] = vertical
    ? [button.left, button.right, width, clientWidth]
    : [button.top, button.bottom, height, clientHeight]
  const middle = (from + to) / 2
  const mirrored = vertical && !ltr
  const atFirst = (placement.align === 'start') !== mirrored
  // The edges line up, unless the button is so narrow that the tail would sit on the round corner.
  const wish = placement.align === 'center'
    ? middle - size / 2
    : atFirst
      ? (placement.tail ? Math.min(from, middle - tailInset) : from)
      : (placement.tail ? Math.max(to, middle + tailInset) : to) - size
  const along = Math.round(clamp(wish, edge, Math.max(edge, space - size - edge)))
  const tail = Math.round(clamp(middle - along, smallestInset, size - smallestInset))

  // Away from the button.
  const away = side === 'bottom' ? button.bottom + gap
    : side === 'top' ? button.top - gap - height
      : side === 'right' ? button.right + gap : button.left - gap - width
  const across = Math.round(clamp(away, edge, vertical ? clientHeight - height - edge : clientWidth - width - edge))

  // Scrolled away, or no room at all: then a tail would point at something else.
  const pointsAtButton = Math.abs(across - away) < 1 && along + tail >= from - 1 && along + tail <= to + 1
  panel.style.left = `${vertical ? along : across}px`
  panel.style.top = `${vertical ? across : along}px`
  panel.style.setProperty('--ads-panel-tail', `${tail}px`)
  panel.style.setProperty('--ads-panel-room', `${limit}px`)
  panel.dataset.side = side
  panel.toggleAttribute('data-tail', placement.tail && pointsAtButton)
}
