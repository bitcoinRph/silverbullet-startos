const assert = require('node:assert/strict')
const { test } = require('node:test')
const { readFileSync, existsSync } = require('node:fs')
const read = (p) => readFileSync(p, 'utf8')

test('manifest pins SilverBullet 3.0.1 as a single image on the main volume only', () => {
  const manifest = read('startos/manifest/index.ts')
  assert.match(manifest, /ghcr\.io\/silverbulletmd\/silverbullet:3\.0\.1/)
  assert.match(manifest, /volumes:\s*\['main'\]/)
  // The retired custom MCP wrapper and its disposable index volume are gone.
  assert.ok(!manifest.includes('memory-mcp'), 'memory-mcp image must be removed')
  assert.ok(!manifest.includes("'index'"), 'index volume must be removed')
})

test('current package version is 3.0.1:2 and upgrade history is preserved', () => {
  const versions = read('startos/versions/current.ts')
  assert.match(
    versions,
    /export const current = VersionInfo\.of\(\{\s*version: '3\.0\.1:2'/,
  )
  // Earlier heads (3.0.1:1, 2.12.1:4) are retained as history nodes for migrations.
  assert.match(versions, /export const v3_0_1_1 = VersionInfo\.of\(/)
  assert.ok(read('startos/versions/index.ts').includes('v3_0_1_1'))
  assert.match(versions, /export const v2_12_1_4 = VersionInfo\.of\(/)
  assert.ok(read('startos/versions/index.ts').includes('v2_12_1_4'))
})

test('PR build asserts the new manifest and no longer requires the wrapper', () => {
  const prBuild = read('.github/workflows/pr-build.yml')
  assert.ok(prBuild.includes('assert "3.0.1:2" in s'))
  assert.ok(prBuild.includes('ref: ${{ github.event.pull_request.head.sha }}'))
  assert.ok(
    !prBuild.includes('memory-mcp'),
    'PR build must not assert the removed memory-mcp image',
  )
})

test('retired memory wrapper and its CI gate are fully removed', () => {
  assert.ok(!existsSync('memory-mcp'), 'memory-mcp/ must be removed')
  assert.ok(!existsSync('startos/fileModels/agent-api.json.ts'))
  assert.ok(!existsSync('.github/workflows/memory.yml'))
  assert.ok(!read('.github/workflows/release.yml').includes('memory-mcp'))
})

test('MCP is published as its own interface on the web port', () => {
  const ifaces = read('startos/interfaces.ts')
  assert.match(ifaces, /id: 'mcp'/)
  assert.match(ifaces, /path: '\/\.mcp'/)
  assert.match(ifaces, /export\(\[ui, mcp\]\)/)
})

test('backups skip only rebuildable or re-downloadable data', () => {
  const backups = read('startos/backups.ts')
  for (const dir of [
    '/space/search/indexes/',
    '/space/search/models/',
    '/space/.chrome-data/',
  ])
    assert.ok(backups.includes(`'${dir}'`), dir)
  assert.ok(!/'\/space\/'|'\/space\/spaces/.test(backups), 'never exclude notes')
})

test('3.0.1:0 stays in the version graph as an upgrade source', () => {
  assert.match(read('startos/versions/current.ts'), /export const v3_0_1_0 =/)
  assert.ok(read('startos/versions/index.ts').includes('v3_0_1_0'))
})

test('CI runs the provisioning tests against the pinned real binary', () => {
  for (const wf of ['pr-build.yml', 'release.yml']) {
    const s = read(`.github/workflows/${wf}`)
    assert.ok(s.includes('docker cp "$id:/silverbullet"'), wf)
    assert.ok(s.includes('SB_BINARY='), wf)
  }
})
