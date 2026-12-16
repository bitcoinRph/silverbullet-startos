import { sdk } from '../sdk'
import { configureAgents } from './configureAgents'
import { getCredentials } from './getCredentials'

export const actions = sdk.Actions.of()
  .addAction(getCredentials)
  .addAction(configureAgents)
