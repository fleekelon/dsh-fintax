// Sonnet 5.6 红队报告 v0100 回归：P0-1、P1-1~P1-4、P2-2/3/4/6。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { calculate, getAllCalcSpecs } from '../lib/calc.js'
import { buildAnnualSummary } from '../lib/history_core.js'
import { clearImaCache, searchImaKnowledge } from '../lib/ima.js'
import { buildConsolidatedReconcile } from '../lib/report_core.js'
import { getDemoBuffersByKey, parseStatementBuffer } from '../lib/statement_core.js'
import { hasPersonalAccountMarker, isCorporateName, transactionMonth } from '../lib/statement_shared.js'

const impact = (params) => calculate('export_rebate_cancel_impact', { purchaseGrossCny: 113000, exportFobCny: 135600, ...params })

test('P0-1 竹木/电子烟具生效日前沿用原退税率，不得提前按取消测算', () => {
  for (const exportDate of ['2026-12-22', '2027-03-31']) {
    const r = impact({ productCategory: 'bamboo_ecig_24', exportDate, policySimulation: true })
    assert.equal(r.newRebateRate, r.oldRebateRate)
    assert.equal(r.profitDelta, 0)
    assert.equal(r.fobRaiseNeeded, 0)
    assert.equal(r.newMode, 'reduced_rebate')
    assert.equal(r.stageStatus.bambooEcig24CancelEffective, false)
    assert.ok(r.warnings.some((w) => w.includes('尚未生效') && w.includes('2027-04-01')))
    assert.ok(r.warnings.some((w) => w.includes('原退税率待填')))
    assert.ok(r.summaryLine.includes('退税调整尚未生效'))
  }
  const effective = impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01', oldRebateRate: 0.13 })
  assert.equal(effective.newMode, 'deemed_domestic_vat')
  assert.equal(effective.newRebateRate, 0)
  assert.ok(!effective.warnings.some((w) => w.includes('尚未生效')))

  const custom = impact({ productCategory: 'bamboo_ecig_24', exportDate: '2026-12-22', oldRebateRate: 0.13 })
  assert.equal(custom.newRebateRate, 0.13)
  const simulated = impact({ productCategory: 'bamboo_ecig_24', exportDate: '2026-12-22', oldRebateRate: 0.13, newRebateRate: 0 })
  assert.equal(simulated.newMode, 'deemed_domestic_vat')
  assert.ok(simulated.summaryLine.startsWith('【政策模拟，非实际业务结果】'))
})

test('P1-1 常规光伏默认原退税率 9%，各品类生效日前不计下调', () => {
  for (const params of [{ productCategory: 'pv_general', policySimulation: true }, { productCategory: 'pv_general', exportDate: '2026-05-01' }]) {
    const r = impact(params)
    assert.equal(r.oldRebateRate, 0.09)
    assert.equal(r.newRebateRate, 0)
    assert.equal(r.fobRaiseNeeded, 13108)
  }
  for (const productCategory of ['pv_general', 'battery_22']) {
    const r = impact({ productCategory, exportDate: '2026-03-31' })
    assert.equal(r.oldRebateRate, 0.09)
    assert.equal(r.newRebateRate, 0.09)
    assert.equal(r.profitDelta, 0)
  }
  assert.equal(impact({ productCategory: 'battery_22', exportDate: '2026-04-01' }).newRebateRate, 0.06)
  const nev = impact({ productCategory: 'nev_67', policySimulation: true })
  assert.deepEqual([nev.oldRebateRate, nev.newRebateRate, nev.newMode, nev.fobRaiseNeeded], [0.13, 0.09, 'reduced_rebate', 4000])
  assert.equal(impact({ productCategory: 'nev_67', newRebateRate: 0, policySimulation: true }).newRebateRate, 0)
  const spec = getAllCalcSpecs().find((s) => s.code === 'export_rebate_cancel_impact')
  assert.match(spec.fields.find((f) => f.key === 'oldRebateRate').label, /光伏 0\.09/)
  assert.doesNotMatch(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), /光伏 0\.13/)
})

test('P2-6 未选品类按应税电池开征日；筷子提示只给竹木品类', () => {
  const ct = { policySimulation: true, isConsumptionTaxItem: true, hasValidCmaReport: true, meetsNationalStandard: true, cmaScopeCovered: true }
  const early = impact({ ...ct, exportDate: '2026-08-31' })
  assert.equal(early.consumptionTaxApplies, false)
  assert.equal(early.domesticProductionConsumptionTaxCny, 0)
  assert.ok(early.warnings.some((w) => w.includes('尚未开征') && w.includes('2026-09-01')))
  assert.equal(impact({ ...ct, exportDate: '2026-09-01' }).consumptionTaxApplies, true)

  const chopsticks = (r) => r.warnings.some((w) => w.includes('木制一次性筷子'))
  assert.equal(chopsticks(impact({ ...ct, productCategory: 'battery_22', exportDate: '2027-01-05' })), false)
  assert.equal(chopsticks(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-05', oldRebateRate: 0.13 })), true)
})

const HEAD = 'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net,Payout ID,Note'
const shopify = (noteA, noteB) => Buffer.from([
  HEAD,
  '2026-11-06,charge,#1,paid,EUR,1000,0,0,30,970,P1,' + noteA,
  '2026-11-07,charge,#2,paid,EUR,2000,0,0,60,1940,P1,ok',
  '2026-11-08,charge,#3,paid,EUR,3000,0,0,90,2910,P1,' + noteB,
  '2026-11-15,payout,,paid,EUR,5820,0,0,0,5820,P1,ok',
].join('\n'))

test('P1-2 字段中间的落单引号不再吞行，Excel 文本写法与未闭合引号行为保持', () => {
  const clean = parseStatementBuffer(shopify('ok', 'ok'), 'shopify.csv')[0]
  for (const [a, b] of [['24" monitor', '32" monitor'], ['="a,b"', 'ok'], ['"quoted, note"', 'ok']]) {
    const s = parseStatementBuffer(shopify(a, b), 'shopify.csv')[0]
    assert.equal(s.rawRowCount, clean.rawRowCount)
    assert.equal(s.grossSales, clean.grossSales)
    assert.equal(s.statementPayoutDiff, clean.statementPayoutDiff)
  }
  assert.throws(() => parseStatementBuffer(shopify('"unterminated', 'ok'), 'shopify.csv'), { code: 'STATEMENT_INVALID_FILE' })
})

// demo:v9 全链路：按需改写回单日期或本方户名后重新核销。
function reconcileDemo({ bankDate, entityName } = {}) {
  const summaries = getDemoBuffersByKey('demo:v9').flatMap(([fileName, buf]) => {
    let text = Buffer.from(buf).toString('utf8')
    if (bankDate && fileName.includes('BankReceipt')) text = text.replace(/(2026)-(\d\d)-(\d\d)/g, (_m, y, mo, d) => bankDate(y, mo, d))
    if (entityName) text = text.split('深圳星海跨境科技有限公司').join(entityName)
    return parseStatementBuffer(Buffer.from(text), fileName)
  })
  const banks = summaries.filter((s) => s.role === 'bank_receipt')
  return {
    fundChain: buildConsolidatedReconcile(summaries, { fxRates: { USD: 7.22 } }).fundChain,
    bankAnomalies: banks.flatMap((s) => s.anomalies),
  }
}

test('P1-3 紧凑与中文回单日期可核销；认不出的日期给 P1 告警', () => {
  assert.equal(transactionMonth('20261121'), '2026-11')
  assert.equal(transactionMonth('20261121 10:00:00'), '2026-11')
  assert.equal(transactionMonth('20261121100000'), '2026-11')
  assert.equal(transactionMonth('2026年11月21日'), '2026-11')
  assert.equal(transactionMonth('2026年11月31日'), null)
  assert.equal(transactionMonth('20261131'), null)

  const iso = reconcileDemo().fundChain.stage3.stats.matchedCount
  assert.ok(iso > 0)
  for (const bankDate of [(y, m, d) => y + m + d, (y, m, d) => `${y}年${Number(m)}月${Number(d)}日`]) {
    const r = reconcileDemo({ bankDate })
    assert.equal(r.fundChain.stage3.stats.matchedCount, iso)
    assert.deepEqual(r.bankAnomalies, [])
  }
  const unknown = reconcileDemo({ bankDate: (y, m, d) => d + m + y })
  assert.equal(unknown.fundChain.stage3.stats.matchedCount, 0)
  assert.ok(unknown.bankAnomalies.some((a) => a.severity === 'P1-高危' && a.category === '银行回单日期无法识别'))
})

test('P1-4 “个人护理”类企业放行，真实个人私户仍拦截', () => {
  for (const name of [
    '广州美洁个人护理用品有限公司', '个人护理用品（广州）有限公司', '广州个人护理有限公司', '深圳个人防护装备有限公司',
    'Guangzhou Meijie Personal Care Co., Ltd', 'Acme Personal Care Products Ltd',
  ]) {
    assert.equal(hasPersonalAccountMarker(name), false, name)
    assert.equal(isCorporateName(name), true, name)
  }
  for (const name of [
    '张三个人', '个人-张三', '个人账户', '张三（个人）', '张三个人卡（对公户）', '王五个人账户(个体工商户)', '张三个人护理',
    '广州美洁有限公司 个人账户', '个人护理账户 广州美洁有限公司', '个人护理用品有限公司法人个人卡',
    '美洁个人护理用品有限公司，张三个人', '张三个人私户 护理用品有限公司',
    'Li Si Personal Bank', 'Zhang San Personal Account', 'personal care account', 'John personal',
  ]) {
    assert.equal(hasPersonalAccountMarker(name), true, name)
    assert.equal(isCorporateName(name), false, name)
  }

  for (const memo of ['个人所得税手续费返还', '代扣代缴个人所得税', '法人个人所得税代缴']) {
    assert.equal(hasPersonalAccountMarker(memo), false, memo)
  }
  for (const memo of ['个人所得税个人卡', '个人所得税退至个人账户', '私户代缴个人所得税']) {
    assert.equal(hasPersonalAccountMarker(memo), true, memo)
  }

  const base = reconcileDemo().fundChain
  for (const entityName of ['广州美洁个人护理用品有限公司', 'Meijie Personal Care Co. Ltd']) {
    const r = reconcileDemo({ entityName }).fundChain
    assert.equal(r.stage3.stats.matchedCount, base.stage3.stats.matchedCount)
    assert.equal(r.grossCorporateWithdrawCny, base.grossCorporateWithdrawCny)
    assert.equal(r.stage3PersonalWithdrawCny, base.stage3PersonalWithdrawCny)
  }
  const personal = reconcileDemo({ entityName: '张三个人' }).fundChain
  assert.equal(personal.stage3.stats.matchedCount, 0)
  assert.equal(personal.grossCorporateWithdrawCny, 0)
})

test('P2-3 查询里的日期不触发公告号锚点', async (t) => {
  const saved = [process.env.IMA_CLIENT_ID, process.env.IMA_API_KEY]
  process.env.IMA_CLIENT_ID = 'fake-client-sonnet56'
  process.env.IMA_API_KEY = 'fake-key-sonnet56'
  clearImaCache()
  t.after(() => {
    clearImaCache()
    for (const [idx, key] of ['IMA_CLIENT_ID', 'IMA_API_KEY'].entries()) {
      if (saved[idx] === undefined) delete process.env[key]
      else process.env[key] = saved[idx]
    }
  })
  const queries = []
  t.mock.method(globalThis, 'fetch', (_url, init) => {
    queries.push(JSON.parse(init.body).query)
    return Promise.resolve(new Response(JSON.stringify({ code: 0, data: { info_list: [] } })))
  })
  const extra = async (query) => {
    queries.length = 0
    await searchImaKnowledge({ query, knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
    return queries.slice(1)
  }
  for (const [query, anchor] of [
    ['2026年12月24号发出的这批货怎么处理？', '2026年第24号'],
    ['2026年6月25号出口的订单怎么申报？', '2026年第31号'],
    ['2026年12月31号之前要做完什么？', '2026年第31号'],
    ['12月16号那批货怎么处理才对？', '退运'],
    ['12月29号报关的货怎么算账？', '退税率调整'],
    ['12月20号到账的钱怎么记账？', '消费税'],
  ]) assert.ok(!(await extra(query)).includes(anchor), `${query} 不应触发 ${anchor}`)

  assert.ok((await extra('公告2026年第24号的申报表怎么填？')).includes('2026年第24号'))
  assert.ok((await extra('2026年25号公告对零售环节怎么规定？')).includes('2026年第31号'))
  assert.ok((await extra('财政部公告第29号影响哪些产品？')).includes('退税率调整'))
})

test('P2-4 店名缩写 IT 不再触发欧盟 DAC7，意大利站写法仍识别', () => {
  const euTriggered = (storeScope, label = '') => buildAnnualSummary([{
    month: '2026-11', grossCny: 1000, refundCny: 0, netSalesCny: 1000, entityName: 'A公司', entityKey: '91A',
    platforms: ['Shopify'], currencies: ['CNY'], savedAt: '2026-12-01T00:00:00.000Z', storeScope, label,
  }], { year: 2026 }).threeJurisdictions.euDac7.triggered
  for (const scope of ['IT数码专营店', 'IT 数码专营店', 'Best IT Solutions', 'it is a demo']) assert.equal(euTriggered(scope), false, scope)
  for (const scope of ['意大利站', 'IT站', 'Amazon IT', 'amazon.it 店铺', 'Amazon DE']) assert.equal(euTriggered(scope), true, scope)
})

test('P2-2 工具参数说明与引擎默认行为一致', () => {
  const index = readFileSync(new URL('../index.js', import.meta.url), 'utf8')
  assert.ok(!index.includes('apply2027FbaHike=false'))
  assert.ok(index.includes('省略时 entryDate≥2027-01-15 自动计入'))
  const auto = calculate('us_t86_vs_9810_ddp', { sellingPriceUsd: 30, purchaseCostUsd: 8, entryDate: '2027-01-15' })
  assert.ok(JSON.stringify(auto.assumptions).includes('已自动计入该涨价增量'))
})
