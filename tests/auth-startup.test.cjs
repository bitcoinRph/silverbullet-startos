const assert = require('node:assert/strict')
const { test, after } = require('node:test')
const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const ts = require('typescript')

// Execute the real package TypeScript and SDK FileHelper without building or
// replacing its parser/read/const implementation. Stub only StartOS RPC edges.
require.extensions['.ts'] = (module, filename) => {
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
const { sdk } = require('../startos/sdk.ts')
const { storeJson } = require('../startos/fileModels/store.json.ts')
const utils = require('../startos/utils.ts')
const prepare = require('../startos/prepareSpace.ts')
const { main } = require('../startos/main.ts')
const { initializeService } = require('../startos/init/initializeService.ts')
const originalPath = storeJson.path
const originals = [
  sdk.SubContainer.of,
  sdk.Daemons.of,
  sdk.action.createOwnTask,
]
const originalPrepare = prepare.prepareSpace
let subcontainers = [],
  daemons = [],
  tasks = [],
  prepared = []
// Provisioning itself runs against a real binary in provision.test.cjs.
prepare.prepareSpace = async (...args) => {
  prepared.push(args)
  return 'admin'
}
sdk.SubContainer.of = async (...args) => {
  subcontainers.push(args)
  return {}
}
sdk.Daemons.of = () => ({
  addDaemon(id, definition) {
    daemons.push({ id, ...definition })
    return this
  },
})
sdk.action.createOwnTask = async (...args) => {
  tasks.push(args)
  return null
}
const effects = { isInContext: true }
let root
async function fixture(raw) {
  root ??= await fs.mkdtemp(path.join(os.tmpdir(), 'silverbullet-auth-test-'))
  storeJson.path = path.join(root, 'store.json')
  await fs.rm(storeJson.path, { force: true })
  if (raw !== undefined) await fs.writeFile(storeJson.path, raw)
  utils.username = 'admin'
  subcontainers = []
  daemons = []
  tasks = []
  prepared = []
}
after(async () => {
  storeJson.path = originalPath
  utils.username = 'admin'
  ;[sdk.SubContainer.of, sdk.Daemons.of, sdk.action.createOwnTask] = originals
  prepare.prepareSpace = originalPrepare
  if (root) await fs.rm(root, { recursive: true, force: true })
})
const invalid = [
  ['missing store', undefined],
  ['empty file', ''],
  ['malformed JSON', '{"password":"secret-marker"'],
  ['null store', 'null'],
  ['array store', '[]'],
  ['missing password', '{}'],
  ['null password', '{"password":null}'],
  ['numeric password', '{"password":123}'],
  ['object password', '{"password":{}}'],
  ['empty password', '{"password":""}'],
  ['blank password', '{"password":" \\t\\n"}'],
  ['NUL password', '{"password":"secret-marker\\u0000"}'],
]
for (const [label, raw] of invalid)
  test(`blocks ${label} before container creation`, async () => {
    await fixture(raw)
    const before = raw
    await assert.rejects(main({ effects }), (error) => {
      assert.match(error.message, /SilverBullet authentication unavailable/)
      assert.ok(!error.message.includes('secret-marker'))
      return true
    })
    assert.equal(subcontainers.length, 0)
    assert.equal(daemons.length, 0)
    assert.equal(tasks.length, 1)
    assert.equal(tasks[0][2], 'critical')
    assert.match(tasks[0][3].reason, /restore.*backup/i)
    assert.equal(
      await fs.readFile(storeJson.path, 'utf8').catch(() => undefined),
      before,
    )
  })
for (const username of [
  undefined,
  null,
  42,
  '',
  '   ',
  'bad:name',
  'bad\0name',
])
  test(`blocks invalid username ${JSON.stringify(username)}`, async () => {
    await fixture('{"password":"valid-test-secret"}')
    utils.username = username
    await assert.rejects(
      main({ effects }),
      /SilverBullet authentication unavailable/,
    )
    assert.equal(subcontainers.length, 0)
    assert.equal(daemons.length, 0)
  })
for (const password of [
  'alphaNumeric123',
  'a:b:c',
  '  meaningful whitespace  ',
  'unicode-é-🔒',
])
  test('preserves valid credentials byte-for-byte', async () => {
    const raw = JSON.stringify({ password })
    await fixture(raw)
    await main({ effects })
    assert.equal(daemons.length, 1)
    // The password reaches upstream setup/migration unchanged.
    assert.equal(prepared[0][1], password)
    assert.equal(prepared[0][2], undefined, 'no token in this fixture')
    assert.deepEqual(prepared[0][3], {
      mcp: true,
      runtimeApi: true,
      semanticModel: 'granite-embedding-97m-multilingual-r2',
    })
    const env = daemons[0].exec.env
    assert.equal(daemons[0].exec.runAsInit, true)
    assert.equal(env.SB_FOLDER, '/data')
    assert.equal(env.SB_UPDATE_CHECK, '0')
    // Ignored (with warnings) by a configured 3.x server: never passed.
    for (const legacy of ['SB_USER', 'SB_AUTH_TOKEN', 'SB_RUNTIME_API'])
      assert.equal(env[legacy], undefined, legacy)
    assert.equal(subcontainers[0][2].build()[0].options.subpath, 'space')
    assert.equal(tasks.length, 0)
    assert.equal(await fs.readFile(storeJson.path, 'utf8'), raw)
  })
test('passes the stored API token and managed settings to provisioning', async () => {
  const raw = JSON.stringify({
    password: 'valid-secret',
    apiToken: 'TOKEN123',
    mcp: false,
    agentRuntime: false,
    semanticSearch: false,
  })
  await fixture(raw)
  await main({ effects })
  assert.equal(daemons.length, 1)
  assert.equal(prepared[0][2], 'TOKEN123')
  assert.deepEqual(prepared[0][3], {
    mcp: false,
    runtimeApi: false,
    semanticModel: null,
  })
  assert.equal(await fs.readFile(storeJson.path, 'utf8'), raw)
})
test('readiness uses upstream /.instance probe', async () => {
  await fixture('{"password":"valid-secret"}')
  await main({ effects })
  const realFetch = global.fetch
  const seen = []
  global.fetch = async (url) => {
    seen.push(String(url))
    return new Response('{}', { status: 200 })
  }
  try {
    const r = await daemons[0].ready.fn()
    assert.equal(r.result, 'success')
  } finally {
    global.fetch = realFetch
  }
  assert.deepEqual(seen, ['http://127.0.0.1:3000/.instance'])
})
test('restore and rebuild never replace a valid store; changed password reaches next launch', async () => {
  await fixture('{"password":"original-test-secret"}')
  const before = await fs.readFile(storeJson.path, 'utf8')
  await initializeService.init(effects, 'restore')
  await initializeService.init(effects, null)
  assert.equal(await fs.readFile(storeJson.path, 'utf8'), before)
  await main({ effects })
  await storeJson.write(effects, { password: 'changed:test-secret' })
  await main({ effects })
  assert.equal(prepared[0][1], 'original-test-secret')
  assert.equal(prepared[1][1], 'changed:test-secret')
})
test('fresh install generates a login password and API token accepted by startup', async () => {
  await fixture()
  await initializeService.init(effects, 'install')
  const store = await storeJson.read((s) => s).once()
  assert.match(store.password, /^[A-Za-z0-9]{22}$/)
  assert.match(store.apiToken, /^[A-Za-z0-9]{40}$/)
  await main({ effects })
  assert.equal(prepared[0][1], store.password)
  assert.equal(prepared[0][2], store.apiToken)
})
