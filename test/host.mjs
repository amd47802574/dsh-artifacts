// Standalone smoke test for dsh-artifacts host logic (no cordis).
// Builds a fake connection service + ctx, calls apply(), and drives the routes.
// Run from anywhere: node test/host.mjs
import { mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { join, resolve as resolvePath } from 'node:path'

/** Read a small file back as utf8 for content assertions. */
const readBack = (path) => readFileSync(path, 'utf8')

const ROOT = join(import.meta.dirname, '..')
const TMP = join(ROOT, '_dsha_test_root')
rmSync(TMP, { recursive: true, force: true })
mkdirSync(join(TMP, 'sub'), { recursive: true })
writeFileSync(join(TMP, 'hello.txt'), '你好，产物！')
writeFileSync(join(TMP, 'big.bin'), Buffer.alloc(2048, 7))
writeFileSync(join(TMP, 'sub', 'inner.md'), '# inner')
mkdirSync(join(TMP, '.hidden'), { recursive: true })

const routes = new Map()
/** Recorded by the fake config editor so tests can assert what was saved. */
let savedConfig = null
const fakeConnection = {
  fetch: {
    register(route) {
      routes.set(route.path, route)
      return () => routes.delete(route.path)
    },
  },
}
const fakeCtx = {
  get(key) {
    if (key === 'connection') return fakeConnection
    if (key === 'configEditor') {
      return { edit: async (_entry, mutate) => { savedConfig = mutate({ root: 'old-root' }); return savedConfig } }
    }
    return undefined
  },
  effect(_fn, _name) { /* registration disposal not exercised here */ },
  fiber: { entry: { id: 'dsh-artifacts' } },
}

process.env.DSH_ARTIFACTS_ROOT = TMP
const mod = await import(new URL('../index.js', import.meta.url).href)
mod.apply(fakeCtx, { root: TMP })

/** Drive one registered route like the connection service would. */
async function drive(path, request) {
  const route = routes.get(path.split('?')[0])
  if (route === undefined) throw new Error(`route not registered: ${path}`)
  const url = new URL(`http://local.test${path}`)
  return route.fetch(new Request(url, request))
}

let failures = 0
const check = (label, condition, extra = '') => {
  if (condition) console.log(`  ok  ${label}`)
  else { failures += 1; console.log(`FAIL  ${label} ${extra}`) }
}

// 1. list root
let res = await drive('/api/dsh-artifacts.list', { method: 'GET' })
let body = await res.json()
check('list root ok', body.ok === true, JSON.stringify(body).slice(0, 200))
check('list has hello.txt', body.entries.some((e) => e.name === 'hello.txt' && e.type === 'file' && e.size === 18))
check('dirs sort before files', body.entries.findIndex((e) => e.type === 'directory') < body.entries.findIndex((e) => e.type === 'file'))
check('list has hidden flag', body.entries.some((e) => e.name === '.hidden' && e.hidden === true))
check('parent of root is empty', body.parent === '')

// 2. list subdir via forward-slash rel path
res = await drive('/api/dsh-artifacts.list?path=sub', { method: 'GET' })
body = await res.json()
check('list subdir ok', body.ok === true && body.entries.some((e) => e.name === 'inner.md'))
check('subdir parent is root (empty)', body.parent === '')

// 3. traversal refused
res = await drive('/api/dsh-artifacts.list?path=..%2F..', { method: 'GET' })
body = await res.json()
check('traversal refused', res.status === 403 && body.ok === false, JSON.stringify(body))

// 4. absolute path outside refused
res = await drive(encodeURI('/api/dsh-artifacts.list?path=C:\\Windows'), { method: 'GET' })
body = await res.json()
check('absolute outside refused', res.status === 403 || res.status === 404, `status=${res.status}`)

// 5. serve file
res = await drive('/api/dsh-artifacts.file?path=hello.txt', { method: 'GET' })
const text = await res.text()
check('file served', res.status === 200 && text === '你好，产物！' && res.headers.get('content-type').includes('text/plain'))

// 6. serve missing file
res = await drive('/api/dsh-artifacts.file?path=nope.txt', { method: 'GET' })
check('missing file 404', res.status === 404)

// 7. mkdir + rename + delete
res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'mkdir', path: '', name: '新建文件夹' }),
})
body = await res.json()
check('mkdir ok', body.ok === true && body.path === '新建文件夹', JSON.stringify(body))

res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'rename', path: '新建文件夹', name: 'renamed-dir' }),
})
body = await res.json()
check('rename ok', body.ok === true && body.path === 'renamed-dir', JSON.stringify(body))

res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'delete', path: 'renamed-dir' }),
})
body = await res.json()
check('delete dir ok', body.ok === true)

// 8. bad names refused
res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'mkdir', path: '', name: 'a/b' }),
})
check('slash name refused', res.status === 400)

// 9. unknown action refused
res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'format', path: '' }),
})
check('unknown action refused', res.status === 400)

// 10. file route confinement
res = await drive(encodeURI('/api/dsh-artifacts.file?path=..\\..\\package.json'), { method: 'GET' })
check('file traversal refused', res.status === 403)

// 11. code files preview as text
writeFileSync(join(TMP, 'script.py'), 'print("hi")')
res = await drive('/api/dsh-artifacts.file?path=script.py', { method: 'GET' })
check('py served as text', res.status === 200 && (await res.text()).includes('print') && res.headers.get('content-type').includes('text/plain'))

// 12. a symlink (junction) pointing outside must not serve outside bytes
const OUTSIDE = join(ROOT, '_dsha_outside_secret.txt')
writeFileSync(OUTSIDE, 'top secret')
try { rmSync(join(TMP, 'sneaky'), { force: true }) } catch {}
try {
  await (await import('node:fs/promises')).symlink(OUTSIDE, join(TMP, 'sneaky'), 'junction')
  res = await drive('/api/dsh-artifacts.file?path=sneaky', { method: 'GET' })
  body = res.status === 200 ? JSON.stringify(await res.json()).slice(0, 80) : ''
  check('symlink escape refused', res.status === 403, `status=${res.status} ${body}`)
} catch (error) {
  console.log(`  SKIP symlink test (${error.code ?? error.message})`)
}

// 13. windows-reserved names refused
for (const bad of ['a<b', 'x:', 'end.']) {
  res = await drive('/api/dsh-artifacts.action', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'mkdir', path: '', name: bad }),
  })
  check(`reserved name refused: ${JSON.stringify(bad)}`, res.status === 400)
}

// 14. renaming a missing entry reports not-found, never touches the parent
res = await drive('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'rename', path: 'ghost-entry', name: 'moved' }),
})
check('rename missing -> 404', res.status === 404, `status=${res.status}`)

// 15. search finds nested names, case-insensitively, with root-relative paths
mkdirSync(join(TMP, '2026-01-01-项目'), { recursive: true })
writeFileSync(join(TMP, '2026-01-01-项目', '周报_Final.md'), '# 周报')
await (await import('node:fs/promises')).mkdir(join(TMP, 'deep', 'nested'), { recursive: true })
writeFileSync(join(TMP, 'deep', 'nested', 'REPORT-notes.txt'), 'x')
res = await drive('/api/dsh-artifacts.search?query=%E5%91%A8%E6%8A%A5', { method: 'GET' }) // 周报
body = await res.json()
check('search zh nested hit', body.ok === true && body.count === 1 && body.results[0].path === '2026-01-01-项目/周报_Final.md', JSON.stringify(body).slice(0, 240))
res = await drive('/api/dsh-artifacts.search?query=report', { method: 'GET' })
body = await res.json()
check('search case-insensitive', body.count === 1 && body.results[0].path === 'deep/nested/REPORT-notes.txt', JSON.stringify(body).slice(0, 240))
check('search carries size+mtime', body.results.every((r) => r.mtimeMs !== undefined))

// 16. search limit + truncated flag
res = await drive('/api/dsh-artifacts.search?query=e&limit=2', { method: 'GET' })
body = await res.json()
check('search limit respected', body.results.length <= 2, `count=${body.count}`)
check('search truncated flagged', body.truncated === true, `count=${body.count} truncated=${body.truncated}`)

// 17. empty query answers immediately
res = await drive('/api/dsh-artifacts.search?query=', { method: 'GET' })
body = await res.json()
check('empty query zero results', body.ok === true && body.count === 0)

// 17b. a too-deep subtree must NOT abort the walk (regression: the depth cap used
// to poison the whole traversal, so late-sorted shallow files went missing)
const DEEP = join(TMP, 'aaa-deep')
let deepDir = DEEP
for (let i = 0; i < 14; i += 1) deepDir = join(deepDir, `level-${i}`) // 15 levels: beyond MAX_SEARCH_DEPTH
mkdirSync(deepDir, { recursive: true })
writeFileSync(join(deepDir, 'how-deep.txt'), 'x')
mkdirSync(join(TMP, '教程笔记'), { recursive: true })
writeFileSync(join(TMP, '教程笔记', '如何入门.md'), '# hi')
res = await drive('/api/dsh-artifacts.search?query=' + encodeURIComponent('如何'), { method: 'GET' })
body = await res.json()
check('deep subtree does not abort the walk', body.ok === true && body.results.some((r) => r.path === '教程笔记/如何入门.md'), JSON.stringify(body).slice(0, 240))
check('deep skip flagged (truncated + depthCapped)', body.truncated === true && body.depthCapped === true, `truncated=${body.truncated} depthCapped=${body.depthCapped}`)
res = await drive('/api/dsh-artifacts.search?query=how-deep', { method: 'GET' })
body = await res.json()
check('beyond-depth names stay out of reach', body.count === 0, JSON.stringify(body).slice(0, 240))
rmSync(DEEP, { recursive: true, force: true })

// 18. symlinked directories are matched by name but never followed (no escape, no loops)
try {
  const fsp = await import('node:fs/promises')
  await fsp.symlink(OUTSIDE, join(TMP, 'link-out'), 'junction')
  await fsp.symlink(TMP, join(TMP, 'link-self'), 'junction') // self-loop
  res = await drive('/api/dsh-artifacts.search?query=link', { method: 'GET' })
  body = await res.json()
  check('symlink dirs matched once, not followed', body.count === 2 && body.truncated === false, JSON.stringify(body).slice(0, 200))
} catch (error) {
  console.log(`  SKIP symlink search test (${error.code ?? error.message})`)
}

// 19. config route: GET reports the resolved root; POST validates and persists
res = await drive('/api/dsh-artifacts.config', { method: 'GET' })
body = await res.json()
check('config GET', body.ok === true && body.root === TMP && body.source === 'config' && body.exists === true, JSON.stringify(body))

res = await drive('/api/dsh-artifacts.config', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ root: 'not-absolute' }),
})
check('relative root refused', res.status === 400 && (await res.json()).code === 'invalid-root')

const NEW_ROOT = join(ROOT, '_dsha_new_root_dir')
rmSync(NEW_ROOT, { recursive: true, force: true })
res = await drive('/api/dsh-artifacts.config', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ root: NEW_ROOT }),
})
body = await res.json()
check('absolute root accepted + dir created', body.ok === true && body.root === resolvePath(NEW_ROOT) && existsSync(NEW_ROOT), JSON.stringify(body))
check('config editor received the new root', savedConfig?.root === resolvePath(NEW_ROOT), JSON.stringify(savedConfig))

// 20. without the config editor the save fails with a clear business code
const ctxNoEditor = {
  get(key) { return key === 'connection' ? fakeConnection : undefined },
  effect() {},
  fiber: { entry: { id: 'x' } },
}
mod.apply(ctxNoEditor, { root: TMP })
// apply re-registers into the same map (same route paths) — serve via a second map instead:
const routes3 = new Map()
const conn3 = { fetch: { register: (r) => { routes3.set(r.path, r); return () => {} } } }
mod.apply({ get: (k) => (k === 'connection' ? conn3 : undefined), effect() {}, fiber: { entry: { id: 'x' } } }, { root: TMP })
res = await (routes3.get('/api/dsh-artifacts.config')).fetch(new Request(new URL('http://t/api/dsh-artifacts.config'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ root: TMP }) }))
body = await res.json()
check('missing editor -> clear code', res.status === 500 && body.code === 'config-editor-unavailable', JSON.stringify(body))

// 21. the auto default is created when nothing is configured
const AUTO_ROOT = join(TMP, 'auto', 'deep')
process.env.DSH_ARTIFACTS_ROOT = AUTO_ROOT
const routes4 = new Map()
const conn4 = { fetch: { register: (r) => { routes4.set(r.path, r); return () => {} } } }
mod.apply({ get: (k) => (k === 'connection' ? conn4 : undefined), effect() {}, fiber: { entry: { id: 'x' } } }, {})
check('default root auto-created', existsSync(AUTO_ROOT), AUTO_ROOT)

// --- recycle bin -----------------------------------------------------------------

const drive2 = async (path, request) => {
  const route = routes.get(path.split('?')[0])
  if (route === undefined) throw new Error(`route not registered: ${path}`)
  return route.fetch(new Request(new URL(`http://local.test${path}`), request))
}
const BIN = join(TMP, '.dsh-artifacts-trash')

// 22. trash moves the entry out of sight and records where it came from
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'trash', path: 'hello.txt' }),
})
body = await res.json()
check('trash ok', body.ok === true && body.originalRel === 'hello.txt', JSON.stringify(body))
check('entry left its spot', !existsSync(join(TMP, 'hello.txt')))
check('entry sits in bin', existsSync(join(BIN, body.trashName, 'hello.txt')))
res = await drive2('/api/dsh-artifacts.trash', { method: 'GET' })
body = await res.json()
check('bin lists with meta', body.ok === true && body.entries.length === 1
  && body.entries[0].originalRel === 'hello.txt' && typeof body.entries[0].deletedAt === 'number', JSON.stringify(body).slice(0, 240))
check('bin hidden from listing', (await (await drive2('/api/dsh-artifacts.list', { method: 'GET' })).json())
  .entries.every((e) => e.name !== '.dsh-artifacts-trash'))
check('bin hidden from search', (await (await drive2('/api/dsh-artifacts.search?query=trash', { method: 'GET' })).json()).count === 0)

// 23. binning something already in the bin is refused
const inBin = body.entries[0].name
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'trash', path: `.dsh-artifacts-trash/${inBin}` }),
})
check('re-trash refused', res.status === 400 && (await res.json()).code === 'in-trash')

// 24. restore puts it back exactly where it came from
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'restore', path: `.dsh-artifacts-trash/${inBin}` }),
})
body = await res.json()
check('restore ok', body.ok === true && body.path === 'hello.txt', JSON.stringify(body))
check('restored content intact', existsSync(join(TMP, 'hello.txt')) && readBack(join(TMP, 'hello.txt')) === '你好，产物！')
check('bin entry consumed', (await (await drive2('/api/dsh-artifacts.trash', { method: 'GET' })).json()).entries.length === 0)

// 25. restore onto a live file gains a numeric suffix, never overwrites
await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'trash', path: 'hello.txt' }) })
let binNow = (await (await drive2('/api/dsh-artifacts.trash', { method: 'GET' })).json()).entries[0].name
// Recreate a live file at the exact origin: restoring must never overwrite it.
writeFileSync(join(TMP, 'hello.txt'), 'live version')
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'restore', path: `.dsh-artifacts-trash/${binNow}` }),
})
body = await res.json()
check('collision restored with suffix', body.ok === true && body.path === 'hello (1).txt', JSON.stringify(body))
check('live file untouched', readBack(join(TMP, 'hello.txt')) === 'live version')
check('restored copy intact', readBack(join(TMP, 'hello (1).txt')) === '你好，产物！')

// 26. a forged origin pointing outside the root is refused on restore
binNow = (await (async () => {
  await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'trash', path: 'hello (1).txt' }) })
  return (await (await drive2('/api/dsh-artifacts.trash', { method: 'GET' })).json()).entries[0].name
})())
const { writeFile: writeProm, readFile: readProm } = await import('node:fs/promises')
await writeProm(join(BIN, binNow, 'meta.json'), JSON.stringify({ originalRel: '../outside-secret', deletedAt: Date.now() }), 'utf8')
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'restore', path: `.dsh-artifacts-trash/${binNow}` }),
})
check('forged origin refused', res.status === 403, `status=${res.status}`)

// 27. purge kills one entry permanently; empty-trash clears the rest
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'purge', path: `.dsh-artifacts-trash/${binNow}` }),
})
check('purge ok', (await res.json()).ok === true)
await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'trash', path: 'hello.txt' }) })
res = await drive2('/api/dsh-artifacts.action', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'empty-trash', path: '' }),
})
check('empty-trash ok', (await res.json()).ok === true)
check('bin dir gone or empty', !existsSync(BIN) || (await (await drive2('/api/dsh-artifacts.trash', { method: 'GET' })).json()).entries.length === 0)

// 28. batch-trash moves several entries in one call and keeps originals distinct
let bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-trash', paths: ['big.bin', 'sub/inner.md', 'does-not-exist.txt'] }) })
let batchBody = await bres.json()
check('batch-trash ok', bres.status === 200 && batchBody.ok === true && batchBody.moved === 2, JSON.stringify(batchBody))
check('batch-trash failed carries the missing path', batchBody.failed.length === 1 && batchBody.failed[0].path === 'does-not-exist.txt', JSON.stringify(batchBody.failed))
check('big.bin gone', !existsSync(join(TMP, 'big.bin')))
check('sub/inner.md gone', !existsSync(join(TMP, 'sub', 'inner.md')))
let binEntries = (await (await drive2('/api/dsh-artifacts.trash', { method: 'GET' })).json()).entries
check('two distinct bin wrappers', binEntries.length === 2, JSON.stringify(binEntries))
let metaOk = binEntries.length === 2 && binEntries.every((entry) => {
  const meta = JSON.parse(readFileSync(join(BIN, entry.name, 'meta.json'), 'utf8'))
  const rel = String(meta.originalRel).split('\\').join('/')
  return rel === 'big.bin' || rel === 'sub/inner.md'
})
check('bin meta originalRel correct', metaOk)

// 29. batch paths must be an array of strings
bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-trash', paths: 'hello.txt' }) })
check('batch paths must be an array', bres.status === 400 && (await bres.json()).code === 'invalid', String(bres.status))

// 30. batch-move moves into a subfolder and suffixes same-name collisions
mkdirSync(join(TMP, 'a'), { recursive: true })
mkdirSync(join(TMP, 'b'), { recursive: true })
writeFileSync(join(TMP, 'a', 'dup.txt'), 'aaa')
writeFileSync(join(TMP, 'b', 'dup.txt'), 'bbb')
bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-move', paths: ['a/dup.txt', 'b/dup.txt'], to: 'sub' }) })
batchBody = await bres.json()
check('batch-move ok', bres.status === 200 && batchBody.moved === 2, JSON.stringify(batchBody))
check('dup.txt moved', existsSync(join(TMP, 'sub', 'dup.txt')) && readBack(join(TMP, 'sub', 'dup.txt')) === 'aaa')
check('collision gained " (1)" suffix', existsSync(join(TMP, 'sub', 'dup (1).txt')) && readBack(join(TMP, 'sub', 'dup (1).txt')) === 'bbb')

// 31. batch-move refuses escapes and self-nesting
bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-move', paths: ['../outside.txt'], to: 'sub' }) })
batchBody = await bres.json()
check('batch-move source escape refused', batchBody.ok === true && batchBody.moved === 0
  && batchBody.failed.length === 1 && batchBody.failed[0].code === 'outside-root', JSON.stringify(batchBody))
bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-move', paths: ['sub'], to: 'sub' }) })
batchBody = await bres.json()
check('folder into itself refused', batchBody.moved === 0 && batchBody.failed.length === 1 && batchBody.failed[0].code === 'invalid', JSON.stringify(batchBody))
bres = await drive2('/api/dsh-artifacts.action', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'batch-move', paths: ['a/dup.txt'], to: '../evil' }) })
check('batch-move target escape refused', bres.status === 403 || bres.status === 400, String(bres.status))

// 32. version route reports the installed version from package.json
const ownPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
const verRes = await drive2('/api/dsh-artifacts.version', { method: 'GET' })
const verBody = await verRes.json()
check('version route ok', verRes.status === 200 && verBody.ok === true, JSON.stringify(verBody))
check('version current matches package.json', verBody.current === ownPkg.version, JSON.stringify(verBody))
check('version latest is a string', typeof verBody.latest === 'string' && verBody.latest.length > 0, JSON.stringify(verBody))
check('version hasUpdate is boolean', typeof verBody.hasUpdate === 'boolean', JSON.stringify(verBody))
// Semver ordering, not string inequality: once package.json is bumped past the
// published latest, `latest !== current` holds while hasUpdate is correctly false.
const semverNum = (v) => String(v).replace(/^v/u, '').split('.').map((part) => Number(part) || 0)
const compareSemverForTest = (a, b) => {
  const pa = semverNum(a)
  const pb = semverNum(b)
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d !== 0) return d
  }
  return 0
}
const cmpA = verBody.hasUpdate === (compareSemverForTest(verBody.latest, verBody.current) > 0)
check('version hasUpdate consistent with latest', cmpA, JSON.stringify(verBody))

// 27. fuzzy search: scattered subsequence + prefix ranking, case-insensitive
{
  // Arrange a small dedicated tree so ranks are unambiguous.
  mkdirSync(join(TMP, 'fuzzy'), { recursive: true })
  writeFileSync(join(TMP, 'fuzzy', 'quarterly-report-2024.xlsx'), 'x')
  writeFileSync(join(TMP, 'fuzzy', 'RECEIPT.pdf'), 'x')
  writeFileSync(join(TMP, 'fuzzy', 'budget.txt'), 'x')

  // Exact-first: query "budget" must rank budget.txt at the top.
  let fb = await (await drive('/api/dsh-artifacts.search?query=budget', { method: 'GET' })).json()
  check('fuzzy exact name ranks first', fb.results[0]?.name === 'budget.txt', JSON.stringify(fb.results.map((r) => r.name)))

  // Subsequence: "qrtr" -> q..r..t..r spanning quarterly-report… must be found.
  fb = await (await drive('/api/dsh-artifacts.search?query=qrtr', { method: 'GET' })).json()
  check('fuzzy subsequence finds scattered match', fb.results.some((r) => r.name === 'quarterly-report-2024.xlsx'), JSON.stringify(fb.results.map((r) => r.name)))

  // Typo tolerance in spirit: letters out of adjacency "rcpt" -> RECEIPT.pdf.
  fb = await (await drive('/api/dsh-artifacts.search?query=rcpt', { method: 'GET' })).json()
  check('fuzzy finds RECEIPT via subsequence', fb.results.some((r) => r.name === 'RECEIPT.pdf'), JSON.stringify(fb.results.map((r) => r.name)))

  // Substring still ranks above a mere subsequence when both match.
  writeFileSync(join(TMP, 'fuzzy', 'bud.txt'), 'x') // 'bud' is a prefix of bud.txt + a subsequence of budget.txt
  fb = await (await drive('/api/dsh-artifacts.search?query=bud', { method: 'GET' })).json()
  const budNames = fb.results.map((r) => r.name)
  check('fuzzy prefix beats subsequence', budNames.indexOf('bud.txt') !== -1 && budNames.indexOf('bud.txt') < budNames.indexOf('budget.txt'), JSON.stringify(budNames))

  // A query with no characters in common returns nothing.
  fb = await (await drive('/api/dsh-artifacts.search?query=zzzzz', { method: 'GET' })).json()
  check('fuzzy no-match returns empty', fb.count === 0, JSON.stringify(fb))
}

rmSync(TMP, { recursive: true, force: true })
rmSync(OUTSIDE, { force: true })
rmSync(NEW_ROOT, { recursive: true, force: true })
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURES`)
process.exit(failures === 0 ? 0 : 1)
