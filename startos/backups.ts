import { sdk } from './sdk'

// Back up notes, accounts and settings, not what SilverBullet rebuilds or
// re-downloads on its own: search indexes, the embedding model (~220 MB) and
// the headless browser profile. Restores stay complete and much faster.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main').setBackupOptions({
    exclude: [
      '/space/search/indexes/',
      '/space/search/models/',
      '/space/.chrome-data/',
    ],
  }),
)
