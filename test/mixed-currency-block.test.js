// 混币种账单必须真正停止合计：各平台、报告、导出、对话工具、接口和归档都不能出现跨币种相加的数，也不能用 0 顶替。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { apply, createFintaxApiHandler } from '../index.js'
import { bankAmountText, buildConsolidatedReconcile, renderAnomaliesCsv, renderDiagnosticReportHtml, renderDiagnosticReportMd, serializeSummary } from '../lib/report_core.js'
import { getDemoBuffersByKey, parseStatementBuffer } from '../lib/statement_core.js'
import { amountCurrencyCandidates, fmtAmount } from '../lib/statement_shared.js'

const TEMU_HEAD = '订单号,结算时间,站点,币种,经营模式,商品零售价,商家优惠券,退款金额,平台佣金,尾程物流费,应结金额'
const USD_ROW = ['T1', '2026-11-03', 'US', 'USD', '半托管', '100.11', '3.01', '7.02', '10.03', '5.04', '75.01']
const EUR_ROW = ['T2', '2026-11-04', 'DE', 'EUR', '半托管', '200.22', '4.05', '9.06', '20.07', '10.08', '156.96']
const csv = (head, ...rows) => [head, ...rows.map((r) => (Array.isArray(r) ? r.join(',') : r))].join('\n')
const parse = (text, name = 'temu_settlement.csv') => parseStatementBuffer(Buffer.from(text), name)
const temu = (...rows) => parse(csv(TEMU_HEAD, ...rows))[0]
const MIXED = csv(TEMU_HEAD, USD_ROW, EUR_ROW)

// 独立算例：不经引擎，直接按「分」把两行相加，得到不允许出现在任何出口的跨币种合计。
const cents = (v) => Math.round(Number(v) * 100)
const crossSum = (...cols) => ((cols.reduce((n, c) => n + cents(USD_ROW[c]) + cents(EUR_ROW[c]), 0)) / 100).toFixed(2)
const FORBIDDEN = [crossSum(5), crossSum(6), crossSum(7), crossSum(8), crossSum(9), crossSum(8, 9), crossSum(10),
  ((cents(crossSum(5)) - cents(crossSum(6))) / 100).toFixed(2)]
assert.deepEqual(FORBIDDEN, ['300.33', '7.06', '16.08', '30.10', '15.12', '45.22', '231.97', '293.27'])
const assertNoCrossSum = (text, where) => {
  for (const n of FORBIDDEN) assert.equal(new RegExp(`(?<![\\d.])${n.replace('.', '\\.')}(?!\\d)`).test(text), false, `${where} 出现了跨币种合计 ${n}`)
}

test('混币种汇总：所有金额字段为 null，不是相加的数，也不是 0', () => {
  const s = temu(USD_ROW, EUR_ROW)
  assert.deepEqual(s.mixedCurrencies, ['USD', 'EUR'])
  assert.deepEqual(Object.entries(s).filter(([, v]) => typeof v === 'bigint'), [], '汇总里不能留下任何金额')
  assert.equal(s.rawRowCount, 2, '行数仍可用')
  assert.equal(s.site, 'US/DE', '不能只标最后一行的站点')
  const z = serializeSummary(s)
  for (const key of ['grossSales', 'taxReportingGrossRef', 'customerRefund', 'totalFees', 'theoreticalPayout', 'actualPayout', 'statementPayoutDiff', 'horizontalDiffTotal', 'horizontalBalanced']) {
    assert.equal(z[key], null, key)
  }
  assertNoCrossSum(JSON.stringify(z), '接口数据')
})

test('按币种拆开后各自出数，与手算一致', () => {
  const usd = temu(USD_ROW)
  const eur = temu(EUR_ROW)
  assert.deepEqual([usd.currency, fmtAmount(usd.grossSales), fmtAmount(usd.totalFees)], ['USD', '100.11', '15.07'])
  assert.deepEqual([eur.currency, fmtAmount(eur.grossSales), fmtAmount(eur.totalFees)], ['EUR', '200.22', '30.15'])
  const c = buildConsolidatedReconcile([usd, eur], { fxRates: { USD: 7, EUR: 8 } })
  assert.equal(c.ready, true)
  // (100.11−3.01)×7 + (200.22−4.05)×8 = 679.70 + 1569.36
  assert.equal(c.totals.grossCny, 2249.06)
})

test('报告和 CSV：写明未合计、未核对，不出现「✔ 通过」和合计数', () => {
  const summaries = [temu(USD_ROW, EUR_ROW)]
  const consolidated = buildConsolidatedReconcile(summaries, { fxRates: { USD: 7, EUR: 8 } })
  assert.equal(consolidated.ready, false)
  assert.equal(consolidated.totals, undefined)
  assert.deepEqual(consolidated.mixedCurrencySheets.map((m) => m.currencies), [['USD', 'EUR']])
  const md = renderDiagnosticReportMd({ summaries, consolidated })
  const html = renderDiagnosticReportHtml({ summaries, consolidated })
  const table = renderAnomaliesCsv({ summaries, consolidated })
  for (const [where, text] of Object.entries({ md, html })) {
    assert.match(text, /混币种，未合计/, where)
    assert.match(text, /未核对/, where)
    assert.match(text, /混币种账单已停止汇总/, where)
    assert.doesNotMatch(text, /✔ 通过|填写汇率/, where)
    assertNoCrossSum(text, where)
  }
  assertNoCrossSum(table, 'CSV')
  const row = md.split('\n').find((l) => l.startsWith('| Temu'))
  assert.doesNotMatch(row, /0\.00/, '表格不能用 0 顶替')
})

test('同一批里只要有一份混币种，整批不出人民币汇总', () => {
  const healthy = temu(USD_ROW)
  const c = buildConsolidatedReconcile([healthy, temu(USD_ROW, EUR_ROW)], { fxRates: { USD: 7, EUR: 8 } })
  assert.equal(c.ready, false)
  assert.equal(c.totals, undefined)
  assert.equal(c.fundChain, undefined)
})

test('没有币种列也能识别：看站点、看金额自带的符号', () => {
  const noCcy = '订单号,结算时间,站点,经营模式,商品零售价,商家优惠券,退款金额,平台佣金,尾程物流费,应结金额'
  const row = (id, site, a, b) => [id, '2026-11-03', site, '半托管', a, '0', '0', '0', '0', b]
  assert.deepEqual(parse(csv(noCcy, row('T1', 'US', '100', '100'), row('T2', 'DE', '200', '200')))[0].mixedCurrencies, ['USD', 'EUR'])
  assert.deepEqual(parse(csv(noCcy, row('T1', 'US', '$100', '$100'), row('T2', 'US', '€200', '€200')))[0].mixedCurrencies.sort(), ['EUR', 'USD'])
  assert.equal(parse(csv(noCcy, row('T1', 'US', '$100', '$100'), row('T2', 'US', '200', '200')))[0].mixedCurrencies, undefined)
  assert.equal(parse(csv(noCcy, row('T1', 'DE', '100', '100'), row('T2', 'FR', '200', '200')))[0].mixedCurrencies, undefined, '同为欧元的站点不算混')
  // 币种列写 USD，金额却带 €：互相矛盾，也不能合计
  assert.deepEqual(temu(USD_ROW, [...EUR_ROW.slice(0, 2), 'US', 'USD', '半托管', '€200', '0', '0', '0', '0', '€200']).mixedCurrencies, ['USD', 'EUR'])
})

test('金额符号：$ 可以是各种元，¥ 可以是人民币或日元，不误报', () => {
  assert.ok(amountCurrencyCandidates('$1,200.00').includes('CAD'))
  assert.deepEqual(amountCurrencyCandidates('(€20.00)'), ['EUR'])
  assert.deepEqual(amountCurrencyCandidates('100 USD'), ['USD'])
  assert.equal(amountCurrencyCandidates('100.00'), null)
  assert.equal(amountCurrencyCandidates(''), null)
  const cad = ['T1', '2026-11-03', 'CA', 'CAD', '半托管', '$100', '0', '0', '0', '0', '$100']
  assert.equal(temu(cad).mixedCurrencies, undefined)
  assert.equal(temu(cad).currency, 'CAD')
})

test('内置样例逐个平台改一半币种：要么分表，要么停止合计，绝不出现跨币种相加', () => {
  const files = new Map(['demo:all', 'demo:full', 'demo:v9'].flatMap((key) => getDemoBuffersByKey(key)))
  const covered = new Set()
  for (const [name, buf] of files) {
    const original = parseStatementBuffer(buf, name)
    for (const s of original) assert.equal(s.mixedCurrencies, undefined, `${name} 单币种样例不能误报`)
    const lines = Buffer.from(buf).toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
    const head = lines[0].split(',')
    const col = head.findIndex((h) => /^(currency|币种)$/i.test(h.trim()))
    if (col < 0 || original[0].role === 'bank_receipt') continue
    const altered = lines.map((line, i) => {
      const cells = line.split(',')
      if (i % 2 === 0 || cells.length !== head.length) return line
      cells[col] = 'GBP'
      return cells.join(',')
    }).join('\n')
    for (const s of parseStatementBuffer(Buffer.from(altered), name)) {
      if (s.mixedCurrencies) assert.equal(serializeSummary(s).grossSales, null)
      else assert.match(s.currency, /^[A-Z]{3}$/)
    }
    covered.add(original[0].platform)
  }
  assert.ok(covered.size >= 8, [...covered].join('、'))
})

test('默认币种会吞掉空白行的平台：空白行带别的币种符号时停止合计', () => {
  const [name, buf] = getDemoBuffersByKey('demo:v9').find(([n]) => /SHEIN/.test(n))
  const lines = Buffer.from(buf).toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const head = lines[0].split(',')
  const cells = lines[1].split(',')
  cells[head.indexOf('币种')] = ''
  const amount = head.indexOf('销售额')
  cells[amount] = `€${cells[amount]}`
  const out = parseStatementBuffer(Buffer.from([lines[0], cells.join(','), ...lines.slice(2)].join('\n')), name)
  assert.equal(out.length, 1)
  assert.deepEqual(out[0].mixedCurrencies.sort(), ['EUR', 'USD'])
  assert.equal(out[0].grossSales, null)
})

test('认不出的两种代码不能并成一张「待确认币种」合计', () => {
  const [name, buf] = getDemoBuffersByKey('demo:v9').find(([n]) => /WorldFirst/.test(n))
  const lines = Buffer.from(buf).toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const col = lines[0].split(',').indexOf('币种')
  const recode = (line, code) => { const c = line.split(','); c[col] = code; return c.join(',') }
  const [s, ...rest] = parseStatementBuffer(Buffer.from([lines[0], recode(lines[1], 'XQA'), recode(lines[2], 'XQB')].join('\n')), name)
  assert.equal(rest.length, 0)
  assert.equal(s.mixedCurrencies.length, 2)
  assert.deepEqual(Object.entries(s.walletMetrics).filter(([, v]) => typeof v === 'bigint'), [], '钱包指标也要全部停止合计')
  assert.equal(serializeSummary(s).walletMetrics.platformInbound, null)
})

test('外币银行回单：按币种列金额，不显示成人民币 0.00', () => {
  const [name, buf] = getDemoBuffersByKey('demo:v9').find(([n]) => /CMB/.test(n))
  const lines = Buffer.from(buf).toString('utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean)
  const withCcy = (...codes) => parseStatementBuffer(Buffer.from([lines[0], ...codes.map((code, i) => { const c = lines[i + 1].split(','); c[4] = code; return c.join(',') })].join('\n')), name)[0]
  const usd = withCcy('USD', 'USD')
  assert.equal(serializeSummary(usd).totalCreditCny, null)
  assert.equal(bankAmountText(usd, 'creditTotalsByCurrency'), 'USD 180750.00')
  const multi = withCcy('USD', 'CNY')
  assert.equal(serializeSummary(multi).totalCreditCny, null)
  assert.equal(bankAmountText(multi, 'creditTotalsByCurrency'), 'USD 108600.00、CNY 72150.00')
  assert.equal(bankAmountText(withCcy('', ''), 'creditTotalsByCurrency'), '待确认币种')
  assert.equal(serializeSummary(withCcy('CNY', 'CNY')).totalCreditCny, '180750.00')
})

const call = (handler, path, body) => new Promise((resolve, reject) => {
  const req = Readable.from([Buffer.from(JSON.stringify(body))])
  Object.assign(req, { method: 'POST', url: path, headers: { 'content-type': 'application/json' } })
  const res = { writeHead(code) { this.code = code }, end(data) { resolve({ status: this.code, text: String(data), json: JSON.parse(String(data)) }) } }
  Promise.resolve(handler(req, res, { admitted: true })).catch(reject)
})

test('接口：不出合计、不索要汇率、不发归档凭证，归档直接被拒', async () => {
  const handler = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ peer: {} }) }) })
  const files = [{ name: 'temu_settlement.csv', dataBase64: Buffer.from(MIXED).toString('base64') }]
  for (const fxConfirmed of [false, true]) {
    const r = await call(handler, '/api/fintax/parse', { files, fxRates: { USD: 7, EUR: 8 }, fxConfirmed })
    assert.equal(r.status, 200)
    assertNoCrossSum(r.text, '解析接口')
    assert.equal(r.json.consolidated.ready, false)
    assert.equal(r.json.archiveToken, undefined)
    assert.equal(r.json.fxConfirmationNeeded, false, '填汇率解决不了混币种，不应让用户去确认汇率')
    assert.match(r.json.archiveBlockReason, /混有多个币种/)
  }
  const archived = await call(handler, '/api/fintax/history', { files, fxRates: { USD: 7, EUR: 8 }, fxConfirmed: true, month: '2026-11', entityName: '测试主体' })
  assert.equal(archived.status, 400)
})

test('对话工具：单份和多份都不报合计，写明无法计算', async () => {
  const tools = new Map()
  apply({ tools: { register: (tool) => tools.set(tool.name, tool) }, skills: { register: () => {} } })
  const dir = mkdtempSync(join(tmpdir(), 'fintax-mixed-'))
  try {
    const mixed = join(dir, 'temu_settlement.csv')
    const ok = join(dir, 'temu_usd.csv')
    writeFileSync(mixed, MIXED)
    writeFileSync(ok, csv(TEMU_HEAD, USD_ROW))
    const run = (args) => tools.get('fintax_parse_statement').execute({ fx_rates: { USD: 7, EUR: 8 }, ...args })
    const one = await run({ file_path: mixed })
    assert.match(one, /混有多个币种，已停止合计/)
    assert.match(one, /无法计算，不是 0/)
    assert.doesNotMatch(one, /✔ 全部明细行水平守恒通过|理论应放款净额|金额 -/)
    assertNoCrossSum(one, '对话工具')
    const two = await run({ file_paths: [ok, mixed] })
    assert.match(two, /合并汇总已停止/)
    assert.doesNotMatch(two, /尚缺币种|合并人民币总对账 &/)
    assertNoCrossSum(two, '对话工具合并')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
