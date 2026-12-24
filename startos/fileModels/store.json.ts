import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

const shape = z.looseObject({
  password: z.string().optional().catch(undefined),
  // Registered on every start as the "startos" API token of the admin
  // account in SilverBullet's users.json (Bearer auth for /.fs, /.search, ...).
  apiToken: z.string().optional().catch(undefined),
  // Settings StartOS reconciles into SilverBullet's server.json on start.
  // Absent means the package default (all on).
  mcp: z.boolean().optional().catch(undefined),
  agentRuntime: z.boolean().optional().catch(undefined),
  semanticSearch: z.boolean().optional().catch(undefined),
})

export type Store = z.infer<typeof shape>

// Persisted at the root of the main volume (NOT inside the 'space' subpath that
// SilverBullet serves), so the generated secrets never appear as a note.
export const storeJson = FileHelper.json(
  { base: sdk.volumes.main, subpath: 'store.json' },
  shape,
)
