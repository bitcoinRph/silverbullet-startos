import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.object({
  password: z.string().optional().catch(undefined),
  // Administrator API token (SB_AUTH_TOKEN) for SilverBullet's HTTP API and
  // built-in MCP server. Used by AI agents for programmatic read/write access.
  apiToken: z.string().optional().catch(undefined),
})

// Persisted at the root of the main volume (NOT inside the 'space' subpath that
// SilverBullet serves), so the generated secrets never appear as a note.
export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: 'store.json' },
  shape,
)
