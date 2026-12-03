import { EventExpression } from '@lvce-editor/constants'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'

export interface RenderedEventListener {
  readonly name: number
  readonly params: readonly (number | string)[]
}

export const renderEventListeners = (): readonly RenderedEventListener[] => [
  {
    name: DomEventListenerFunctions.HandleClick,
    params: ['handleClick', EventExpression.TargetName],
  },
  {
    name: DomEventListenerFunctions.HandleInput,
    params: ['handleInput', EventExpression.TargetName, EventExpression.TargetValue],
  },
]
