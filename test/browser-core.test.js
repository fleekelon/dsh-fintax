import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

import { VERSION } from '../lib/version.js'
import { base64ToUint8Array, pathBasename, pathExtname, utf8Encode } from '../lib/bytes_compat.js'
import { hmacSha256Hex, randomBytes, randomUUID, sha256Hex, timingSafeEqualStr } from '../lib/crypto_pure.js'
import { inflateRawPure, setRawInflater } from '../lib/inflate_raw.js'
import { PLATFORMS, US_ARCHIVE_SITES, buildArchiveKpis, getArchiveMonth } from '../lib/archive_kpis.js'
import { StatementInputError, parseDemoStatements, parseStatementBuffer } from '../lib/statement_core.js'
import { buildConsolidatedReconcile, renderAnomaliesCsv, renderDiagnosticReportHtml, renderDiagnosticReportMd, serializeSummary } from '../lib/report_core.js'
import { buildAnnualSummary, clearHistory, computeRolling12m, deleteSnapshot, exportArchiveBackup, importArchiveBackup, loadHistory, saveSnapshot } from '../lib/history_core.js'
import { renderAnnualSummaryHtml, renderAnnualSummaryMarkdown } from '../lib/annual_report.js'
import { calculate } from '../lib/calc.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const SAMPLES_DIR = path.resolve(ROOT, '..', '测试账单样本')

const BROWSER_CORE_LIB_FILES = [
  'version.js',
  'bytes_compat.js',
  'crypto_pure.js',
  'inflate_raw.js',
  'local_store_error.js',
  'statement_shared.js',
  'archive_kpis.js',
  'calc_shared.js',
  'calc_extra.js',
  'calc_crossborder.js',
  'calc.js',
  'platforms_v7.js',
  'platforms_v8.js',
  'platforms_v9.js',
  'platforms_extra.js',
  'bank_receipt.js',
  'statement_core.js',
  'report_core.js',
  'history_core.js',
  'annual_report.js',
]

function buildTestZip(entries, tamperCrc = false) {
  const localParts = []
  const cdParts = []
  let offset = 0
  for (const { name, data, deflate = true } of entries) {
    const nameBuf = Buffer.from(name, 'utf8')
    const rawBuf = Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8')
    const compBuf = deflate ? zlib.deflateRawSync(rawBuf) : rawBuf
    const method = deflate ? 8 : 0
    const crc = (zlib.crc32 ? zlib.crc32(rawBuf) : 0) >>> 0
    const finalCrc = tamperCrc ? ((crc ^ 0x000000ff) >>> 0) : crc

    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0)
    lh.writeUInt16LE(20, 4)
    lh.writeUInt16LE(0, 6)
    lh.writeUInt16LE(method, 8)
    lh.writeUInt32LE(finalCrc, 14)
    lh.writeUInt32LE(compBuf.length, 18)
    lh.writeUInt32LE(rawBuf.length, 22)
    lh.writeUInt16LE(nameBuf.length, 26)
    lh.writeUInt16LE(0, 28)
    localParts.push(lh, nameBuf, compBuf)

    const cd = Buffer.alloc(46)
    cd.writeUInt32LE(0x02014b50, 0)
    cd.writeUInt16LE(20, 4)
    cd.writeUInt16LE(20, 6)
    cd.writeUInt16LE(0, 8)
    cd.writeUInt16LE(method, 10)
    cd.writeUInt32LE(finalCrc, 16)
    cd.writeUInt32LE(compBuf.length, 20)
    cd.writeUInt32LE(rawBuf.length, 24)
    cd.writeUInt16LE(nameBuf.length, 28)
    cd.writeUInt32LE(offset, 42)
    cdParts.push(cd, nameBuf)
    offset += lh.length + nameBuf.length + compBuf.length
  }
  const cdBuf = Buffer.concat(cdParts)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(cdBuf.length, 12)
  eocd.writeUInt32LE(offset, 16)
  return new Uint8Array(Buffer.concat([...localParts, cdBuf, eocd]))
}

test('browser-core 1: version.js matches package.json and all 20 browser-core modules have zero node:* or Buffer references', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  assert.equal(VERSION, pkg.version)

  for (const rel of BROWSER_CORE_LIB_FILES) {
    const src = fs.readFileSync(path.join(ROOT, 'lib', rel), 'utf8')
    assert.doesNotMatch(src, /from\s+['"]node:/, `${rel} must not import node:* builtins`)
    assert.doesNotMatch(src, /\brequire\s*\(/, `${rel} must not call require()`)
    assert.doesNotMatch(src, /\bprocess\.env\b|\bprocess\.pid\b/, `${rel} must not depend on Node process`)
    assert.doesNotMatch(src, /\bBuffer\b/, `${rel} must not reference Node Buffer`)
  }
})

test('browser-core 2: pure ESM SHA-256 / HMAC-SHA256 / base64 match Node builtins across boundary lengths', () => {
  for (const msg of ['', 'a', 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(63), 'x'.repeat(64), '跨境财税合规 2026#20 🔋', 'A'.repeat(4096)]) {
    assert.equal(sha256Hex(msg), crypto.createHash('sha256').update(msg).digest('hex'))
    for (const key of ['k', '32-byte-secret-key-for-fintax-ok', 'long-key-'.repeat(12)]) {
      assert.equal(hmacSha256Hex(key, msg), crypto.createHmac('sha256', key).update(msg).digest('hex'))
    }
    const b64 = Buffer.from(msg, 'utf8').toString('base64')
    assert.deepEqual(Array.from(base64ToUint8Array(b64)), Array.from(utf8Encode(msg)))
  }
  assert.equal(randomBytes(32).length, 32)
  assert.match(randomUUID(), /^[0-9a-f-]{36}$/)
  assert.equal(timingSafeEqualStr('deadbeef', 'deadbeef'), true)
  assert.equal(timingSafeEqualStr('deadbeef', 'deadbeee'), false)
  assert.equal(pathBasename('C:\\dir\\sub\\file.xlsx', '.xlsx'), 'file')
  assert.equal(pathExtname('a/b/demo.CSV'), '.CSV')
})

test('browser-core 3: pure JS inflateRawPure + ZIP CRC-32 tampering guard + real XLSX/ZIP without node:zlib', async () => {
  for (const data of [
    Buffer.from(''),
    Buffer.from('Amazon,TikTok,Temu,LianLian,招商银行\n'.repeat(800)),
    crypto.randomBytes(32768),
  ]) {
    for (const level of [0, 1, 6, 9]) {
      const deflated = zlib.deflateRawSync(data, { level })
      const inflated = inflateRawPure(new Uint8Array(deflated), { maxOutputLength: Math.max(1, data.length + 16) })
      assert.equal(Buffer.compare(Buffer.from(inflated), data), 0)
    }
  }
  const bomb = zlib.deflateRawSync(Buffer.alloc(512 * 1024, 0x42))
  assert.throws(() => inflateRawPure(new Uint8Array(bomb), { maxOutputLength: 4096 }), /INFLATE_MAX_OUTPUT_EXCEEDED/)
  assert.throws(() => inflateRawPure(new Uint8Array(bomb), { maxOutputLength: 0 }), RangeError)
  assert.throws(() => inflateRawPure(new Uint8Array(bomb), { maxOutputLength: -1 }), RangeError)

  // Dynamic/Fixed block followed immediately by a Stored block via Z_SYNC_FLUSH (tests bitBuf unread-byte rewind)
  const multiStream = await new Promise((resolve, reject) => {
    const z = zlib.createDeflateRaw({ level: 6 })
    const chunks = []
    z.on('data', (c) => chunks.push(c))
    z.on('error', reject)
    z.on('end', () => resolve(Buffer.concat(chunks)))
    z.write(Buffer.from('Amazon,EUR,100.00\n'.repeat(120)))
    z.flush(zlib.constants.Z_SYNC_FLUSH, () => {
      z.write(Buffer.from('STORED-TAIL-PAYLOAD'))
      z.end()
    })
  })
  assert.ok(multiStream.length > 0)
  const expectedMulti = zlib.inflateRawSync(multiStream)
  assert.equal(Buffer.compare(Buffer.from(inflateRawPure(new Uint8Array(multiStream))), expectedMulti), 0)

  // CRC-32 mismatch must reject corrupted/tampered ZIP
  const sampleCsv = 'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net,Payout ID\n2026-10-06,charge,#1081,paid,EUR,12000.00,0.00,0.00,360.00,11640.00,PO-1\n'
  const goodZip = buildTestZip([{ name: 'shopify.csv', data: sampleCsv }], false)
  const badCrcZip = buildTestZip([{ name: 'shopify.csv', data: sampleCsv }], true)

  setRawInflater(inflateRawPure)
  try {
    const okParsed = parseStatementBuffer(goodZip, 'good.zip')
    assert.equal(okParsed.length, 1)
    assert.throws(
      () => parseStatementBuffer(badCrcZip, 'bad.zip'),
      (err) => err instanceof StatementInputError && err.code === 'STATEMENT_INVALID_ARCHIVE',
    )
    const xlsxPath = path.join(SAMPLES_DIR, 'TikTok_Shop_US_202610.xlsx')
    if (fs.existsSync(xlsxPath)) {
      const res = parseStatementBuffer(new Uint8Array(fs.readFileSync(xlsxPath)), 'TikTok_Shop_US_202610.xlsx')
      assert.ok(res.length >= 1 && res[0].platform === 'TikTok Shop')
    }
    const zipPath = path.join(SAMPLES_DIR, 'CrossBorder_5Platforms_202610.zip')
    if (fs.existsSync(zipPath)) {
      const res = parseStatementBuffer(new Uint8Array(fs.readFileSync(zipPath)), 'CrossBorder_5Platforms_202610.zip')
      assert.ok(res.length >= 3)
    }
  } finally {
    setRawInflater(zlib.inflateRawSync)
  }
})

test('browser-core 4: Node 18 compatibility (missing globalThis.crypto) cold-start passes across Node entrypoints', () => {
  const script = `
    Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true, writable: true });
    await import('./lib/statement_shared.js');
    const st = await import('./lib/statement.js');
    const hist = await import('./lib/history.js');
    await import('./index.js');
    const s = st.parseDemoStatements('demo:v9');
    if (s.length !== 7) process.exit(2);
    if (!hist.HISTORY_SCHEMA) process.exit(3);
  `
  execFileSync(process.execPath, ['--input-type=module', '-e', script], { cwd: ROOT, stdio: 'pipe' })
})

test('browser-core 5: P0 security (input.store cannot redirect saveSnapshot) + strict archive month + NA US site + full browser flow', () => {
  assert.equal(PLATFORMS.has('bank_receipt'), true)
  assert.equal(US_ARCHIVE_SITES.has('NA'), true)
  // Mixed single-month + cross-month batch MUST NOT produce an archive month
  assert.equal(getArchiveMonth([{ period: '2026-10' }, { period: '跨期（待核）' }]), undefined)
  assert.equal(getArchiveMonth([{ period: '2026-10' }, { period: '2026-10' }]), '2026-10')

  const summaries = parseDemoStatements('demo:v9')
  assert.equal(summaries.length, 7)
  const consolidated = buildConsolidatedReconcile(summaries, { fxRates: { USD: 7.25 } })
  assert.equal(consolidated.ready, true)
  assert.ok(consolidated.fundChain.stage3.stats.matchedCount >= 1)

  // Verify SHEIN NA is included in US archive KPIs
  const kpis = buildArchiveKpis(summaries, consolidated, { fxRates: { USD: 7.25 } })
  assert.equal(kpis.usSalesUsd, 59500)
  assert.equal(kpis.usTransactionCount, 2)

  // P1-4 regression: EU original EUR + US estimated CAD->CNY->USD MUST be marked mixed_estimated, NOT recorded_orig
  const mixedSourceKpis = buildArchiveKpis(
    [
      { role: 'sales_platform', platform: 'Shopify', site: 'DE', currency: 'EUR', orderCount: 1, taxReportingGrossRef: 10000000000n, anomalies: [] },
      { role: 'sales_platform', platform: 'Amazon', site: 'US', currency: 'CAD', orderCount: 1, taxReportingGrossRef: 10000000000n, anomalies: [] },
    ],
    {
      totals: { grossCny: 1500, refundCny: 0, netSalesCny: 1500, feesCny: 0, payoutCny: 1500 },
      breakdown: [
        { role: 'sales_platform', platform: 'Shopify', site: 'DE', currency: 'EUR', grossCny: 780, grossOrig: 100, orderCount: 1 },
        { role: 'sales_platform', platform: 'Amazon', site: 'US', currency: 'CAD', grossCny: 720, grossOrig: 100, orderCount: 1 },
      ],
    },
    { fxRates: { EUR: 7.8, USD: 7.2 } },
  )
  assert.equal(mixedSourceKpis.currencySource, 'mixed_estimated')

  const serialized = summaries.map(serializeSummary)
  assert.equal(serialized.length, 7)
  const coverage = { totalFiles: 7, salesFiles: 2, walletFiles: 3, bankReceiptFiles: 2 }
  assert.ok(renderDiagnosticReportHtml({ summaries, consolidated, coverage }).includes('跨境月结核对单'))
  assert.ok(renderDiagnosticReportMd({ summaries, consolidated, coverage }).includes('跨境月结核对单'))
  assert.ok(renderAnomaliesCsv({ summaries, consolidated, coverage }).startsWith('\uFEFF'))

  let memEntries = []
  let evilTouched = false
  const browserStore = {
    load: () => memEntries,
    save: (next) => { memEntries = JSON.parse(JSON.stringify(next)) },
    clear: () => { memEntries = [] },
  }
  const evilStore = {
    load: () => { evilTouched = true; return [] },
    save: () => { evilTouched = true },
  }

  // Passing hostile input.store MUST be ignored; only explicit 2nd arg store is honored
  const saved = saveSnapshot({
    store: evilStore,
    month: '2026-11',
    entityName: '深圳星海跨境科技有限公司',
    storeScope: '美区主店',
    ...kpis,
  }, browserStore)
  assert.equal(evilTouched, false, 'input.store must never redirect storage')
  assert.equal(saved.conflict, false)
  assert.equal(loadHistory(browserStore).length, 1)
  assert.ok(computeRolling12m(loadHistory(browserStore)).totalNetSalesCny > 0)

  const annual = buildAnnualSummary(browserStore, { year: 2026 })
  assert.equal(annual.year, 2026)
  assert.ok(renderAnnualSummaryHtml(annual).includes('2026'))
  assert.ok(renderAnnualSummaryMarkdown(annual).includes('2026'))

  const backup = exportArchiveBackup(browserStore)
  assert.equal(backup.recordCount, 1)
  clearHistory(browserStore)
  assert.equal(loadHistory(browserStore).length, 0)
  assert.equal(importArchiveBackup(browserStore, backup, { mode: 'merge_skip', verifyChecksum: true }).imported, 1)
  assert.equal(deleteSnapshot(saved.entry.id, browserStore).deleted, true)
  assert.equal(loadHistory(browserStore).length, 0)

  assert.ok(String(calculate('eu_low_value_parcel', { sellingPriceEur: 25, hsLineCount: 2, vatRate: 0.19 }).scenario).includes('欧盟'))
})
