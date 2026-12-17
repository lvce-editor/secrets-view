import type { Secret } from '../Secret/Secret.ts'
import type { SecretsViewState } from '../SecretsViewState/SecretsViewState.ts'
import { getSecretValue } from '../GetSecretValue/GetSecretValue.ts'
import * as SecretsViewStrings from '../SecretsViewStrings/SecretsViewStrings.ts'

export const toggleReveal = async (state: SecretsViewState, index: number): Promise<SecretsViewState> => {
  const { deletedIndices, editingValues, editMode, revealedIndices, secrets, secretValues: oldSecretValues } = state
  const secret = secrets[index] as Secret | undefined
  if (!secret || deletedIndices.includes(index)) {
    return state
  }
  if (revealedIndices.includes(index)) {
    const secretValues = [...oldSecretValues]
    if (!editMode) {
      secretValues[index] = ''
    }
    return {
      ...state,
      revealedIndices: revealedIndices.filter((candidate) => candidate !== index),
      secretValues,
    }
  }
  try {
    const value = editMode ? editingValues[index] : await getSecretValue(secret)
    const secretValues = [...oldSecretValues]
    secretValues[index] = value
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand (HandleClick/CommandMap); moving to wrapAsyncCommand getState/updateState is a broader refactor
      ...state,
      errorMessage: '',
      revealedIndices: [...revealedIndices, index],
      secretValues,
    }
  } catch (error) {
    const message = error instanceof Error && error.message ? error.message : String(error)
    return {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- runs via wrapCommand (HandleClick/CommandMap); moving to wrapAsyncCommand getState/updateState is a broader refactor
      ...state,
      errorMessage: SecretsViewStrings.failedToRevealSecret(secret.extensionId, secret.key, message),
    }
  }
}
