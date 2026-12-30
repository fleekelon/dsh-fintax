// DSH 0.2.2-rc.2 起，宿主先完成登录校验，再以 handler(req, res, peer) 把身份交给路由；
// 插件自行调用 connection.admit(req) 会抛 `cannot get property "connection:authentication" without inject`。
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { createFintaxApiHandler } from '../index.js'

const SESSION_A = '3f9a1c7be2d84056a1b7c9d2e4f60813'
const SESSION_B = '9c1b7e40d2a65f38e1c0b4d7aa52f961'
const CSV = 'Created,ID,Type,Description,Currency,Amount,Fee,Net\n2026-11-05,ch_1,charge,Sale,CNY,1000,0,1000'

function useTestProfile(t) {
  const dir = mkdtempSync(join(tmpdir(), 'fintax-host-peer-'))
  const previous = process.env.FINTAX_CONFIG_DIR
  process.env.FINTAX_CONFIG_DIR = dir
  t.after(() => {
    if (previous === undefined) delete process.env.FINTAX_CONFIG_DIR
    else process.env.FINTAX_CONFIG_DIR = previous
    rmSync(dir, { recursive: true, force: true })
  })
}

/** 与宿主 dsh-client-connection 的 Peer 字段一致。 */
function hostPeer({ kind = 'owner', signal = new AbortController().signal } = {}) {
  return { id: randomUUID(), ctx: {}, principal: { kind }, interactions: 'answer', signal, scope: {} }
}

const throwingConnection = () => ({
  admit() { throw new Error('cannot get property "connection:authentication" without inject') },
})

function call(handle, peer, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const raw = body === undefined ? [] : [Buffer.from(JSON.stringify(body), 'utf8')]
    const req = Object.assign(Readable.from(raw), { method, url: `/api/fintax${path}`, headers })
    const res = {
      writeHead(status, head) { this.status = status; this.head = head },
      end(text) { resolve({ status: this.status, head: this.head, json: JSON.parse(String(text)) }) },
      once() {},
      removeListener() {},
    }
    Promise.resolve(handle(req, res, peer)).catch(reject)
  })
}

test('新版宿主：直接采用路由传入的本人身份，不再二次调用 connection.admit', async (t) => {
  useTestProfile(t)
  const handle = createFintaxApiHandler({ getConnection: throwingConnection })
  for (const path of ['/status', '/calc/specs', '/history']) {
    assert.equal((await call(handle, hostPeer(), 'GET', path)).status, 200, path)
  }
  const bonus = await call(handle, hostPeer(), 'POST', '/calc', { scenario: 'annual_bonus_iit', params: { bonus: 36000 } })
  assert.equal(bonus.json.result.taxPayable, 1080)
})

test('新版宿主：共享协作访客等非本人身份一律 403，已失效身份 401', async (t) => {
  useTestProfile(t)
  // 即使旧接口仍会放行，也不能绕过宿主已给出的非本人结论
  const handle = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ peer: {} }) }) })
  for (const path of ['/status', '/history', '/history/backup']) {
    assert.equal((await call(handle, hostPeer({ kind: 'remote' }), 'GET', path)).status, 403, path)
  }
  const ended = new AbortController()
  ended.abort()
  assert.equal((await call(handle, hostPeer({ signal: ended.signal }), 'GET', '/history')).status, 401)
})

test('第三个参数不是宿主身份时按旧版宿主处理，连接服务异常仍拒绝', async (t) => {
  useTestProfile(t)
  const legacyOk = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ peer: {} }) }) })
  const legacyDeny = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ rejection: 401 }) }) })
  const broken = createFintaxApiHandler({ getConnection: throwingConnection })
  const signal = new AbortController().signal
  for (const extra of [undefined, null, {}, () => {}, { signal }, { admitted: true }, { principal: { kind: 'owner' } }]) {
    assert.equal((await call(legacyOk, extra, 'GET', '/status')).status, 200)
    assert.equal((await call(legacyDeny, extra, 'GET', '/status')).status, 401)
    assert.equal((await call(broken, extra, 'GET', '/status')).status, 503)
  }
})

for (const [label, perRequest] of [['桌面版（全程同一身份）', false], ['浏览器版（每次请求换新身份编号）', true]]) {
  test(`新版宿主 ${label}：解析后可归档并读回，换会话盗用凭证被拒`, async (t) => {
    useTestProfile(t)
    const handle = createFintaxApiHandler({ getConnection: throwingConnection })
    const fixed = hostPeer()
    const peer = () => (perRequest ? hostPeer() : fixed)
    const headers = { 'x-fintax-client-session': SESSION_A }
    const status = await call(handle, peer(), 'GET', '/status', undefined, headers)
    headers['x-fintax-session-assertion'] = status.head['x-fintax-session-assertion']

    const parsed = await call(handle, peer(), 'POST', '/parse', {
      reportFormat: 'data',
      files: [{ name: 'sale.csv', dataBase64: Buffer.from(CSV).toString('base64') }],
    }, headers)
    assert.equal(parsed.status, 200)
    assert.ok(parsed.json.archiveToken)
    const archive = { month: '2026-11', entityName: '测试主体', archiveToken: parsed.json.archiveToken }

    const stolen = await call(handle, peer(), 'POST', '/history', archive, { 'x-fintax-client-session': SESSION_B })
    assert.equal(stolen.status, 400)
    assert.equal(stolen.json.code, 'ARCHIVE_EVIDENCE_REQUIRED')

    assert.equal((await call(handle, peer(), 'POST', '/history', archive, headers)).status, 200)
    assert.equal((await call(handle, peer(), 'GET', '/history', undefined, headers)).json.history.length, 1)
  })
}

test('新版宿主：没有会话标识的请求拿不到跨请求缓存凭证', async (t) => {
  useTestProfile(t)
  const handle = createFintaxApiHandler({ getConnection: throwingConnection })
  const parsed = await call(handle, hostPeer(), 'POST', '/parse', {
    reportFormat: 'data',
    files: [{ name: 'sale.csv', dataBase64: Buffer.from(CSV).toString('base64') }],
  })
  assert.equal(parsed.status, 200)
  assert.equal(parsed.json.cacheToken, null)
})
