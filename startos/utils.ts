// Constants and helpers shared across the package codebase.

import type { Store } from './fileModels/store.json'
import type { ManagedSettings } from './provision'

// Port SilverBullet's web server listens on inside the container (SB_PORT).
export const uiPort = 3000
export const uiHostId = 'ui-multi'

// Loopback-only port for the short-lived server that runs a 2.x -> 3.x
// migration before the real daemon starts.
export const migrationPort = 3001

// Admin account StartOS provisions and whose password Get Credentials shows.
export const username = 'admin'

// Where SilverBullet's data folder (users.json, spaces.json, server.json and
// spaces/<id>/ with your Markdown) lives in the container, backed by the
// 'space' subpath of the main volume so store.json stays outside it.
export const spaceDir = '/data'
export const spaceSubpath = 'space'

// Upstream's default local embedding model (IBM Granite, 384-dim,
// multilingual): a one-time ~220 MB download, ~490 MB RAM while loaded, and
// unloaded after 5 idle minutes. Inference runs on this server only.
export const semanticModel = 'granite-embedding-97m-multilingual-r2'

export function managedSettings(store: Store | null): ManagedSettings {
  return {
    mcp: store?.mcp ?? true,
    runtimeApi: store?.agentRuntime ?? true,
    semanticModel: (store?.semanticSearch ?? true) ? semanticModel : null,
  }
}
