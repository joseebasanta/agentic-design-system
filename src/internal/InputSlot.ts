import { createContext } from 'react'

/** What a TextInput tells the select inside it, so both always match. */
export interface InputSlotValue {
  size: 'medium' | 'small' | 'x-small'
  disabled: boolean
  /** The side of the field it is on. */
  side: 'start' | 'end'
}

export const InputSlot = createContext<InputSlotValue | undefined>(undefined)
