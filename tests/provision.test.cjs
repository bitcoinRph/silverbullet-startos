// Provisioning against a REAL SilverBullet 3 binary: fresh install, 2.x
// upgrade, and restart, then the endpoints agents use. Set SB_BINARY to the
// server binary (CI copies /silverbullet out of the pinned image); without it
// only the pure helpers are tested.
const assert = require('node:assert/strict')
const { test, after } = require('node:test')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const net = require('node:net')
const { spawn, execFileSync } = require('node:child_process')
const ts = require('typescript')

require.extensions['.ts'] ??= (module, filename) => {
  const source = require('node:fs').readFileSync(filename, 'utf8')
  module._compile(
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    filename,
  )
}
const p = require('../startos/provision.ts')

const binary = process.env.SB_BINARY
const user = 'admin'
const password = 'Pw_with:colon and space'
const token = 'TokenTokenTokenTokenTokenTokenTokenTok40'
const roots = []
const procs = []

after(async () => {
  for (const c of procs) c.kill('SIGKILL')
  for (const r of roots) await fs.rm(r, { recursive: true, force: true })
})

async function tmp() {
  const r = await fs.mkdtemp(path.join(os.tmpdir(), 'sb-provision-'))
  roots.push(r)
  return r
}

function freePort() {
  return new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })
}

async function serve(dir, env = {}) {
  const port = await freePort()
  const child = spawn(binary, [dir], {
    env: {
      PATH: process.env.PATH,
      SB_HOSTNAME: '127.0.0.1',
      SB_PORT: String(port),
      SB_UPDATE_CHECK: '0',
      ...env,
    },
    stdio: 'ignore',
  })
  procs.push(child)
  const base = `http://127.0.0.1:${port}`
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(`${base}/.instance`)).ok) break
    } catch {}
    await new Promise((r) => setTimeout(r, 100))
  }
  return {
    base,
    stop: () =>
      new Promise((resolve) => {
        child.once('exit', resolve)
        child.kill('SIGTERM')
      }),
  }
}

// The package's start sequence, minus StartOS: provision, then reconcile.
async function provision(dir, settings) {
  const state = await p.dataState(dir)
  if (state === 'setup' || state === 'setup-keep-spaces') {
    execFileSync(binary, p.setupArgs(dir, state, user, password))
  } else if (state === 'migrate') {
    const tmpServer = await serve(dir, {
      SB_USER: `${user}:${password}`,
      SB_AUTH_TOKEN: token,
    })
    await p.runMigration(tmpServer.base, user, password)
    await tmpServer.stop()
  }
  assert.equal(await p.dataState(dir), 'ready')
  const owner = await p.ensureApiToken(dir, user, token)
  await p.applyServerSettings(dir, settings)
  return owner
}

const settings = { mcp: true, runtimeApi: false, semanticModel: null }

async function assertAgentSurface(base) {
  const auth = { authorization: `Bearer ${token}` }
  assert.equal((await fetch(`${base}/.instance`)).status, 200)
  assert.equal((await fetch(`${base}/.fs`)).status, 401, 'API needs a token')
  assert.equal((await fetch(`${base}/.fs`, { headers: auth })).status, 200)
  const put = await fetch(`${base}/.fs/Agents/Probe.md`, {
    method: 'PUT',
    headers: auth,
    body: '# Probe\nwritten by an agent #memory',
  })
  assert.equal(put.status, 200)
  const search = await fetch(`${base}/.search/query`, {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json', 'x-await-index': '1' },
    body: JSON.stringify({ query: 'agent', mode: 'words' }),
  })
  assert.equal(search.status, 200)
  const hits = (await search.json()).items.map((i) => i.page)
  assert.ok(hits.includes('Agents/Probe'), JSON.stringify(hits))
  // MCP is on and challenges for OAuth, with discovery served.
  const mcp = await fetch(`${base}/.mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{}',
  })
  assert.equal(mcp.status, 401)
  assert.match(mcp.headers.get('www-authenticate') ?? '', /resource_metadata=/)
  const prm = await fetch(`${base}/.well-known/oauth-protected-resource/.mcp`)
  assert.equal(prm.status, 200)
  assert.match((await prm.json()).resource, /\/\.mcp$/)
}

test('dataState mirrors upstream boot detection', async () => {
  const d = await tmp()
  assert.equal(await p.dataState(path.join(d, 'missing')), 'setup')
  assert.equal(await p.dataState(d), 'setup')
  await fs.writeFile(path.join(d, '.hidden'), '')
  assert.equal(await p.dataState(d), 'setup', 'dot entries do not count')
  await fs.writeFile(path.join(d, 'index.md'), '# hi')
  assert.equal(await p.dataState(d), 'migrate')
  await fs.writeFile(path.join(d, 'spaces.json'), '{}')
  assert.equal(await p.dataState(d), 'setup-keep-spaces')
  await fs.writeFile(path.join(d, 'users.json'), '{}')
  assert.equal(await p.dataState(d), 'ready')
  await fs.writeFile(path.join(d, '.migration-journal.json'), '{}')
  assert.equal(await p.dataState(d), 'migrate', 'a journal always resumes')
})

test('setupArgs only adds a root space to an empty folder', () => {
  assert.deepEqual(p.setupArgs('/data', 'setup', 'admin', 'a:b'), [
    'setup', '/data', '--admin', 'admin:a:b', '--space', 'Notes', '--at', '/',
  ])
  assert.deepEqual(p.setupArgs('/data', 'setup-keep-spaces', 'admin', 'x'), [
    'setup', '/data', '--admin', 'admin:x',
  ])
})

test('applyServerSettings changes only managed keys and is idempotent', async () => {
  const d = await tmp()
  const file = path.join(d, 'server.json')
  await fs.writeFile(
    file,
    JSON.stringify({ serverName: 'Mine', primaryUrl: null, mcp: false, search: { model: 'x', extra: 1 } }),
  )
  assert.equal(
    await p.applyServerSettings(d, { mcp: true, runtimeApi: true, semanticModel: null }),
    true,
  )
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')), {
    serverName: 'Mine', primaryUrl: null, mcp: true, runtimeApi: true, search: { extra: 1 },
  })
  assert.equal(
    await p.applyServerSettings(d, { mcp: true, runtimeApi: true, semanticModel: null }),
    false,
  )
  await p.applyServerSettings(d, { mcp: false, runtimeApi: false, semanticModel: 'm' })
  assert.deepEqual(JSON.parse(await fs.readFile(file, 'utf8')).search, { extra: 1, model: 'm' })
})

test('ensureApiToken registers a SHA-256 token once, on a usable admin', async () => {
  const d = await tmp()
  const file = path.join(d, 'users.json')
  assert.equal(await p.ensureApiToken(d, 'admin', token), null, 'no users.json')
  await fs.writeFile(
    file,
    JSON.stringify({ bob: { admin: false }, zed: { admin: true, passwordHash: 'h' } }),
  )
  assert.equal(await p.ensureApiToken(d, 'admin', token), 'zed', 'falls back to an admin')
  const users = JSON.parse(await fs.readFile(file, 'utf8'))
  assert.equal(users.zed.tokens.startos.tokenHash, p.hashToken(token))
  assert.equal(users.zed.passwordHash, 'h')
  const before = await fs.readFile(file, 'utf8')
  await p.ensureApiToken(d, 'admin', token)
  assert.equal(await fs.readFile(file, 'utf8'), before, 'idempotent')
  await fs.writeFile(file, JSON.stringify({ zed: { admin: true, disabled: true } }))
  assert.equal(await p.ensureApiToken(d, 'admin', token), null)
})

test('fresh install provisions a working space, API and MCP', { skip: !binary }, async () => {
  const d = await tmp()
  assert.equal(await provision(d, settings), 'admin')
  const server = JSON.parse(await fs.readFile(path.join(d, 'server.json'), 'utf8'))
  assert.equal(server.mcp, true)
  assert.equal(server.runtimeApi, false)
  const s = await serve(d)
  // A root space answers /.ping, the readiness probe the package uses.
  const ping = await fetch(`${s.base}/.ping`, { redirect: 'manual' })
  assert.equal(ping.status, 200)
  await assertAgentSurface(s.base)
  await s.stop()
  // Restart: nothing is re-provisioned and notes persist.
  assert.equal(await p.dataState(d), 'ready')
  assert.equal(await provision(d, settings), 'admin')
  const again = await serve(d)
  const read = await fetch(`${again.base}/.fs/Agents/Probe.md`, {
    headers: { authorization: `Bearer ${token}` },
  })
  assert.equal(read.status, 200)
  await again.stop()
})

test('2.x folder is migrated without losing notes', { skip: !binary }, async () => {
  const d = await tmp()
  await fs.mkdir(path.join(d, 'Journal'), { recursive: true })
  await fs.writeFile(path.join(d, 'index.md'), '# My existing index\n')
  await fs.writeFile(path.join(d, 'Journal', '2025-01-01.md'), 'old entry ZEBRA\n')
  await fs.mkdir(path.join(d, '.chrome-data'), { recursive: true })
  assert.equal(await p.dataState(d), 'migrate')
  assert.equal(await provision(d, settings), 'admin')
  const s = await serve(d)
  const auth = { authorization: `Bearer ${token}` }
  const index = await fetch(`${s.base}/.fs/index.md`, { headers: auth })
  assert.equal(index.status, 200)
  assert.equal(await index.text(), '# My existing index\n', 'kit must not overwrite notes')
  const old = await fetch(`${s.base}/.fs/Journal/2025-01-01.md`, { headers: auth })
  assert.equal(await old.text(), 'old entry ZEBRA\n')
  await assertAgentSurface(s.base)
  // The password StartOS shows still signs in.
  const users = JSON.parse(await fs.readFile(path.join(d, 'users.json'), 'utf8'))
  assert.equal(users.admin.admin, true)
  await s.stop()
})
