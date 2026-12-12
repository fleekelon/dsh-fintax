// 每个用例只操作独立的临时目录，测试完成后还原 Node 内置模块。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { writeLocalJson } from '../lib/local_store.js'

for (const [code, failures] of [['EPERM', 2], ['EPERM', Infinity], ['EIO', Infinity]]) {
  test('原子落盘 ' + code + ' 注入 ' + failures + ' 次，仅 Windows 短暂占用可恢复', t => {
    const dir = fs.mkdtempSync(join(tmpdir(), 'fintax-rename-'))
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
    const file = join(dir, 'history.json')
    fs.writeFileSync(file, '{"version":1}')
    const original = fs.renameSync
    const attempts = []
    const rename = t.mock.method(fs, 'renameSync', (src, dst) => {
      if (dst === file) {
        attempts.push(src)
        if (attempts.length <= failures) throw Object.assign(new Error('synthetic'), { code })
      }
      return original(src, dst)
    })
    const retryable = process.platform === 'win32' && code === 'EPERM'
    const success = retryable && failures < 4
    try {
      syncBuiltinESMExports()
      const save = () => writeLocalJson(file, { version: 2 })
      if (success) save()
      else assert.throws(save, { code: 'LOCAL_DATA_UNAVAILABLE' })
    } finally {
      rename.mock.restore()
      syncBuiltinESMExports()
    }
    assert.equal(attempts.length, retryable ? Math.min(failures + 1, 4) : 1)
    assert.equal(new Set(attempts).size, 1)
    assert.deepEqual(fs.readdirSync(dir), ['history.json'])
    assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).version, success ? 2 : 1)
  })
}
