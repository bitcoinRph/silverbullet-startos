import { mkdir } from 'node:fs/promises'
import { connect } from 'node:net'
import { sdk } from './sdk'
import {
  applyServerSettings,
  dataState,
  ensureApiToken,
  ManagedSettings,
  runMigration,
  setupArgs,
} from './provision'
import { migrationPort, spaceDir, spaceSubpath, username } from './utils'

type AppSub = Awaited<ReturnType<typeof sdk.SubContainer.of>>

const portOpen = (port: number) =>
  new Promise<boolean>((resolve) => {
    const s = connect(port, '127.0.0.1')
    s.once('connect', () => (s.destroy(), resolve(true)))
    s.once('error', () => resolve(false))
  })

// Runs upstream's migration on a loopback-only server, and never lets the real
// daemon start while that server could still be writing to the folder.
async function migrate(appSub: AppSub, password: string, apiToken?: string) {
  if (await portOpen(migrationPort))
    throw new Error(`Port ${migrationPort} is busy; cannot migrate safely`)
  const child = await appSub.spawn(['/silverbullet', spaceDir], {
    env: {
      SB_HOSTNAME: '127.0.0.1',
      SB_PORT: String(migrationPort),
      SB_UPDATE_CHECK: '0',
      SB_USER: `${username}:${password}`,
      ...(apiToken ? { SB_AUTH_TOKEN: apiToken } : {}),
    },
    stdio: 'inherit',
  })
  try {
    await runMigration(`http://127.0.0.1:${migrationPort}`, username, password)
  } finally {
    child.kill('SIGTERM')
    for (let i = 0; i < 100 && (await portOpen(migrationPort)); i++) {
      if (i === 50) child.kill('SIGKILL')
      await new Promise((r) => setTimeout(r, 100))
    }
    if (await portOpen(migrationPort))
      throw new Error('Migration server did not stop; refusing to start twice')
  }
}

// Brings the data folder to a configured multi-space state (fresh install,
// 2.x upgrade, or an interrupted migration), then reconciles the API token and
// the settings StartOS manages. Returns the account that owns the API token.
export async function prepareSpace(
  appSub: AppSub,
  password: string,
  apiToken: string | undefined,
  settings: ManagedSettings,
): Promise<string | null> {
  const dir = sdk.volumes.main.subpath(spaceSubpath)
  await mkdir(dir, { recursive: true })

  const state = await dataState(dir)
  if (state === 'setup' || state === 'setup-keep-spaces') {
    console.info(`Provisioning SilverBullet (${state})`)
    await appSub.execFail([
      '/silverbullet',
      ...setupArgs(spaceDir, state, username, password),
    ])
  } else if (state === 'migrate') {
    console.info('Migrating SilverBullet 2.x space to 3.x')
    await migrate(appSub, password, apiToken)
  }
  if (state !== 'ready') {
    // setup/migration ran as root; the entrypoint runs the server as the
    // folder's owner, so hand the new files back to it.
    await appSub.execFail([
      'sh',
      '-c',
      'o=$(stat -c %u:%g "$1"); [ "$o" = 0:0 ] || chown -R "$o" "$1"',
      'sh',
      spaceDir,
    ])
  }

  const owner = apiToken ? await ensureApiToken(dir, username, apiToken) : null
  await applyServerSettings(dir, settings)
  return owner
}
