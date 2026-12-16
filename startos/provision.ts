// SilverBullet 3 has no single-space mode: a data folder must hold
// users.json/spaces.json/server.json before the server will serve notes, the
// API or MCP. These helpers bring any folder there without a browser wizard,
// using only upstream's own mechanisms (the `setup` CLI and the migration API),
// and then reconcile the few settings StartOS manages. They use plain Node APIs
// so the tests can run them against a real SilverBullet binary.

import { createHash } from 'node:crypto'
import {
  chown,
  readdir,
  readFile,
  rename,
  stat,
  writeFile,
} from 'node:fs/promises'
import { dirname, join } from 'node:path'

export type DataState = 'ready' | 'setup' | 'setup-keep-spaces' | 'migrate'

const journalFile = '.migration-journal.json'

// Mirrors upstream bin/silverbullet/src/boot.rs `detect`, so the package never
// disagrees with the server about which mode a folder boots into.
export async function dataState(dir: string): Promise<DataState> {
  const names = await readdir(dir).catch((e: NodeJS.ErrnoException) => {
    if (e.code === 'ENOENT') return [] as string[]
    throw e
  })
  if (names.includes(journalFile)) return 'migrate'
  if (names.includes('spaces.json')) {
    return names.includes('users.json') ? 'ready' : 'setup-keep-spaces'
  }
  if (names.some((n) => !n.startsWith('.'))) return 'migrate'
  return 'setup'
}

// Arguments for `silverbullet setup`, the scriptable twin of the /.setup
// wizard. A folder whose spaces.json survived without users.json only needs
// the admin back; adding a space there could collide with an existing binding.
export function setupArgs(
  dir: string,
  state: 'setup' | 'setup-keep-spaces',
  user: string,
  password: string,
): string[] {
  const args = ['setup', dir, '--admin', `${user}:${password}`]
  return state === 'setup' ? [...args, '--space', 'Notes', '--at', '/'] : args
}

async function readJson(path: string): Promise<Record<string, any> | null> {
  try {
    const value = JSON.parse(await readFile(path, 'utf8'))
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : null
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}

// Same write-then-rename pattern upstream uses, so a crash never leaves a
// half-written config that would stop the server from booting.
// The file keeps the data folder's owner: the upstream entrypoint runs the
// server as that UID, which must still be able to read its config.
async function writeJsonAtomic(path: string, value: unknown) {
  const tmp = `${path}.startos-tmp`
  await writeFile(tmp, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 })
  if (process.getuid?.() === 0) {
    const owner = await stat(dirname(path))
    await chown(tmp, owner.uid, owner.gid)
  }
  await rename(tmp, path)
}

export type ManagedSettings = {
  mcp: boolean
  runtimeApi: boolean
  semanticModel: string | null
}

// Only the keys StartOS manages are touched; everything else the Dashboard
// writes (server name, primary URL, SSO, ...) is preserved verbatim.
export async function applyServerSettings(
  dir: string,
  settings: ManagedSettings,
): Promise<boolean> {
  const path = join(dir, 'server.json')
  const current = (await readJson(path)) ?? {}
  const next: Record<string, any> = {
    ...current,
    mcp: settings.mcp,
    runtimeApi: settings.runtimeApi,
  }
  const search =
    current.search && typeof current.search === 'object' ? current.search : {}
  if (settings.semanticModel) {
    next.search = { ...search, model: settings.semanticModel }
  } else {
    const { model: _drop, ...rest } = search
    if (Object.keys(rest).length) next.search = rest
    else delete next.search
  }
  if (JSON.stringify(current) === JSON.stringify(next)) return false
  await writeJsonAtomic(path, next)
  return true
}

export const tokenName = 'startos'

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

// Upstream verifies a Bearer token by comparing the SHA-256 of the presented
// value with `tokens.*.tokenHash` in users.json, so registering the
// StartOS-generated token is a plain file edit. Returns the owning account, or
// null when there is no usable admin to attach it to.
export async function ensureApiToken(
  dir: string,
  preferredUser: string,
  token: string,
): Promise<string | null> {
  const path = join(dir, 'users.json')
  const users = await readJson(path)
  if (!users) return null
  const isAdmin = (name: string) =>
    users[name] && users[name].admin === true && users[name].disabled !== true
  const owner = isAdmin(preferredUser)
    ? preferredUser
    : Object.keys(users).sort().find(isAdmin)
  if (!owner) return null
  const want = hashToken(token)
  const tokens: Record<string, any> = users[owner].tokens ?? {}
  // A migrated SB_AUTH_TOKEN already carries this hash under another name.
  if (Object.values(tokens).some((t: any) => t?.tokenHash === want))
    return owner
  users[owner] = {
    ...users[owner],
    tokens: {
      ...tokens,
      [tokenName]: {
        tokenHash: want,
        createdAt: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      },
    },
  }
  await writeJsonAtomic(path, users)
  return owner
}

// Drives upstream's own migration (the /.setup/migrate/ flow a legacy 2.x
// folder boots into) with the SB_USER credentials the package has always
// used. Upstream moves the notes into spaces/<id>, keeps the client
// encryption salt so browsers keep their offline copy, carries SB_AUTH_TOKEN
// over as an admin API token, and journals every step so an interrupted run
// resumes instead of starting again.
export async function runMigration(
  baseUrl: string,
  user: string,
  password: string,
  timeoutMs = 120_000,
): Promise<void> {
  const flow = `${baseUrl}/.setup/migrate/api`
  const deadline = Date.now() + timeoutMs
  const signal = () =>
    AbortSignal.timeout(Math.max(1000, deadline - Date.now()))

  for (;;) {
    try {
      const r = await fetch(`${baseUrl}/.instance`, { signal: signal() })
      if (r.ok) break
    } catch {}
    if (Date.now() > deadline)
      throw new Error('SilverBullet did not start for migration')
    await new Promise((r) => setTimeout(r, 250))
  }

  const login = await fetch(`${flow}/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username: user, password }),
    signal: signal(),
  })
  if (!login.ok)
    throw new Error(`Migration sign-in refused (HTTP ${login.status})`)
  const cookie = (login.headers.get('set-cookie') ?? '').split(';')[0]
  const headers = { cookie, 'content-type': 'application/json' }

  const status = await fetch(`${flow}/status`, { headers, signal: signal() })
  const body: any = await status.json()
  if (!body.signedIn || !body.defaults)
    throw new Error('Migration status unavailable')

  const run = await fetch(`${flow}/run`, {
    method: 'POST',
    headers,
    // StartOS backups cover this volume; the edits are upstream's own
    // defaults (space "notes" at /, the SB_USER admin kept).
    body: JSON.stringify({ edits: body.defaults, backupConfirmed: true }),
    signal: signal(),
  })
  if (!run.ok) {
    let detail = ''
    try {
      const err: any = await run.json()
      detail = err.error ?? JSON.stringify(err.errors ?? err)
    } catch {}
    throw new Error(`Migration failed (HTTP ${run.status}) ${detail}`.trim())
  }
}
