import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem, Icon } from '@joseebasanta/agentic-design-system'

/**
 * What people can do with a post.
 * - Like turns on and off, so it has `aria-pressed`. Its label stays "Like" in both states.
 * - Comment and Share do something once, so they have none.
 */
export function PostActions({ onComment, onShare }: { onComment: () => void; onShare: () => void }) {
  const [liked, setLiked] = useState(false)

  return (
    <ButtonGroup aria-label="Post actions">
      <ButtonGroupItem aria-pressed={liked} onClick={() => setLiked(!liked)}
        leadingIcon={<Icon name={liked ? 'heart-3-fill' : 'heart-3-line'} />}>Like</ButtonGroupItem>
      <ButtonGroupItem leadingIcon={<Icon name="chat-3-line" />} onClick={onComment}>Comment</ButtonGroupItem>
      <ButtonGroupItem leadingIcon={<Icon name="share-forward-line" />} onClick={onShare}>Share</ButtonGroupItem>
    </ButtonGroup>
  )
}
