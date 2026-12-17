import type { Secret } from '../Secret/Secret.ts'
import type { SecretsViewState } from '../SecretsViewState/SecretsViewState.ts'
import { getSecretValue } from '../GetSecretValue/GetSecretValue.ts'
import * as RendererProcess from '../RendererProcess/RendererProcess.ts'
import * as SecretsViewStrings from '../SecretsViewStrings/SecretsViewStrings.ts'

export const copySecret = async (state: SecretsViewState, index: number): Promise<SecretsViewState> => {
  const { deletedIndices, editMode, revealedIndices, secrets, secretValues } = state
  const secret = secrets[index] as Secret | undefined
  if (!secret || deletedIndices.includes(index)) {
    return state
  }
  try {
    const value = editMode || revealedIndices.includes(index) ? secretValues[index] : await getSecretValue(secret)
    await RendererProcess.invoke('ClipBoard.writeText', value)
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand (HandleClick/CommandMap); moving to wrapAsyncCommand getState/updateState is a broader refactor
      ...state,
      errorMessage: '',
    }
  } catch (error) {
    const message = error instanceof Error && error.message ? error.message : String(error)
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand (HandleClick/CommandMap); moving to wrapAsyncCommand getState/updateState is a broader refactor
      ...state,
      errorMessage: SecretsViewStrings.failedToCopySecret(secret.extensionId, secret.key, message),
    }
  }
}
