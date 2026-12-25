// 9 项基线缺陷修复回归测试（工作台重置、空/重复文件、模拟默认假设、竹木0%生效前、欧盟海外仓步骤、Temu负退款与归档阻断、缺日期行、希音误标Temu、Shopify国家分桶）。
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Readable } from 'node:stream'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

import { createFintaxApiHandler } from '../index.js'
import { calculate } from '../lib/calc.js'
import { parseBatch } from '../lib/parse_worker.js'
import { parseStatementBuffer } from '../lib/statement_core.js'
import { detectV9Platform } from '../lib/platforms_v9.js'
import { buildArchiveKpis } from '../lib/archive_kpis.js'
import { buildInitialValues } from '../src/client/calc_specs.js'
import { BASE_CALC_SCENARIOS } from '../src/client/calc_specs_base.js'

const src = (name) => readFileSync(new URL('../src/client/' + name + '.js', import.meta.url), 'utf8')
const stripEsm = (code) => code.replace(/^import\b.*$/gm, '').replace(/^export /gm, '')

function makeApiReq(handler, method, path, body) {
  const req = Readable.from(body === undefined ? [] : [Buffer.from(JSON.stringify(body))])
  Object.assign(req, { method, url: '/api/fintax' + path })
  const out = {}
  return handler(req, {
    writeHead(status, headers) { Object.assign(out, { status, headers }) },
    end(text) { out.data = JSON.parse(text) },
  }).then(() => out)
}

function makeCalcHarness() {
  const state = []
  const refs = []
  let effects = []
  let sIdx = 0
  let rIdx = 0
  let eIdx = 0
  const useState = (init) => {
    const i = sIdx++
    if (!(i in state)) state[i] = typeof init === 'function' ? init() : init
    const setState = (val) => { state[i] = typeof val === 'function' ? val(state[i]) : val }
    return [state[i], setState]
  }
  const useRef = (init) => {
    const i = rIdx++
    if (!(i in refs)) refs[i] = { current: init }
    return refs[i]
  }
  const useEffect = (fn, deps) => {
    const i = eIdx++
    const prev = effects[i]
    const changed = !prev || !deps || deps.some((d, k) => !Object.is(d, prev.deps[k]))
    if (changed) {
      prev?.cleanup?.()
      effects[i] = { deps, cleanup: fn() }
    }
  }
  const useCallback = (fn) => fn
  const h = (type, props, ...children) => ({ type, props: props || {}, children: children.flat() })
  const sandbox = {
    h, useState, useRef, useEffect, useCallback,
    CALC_SCENARIOS: BASE_CALC_SCENARIOS,
    buildInitialValues,
    fieldApplies: () => true,
    callApi: async () => ({ result: null }),
    useLatestRequest: () => [() => ({ signal: undefined, isCurrent: () => true }), () => {}],
    ConfidenceBadge: () => null,
    Icon: () => null,
    Object, Array, String, Number, Boolean, Math, JSON, Date, Set, Map,
  }
  runInNewContext(stripEsm(src('tab_calc')), sandbox)
  const render = (props) => {
    sIdx = 0; rIdx = 0; eIdx = 0
    return sandbox.CalculatorTab(props)
  }
  return { state, render }
}

const findAll = (node, pred, acc = []) => {
  if (!node || typeof node !== 'object') return acc
  if (pred(node)) acc.push(node)
  if (Array.isArray(node.children)) node.children.forEach((c) => findAll(c, pred, acc))
  return acc
}

test('修复1：CalculatorTab 换客户/重置时清空表单与旧结果，且保留 0/2/8 槽位顺序', () => {
  const { state, render } = makeCalcHarness()
  const baseProps = { t: {}, isZh: true, onCopyText: () => {}, copiedKey: '', calcSeed: null, localResetNonce: 0 }
  const firstCode = BASE_CALC_SCENARIOS[0].code
  render(baseProps)
  // 模拟用户输入金额并已有旧结果
  state[2] = { ...state[2], [firstCode]: { ...state[2][firstCode], reportedGrossRevenue: '999999' } }
  state[5] = true
  state[3] = true
  state[4] = true
  state[8] = { summaryLine: '旧客户结果' }
  render({ ...baseProps, localResetNonce: 1 })
  assert.equal(state[2][firstCode].reportedGrossRevenue, buildInitialValues(BASE_CALC_SCENARIOS[0]).reportedGrossRevenue)
  assert.equal(state[5], false)
  assert.equal(state[3], false)
  assert.equal(state[4], false)
  assert.equal(state[8], null)

  // 点击「重置表单」次按钮清空当前场景且不破坏槽位
  state[2] = { ...state[2], [firstCode]: { ...state[2][firstCode], reportedGrossRevenue: '123456' } }
  state[8] = { summaryLine: '临时结果' }
  const view = render({ ...baseProps, localResetNonce: 1 })
  const resetBtn = findAll(view, (n) => n.type === 'button' && n.children.includes('重置表单'))[0]
  assert.ok(resetBtn, '应提供重置表单次按钮')
  resetBtn.props.onClick()
  assert.equal(state[2][firstCode].reportedGrossRevenue, buildInitialValues(BASE_CALC_SCENARIOS[0]).reportedGrossRevenue)
  assert.equal(state[8], null)

  // 校验 main.js 与 tab_audit.js 已接入 onBatchChanged / batchResetNonce
  assert.match(src('main'), /batchResetNonce/)
  assert.match(src('main'), /onBatchChanged/)
  assert.match(src('tab_audit'), /onBatchChanged\?\.\(\)/)
})

test('修复2：桌面端单空文件不拒整批、非法 Base64 仍报错、逐字节重复文件去重', async () => {
  const validCsv = [
    'Created,ID,Type,Description,Currency,Amount,Fee,Net',
    '2026-11-03,ch_dup1,charge,Sale,CNY,100,0,100',
  ].join('\n')
  const validB64 = Buffer.from(validCsv, 'utf8').toString('base64')
  const handler = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ peer: {} }) }) })

  // 空文件 + 有效文件混传：HTTP 200，空文件标记 EMPTY_FILE，有效文件正常解析
  const mixed = await makeApiReq(handler, 'POST', '/parse', {
    reportFormat: 'data',
    files: [
      { name: 'empty.csv', dataBase64: '' },
      { name: 'valid.csv', dataBase64: validB64 },
    ],
  })
  assert.equal(mixed.status, 200)
  assert.equal(mixed.data.coverage.complete, false)
  assert.equal(mixed.data.coverage.files[0].code, 'EMPTY_FILE')
  assert.equal(mixed.data.coverage.files[1].status, 'parsed')
  assert.equal(mixed.data.summaries[0].grossSales, '100.00')

  // 非法 Base64 仍拦截
  const bad = await makeApiReq(handler, 'POST', '/parse', {
    reportFormat: 'data',
    files: [{ name: 'bad.csv', dataBase64: '%%%%' }],
  })
  assert.equal(bad.status, 400)
  assert.equal(bad.data.code, 'INVALID_FILE_DATA')

  // 逐字节重复文件标记 DUPLICATE_FILE 且不翻倍汇总
  const dup = parseBatch({
    files: [
      { name: 'a.csv', dataBase64: validB64 },
      { name: 'b.csv', dataBase64: validB64 },
    ],
    platform: 'auto',
    options: {},
    reportFormat: 'data',
  })
  assert.equal(dup.coverage.complete, false)
  assert.equal(dup.coverage.files[0].status, 'parsed')
  assert.equal(dup.coverage.files[1].code, 'DUPLICATE_FILE')
  assert.equal(dup.coverage.files[1].duplicateOf, 1)
  assert.equal(dup.summaries.length, 1)
  assert.equal(dup.summaries[0].grossSales, '100.00')
})

test('修复3：新能源未填日期模拟显式返回 oldRebateRateAssumed 与 assumedEffectiveFrom', () => {
  const r = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'nev_67', policySimulation: true,
  })
  assert.equal(r.oldRebateRateAssumed, true)
  assert.equal(r.assumedEffectiveFrom, '2027-04-01')
  assert.match(r.summaryLine, /【政策模拟，非实际业务结果】未填出口日期，假设 2027-04-01 起的调整已生效（按默认假设退税率 13%→9%）｜/)

  const explicit = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'nev_67', exportDate: '2027-04-01',
  })
  assert.equal(explicit.oldRebateRateAssumed, false)
  assert.equal(explicit.assumedEffectiveFrom, null)

  // CalculatorTab 横幅追加默认假设提示（保留原文）
  const { render } = makeCalcHarness()
  const view = render({ t: {}, isZh: true, onCopyText: () => {}, copiedKey: '', calcSeed: null })
  assert.ok(view)
  const tabCalcSrc = src('tab_calc')
  assert.match(tabCalcSrc, /当前原退税率为未填日期时的默认假设值/)
})

test('修复4：竹木原退税率 0% 生效前不进入视同内销征税（profitDelta=0）', () => {
  const early = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'bamboo_ecig_24',
    exportDate: '2027-03-31', oldRebateRate: 0,
  })
  assert.equal(early.newMode, 'exempt_no_refund')
  assert.equal(early.profitDelta, 0)
  assert.equal(early.newVatPayable, 0)
  assert.ok(!early.warnings.some((w) => w.includes('第 11 号公告第七条征税')))
  assert.ok(early.warnings.some((w) => w.includes('未计取消/下调影响')))

  // 已到生效日且主动填 0% 按征税对比时应附带提示
  const after = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'bamboo_ecig_24',
    exportDate: '2027-04-01', oldRebateRate: 0, cancelAppliesDeemedDomesticVat: true,
  })
  assert.equal(after.newMode, 'deemed_domestic_vat')
  assert.ok(after.warnings.some((w) => w.includes('原退税率填写为 0%')))
})

test('修复5：欧盟超 €150 传入综合履约成本时不再输出失真加法等式', () => {
  const override = calculate('eu_low_value_parcel', {
    sellingPriceEur: 200, vatRate: 0.19, purchaseCostEur: 18, euWarehouseTotalLogisticsEur: 8,
  })
  assert.equal(override.exceeds150Threshold, true)
  const whStep = override.steps.find((s) => s.includes('【欧盟海外仓 · 一般贸易测算】'))
  assert.ok(whStep && whStep.includes('直接传入合计') && !whStep.includes('头程 €0 +'))
  assert.ok(override.assumptions.some((a) => a.includes('euWarehouseTotalLogisticsEur')))

  const itemized = calculate('eu_low_value_parcel', {
    sellingPriceEur: 200, vatRate: 0.19, purchaseCostEur: 18, euWarehouseFirstLegEur: 2, euWarehouseLocalDeliveryEur: 4, euWarehouseStorageEur: 1,
  })
  assert.ok(itemized.steps.some((s) => s.includes('头程 €2 + 一般贸易关税')))
})

test('修复6：Temu 负号/括号退款净额正常，且水平守恒失败阻断生成 archiveToken', async () => {
  const makeTemu = (refCell, netCell) => [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,售后退款,技术服务费,应结金额',
    '2026-11-05,T-1,半托管,销售结算,US,USD,100.00,0.00,10.00,90.00',
    `2026-11-06,T-2,半托管,售后退款,US,USD,0.00,${refCell},0.00,${netCell}`,
  ].join('\n')
  for (const [refCell, netCell] of [['-20.00', '-20.00'], ['"(20.00)"', '"(20.00)"']]) {
    const [s] = parseStatementBuffer(Buffer.from(makeTemu(refCell, netCell), 'utf8'), 'temu_ref.csv')
    assert.equal(s.grossSales, 10000000000n)
    assert.equal(s.customerRefund, 2000000000n)
    assert.equal(s.grossSales - s.customerRefund, 8000000000n)
    assert.equal(s.theoreticalPayout, 7000000000n)
    assert.equal(s.horizontalDiffTotal, 0n)
    assert.equal(s.anomalies.some((a) => a.category.includes('水平守恒校验失败')), false)
  }

  // 水平守恒失败拦截归档
  const badTemu = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,售后退款,技术服务费,应结金额',
    '2026-11-05,T-BAD,半托管,销售结算,US,USD,100.00,0.00,10.00,50.00',
  ].join('\n')
  const handler = createFintaxApiHandler({ getConnection: () => ({ admit: () => ({ peer: {} }) }) })
  const res = await makeApiReq(handler, 'POST', '/parse', {
    reportFormat: 'data',
    fxRates: { USD: 7.2 },
    fxConfirmed: true,
    files: [{ name: 'temu_bad.csv', dataBase64: Buffer.from(badTemu, 'utf8').toString('base64') }],
  })
  assert.equal(res.status, 200)
  assert.equal(res.data.archiveToken, undefined)
  assert.match(res.data.archiveBlockReason, /守恒校验失败|异常负退款/)
})

test('修复7：有效金额行缺失日期时账期置为「待确认期间」并触发 P0 阻断', () => {
  const csv = [
    'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net,Payout ID',
    '2026-11-05,charge,#1,paid,EUR,100.00,0.00,0.00,3.00,97.00,P1',
    ',charge,#2,paid,EUR,50.00,0.00,0.00,1.50,48.50,P1',
  ].join('\n')
  const [s] = parseStatementBuffer(Buffer.from(csv, 'utf8'), 'shopify_missing_date.csv')
  assert.equal(s.period, '待确认期间')
  assert.ok(s.anomalies.some((a) => a.severity === 'P0-阻断' && a.category === '存在缺失日期的有效交易行'))
})

test('修复8：文件名含「希音」/shein 的 Temu 账单正确识别为 Temu', () => {
  const temuCsv = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,供货结算价,尾程物流费,履约罚款,应结金额',
    '2026-11-05,TM-1,半托管,销售结算,US,USD,100.00,0.00,10.00,0.00,90.00',
  ].join('\n')
  for (const name of ['希音_202611_实为Temu.csv', 'shein_export_202611.csv']) {
    const [s] = parseStatementBuffer(Buffer.from(temuCsv, 'utf8'), name)
    assert.equal(s.platform, 'Temu')
  }
  const genericRows = [
    ['结算日期', '订单号', '合作模式', '账务类型', '站点', '币种', '商品零售价', '结算净额'],
    ['2026-11-05', '1001', '半托管', '结算', 'US', 'USD', '100.00', '90.00'],
  ]
  assert.equal(detectV9Platform(genericRows[0], 'shein_only_name.csv', genericRows)?.score, 2)
})

test('修复9：Shopify 含国家列/文件名站点分桶隔离非美美元销售，无国家列追加 P2 提醒', () => {
  const withCountry = [
    'Transaction Date,Type,Order,Financial Status,Shipping Country,Currency,Amount,Discount Amount,Tax,Fee,Net',
    '2026-11-05,charge,#1,paid,United States,USD,100.00,0.00,0.00,3.00,97.00',
    '2026-11-06,charge,#2,paid,Australia,USD,200.00,0.00,0.00,6.00,194.00',
  ].join('\n')
  const rows = parseStatementBuffer(Buffer.from(withCountry, 'utf8'), 'shopify_multi.csv')
  assert.equal(rows.length, 2)
  const us = rows.find((x) => x.site === 'US')
  const au = rows.find((x) => x.site === 'AU')
  assert.ok(us && au)
  const mapped = rows.map((s) => ({ role: 'sales_platform', platform: s.platform, site: s.site, currency: s.currency, grossOrig: Number(s.grossSales) / 1e8, grossCny: (Number(s.grossSales) / 1e8) * 7.2, orderCount: s.orderCount }))
  const kpi = buildArchiveKpis(mapped, { breakdown: mapped, totals: { grossCny: 300 * 7.2 } })
  assert.equal(kpi.usSalesUsd, 100)

  const auFile = [
    'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net',
    '2026-11-06,charge,#2,paid,USD,200.00,0.00,0.00,6.00,194.00',
  ].join('\n')
  const [auOnly] = parseStatementBuffer(Buffer.from(auFile, 'utf8'), 'Shopify_AU_202611.csv')
  assert.equal(auOnly.site, 'AU')
  assert.equal(auOnly.anomalies.some((a) => a.category.includes('未含收货国家')), false)

  const [noCountry] = parseStatementBuffer(Buffer.from(auFile, 'utf8'), 'Shopify_export.csv')
  assert.equal(noCountry.site, 'DTC')
  assert.ok(noCountry.anomalies.some((a) => a.severity === 'P2-关注' && a.category.includes('未含收货国家')))
})

test('红队漏洞1：作废/弃单/备忘/未捕获行缺失日期不误杀正常账单', () => {
  // Shopify：有日期已付订单 + 缺日期 abandoned/voided 弃单
  const shopifyCsv = [
    'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net,Payout ID',
    '2026-11-05,charge,#1,paid,EUR,100.00,0.00,0.00,3.00,97.00,P1',
    ',charge,#2,abandoned,EUR,50.00,0.00,0.00,0.00,0.00,',
    ',charge,#3,voided,EUR,30.00,0.00,0.00,0.00,0.00,',
  ].join('\n')
  const [shp] = parseStatementBuffer(Buffer.from(shopifyCsv, 'utf8'), 'shopify_ok_with_void.csv')
  assert.equal(shp.period, '2026-11')
  assert.equal(shp.anomalies.some((a) => a.category === '存在缺失日期的有效交易行'), false)
  assert.equal(shp.uncapturedVoidExcluded, 8000000000n)

  // PayPal：Completed 有日期 + Pending/Memo 缺日期
  const paypalCsv = [
    'Date,Name,Type,Status,Currency,Gross,Fee,Net,Sales Tax,Transaction ID,Balance Impact',
    '2026-11-03,Buyer,Express Checkout Payment,Completed,USD,100.00,-3.00,97.00,0.00,PP-1,Credit',
    ',Buyer,Express Checkout Payment,Pending,USD,20.00,0.00,20.00,0.00,PP-2,Credit',
    ',Note,General Memo,Completed,USD,15.00,0.00,15.00,0.00,PP-3,Memo',
  ].join('\n')
  const [pp] = parseStatementBuffer(Buffer.from(paypalCsv, 'utf8'), 'paypal_ok_with_void.csv')
  assert.equal(pp.period, '2026-11')
  assert.equal(pp.anomalies.some((a) => a.category === '存在缺失日期的有效交易行'), false)

  // Lazada：已结算 Item Price 有日期 + Cancelled 缺日期
  const lazadaCsv = [
    'Transaction Date,Transaction Type,Fee Name,Order No,Amount,VAT in Amount,Statement,Paid Status,Currency,Site',
    '2026-11-08,Orders-Item Price,Item Price Credit,LZ-1,100.00,0.00,,Paid,MYR,MY',
    ',Orders-Item Price,Item Price Credit,LZ-2,40.00,0.00,,Cancelled,MYR,MY',
  ].join('\n')
  const [lz] = parseStatementBuffer(Buffer.from(lazadaCsv, 'utf8'), 'lazada_ok_with_void.csv')
  assert.equal(lz.period, '2026-11')
  assert.equal(lz.anomalies.some((a) => a.category === '存在缺失日期的有效交易行'), false)

  // Stripe：已捕获 charge 有日期 + uncaptured 缺日期
  const stripeCsv = [
    'id,type,created,currency,amount,fee,net,status,captured,description',
    'ch_1,charge,2026-11-05,USD,100.00,3.00,97.00,succeeded,true,Sale',
    'ch_2,charge,,USD,50.00,0.00,50.00,uncaptured,false,Auth',
  ].join('\n')
  const [str] = parseStatementBuffer(Buffer.from(stripeCsv, 'utf8'), 'stripe_ok_with_void.csv')
  assert.equal(str.period, '2026-11')
  assert.equal(str.anomalies.some((a) => a.category === '存在缺失日期的有效交易行'), false)

  // Bank receipt：已完成贷方有日期 + 失败/作废行缺日期
  const bankCsv = [
    '交易日期,银行回单号,本方户名,本方账号,贷方发生额,借方发生额,币种,状态,摘要',
    '2026-11-12,CMB-1,深圳市示例贸易有限公司,622500001234,1000.00,0.00,CNY,成功,回款',
    ',CMB-2,深圳市示例贸易有限公司,622500001234,200.00,0.00,CNY,失败,退回',
  ].join('\n')
  const [bank] = parseStatementBuffer(Buffer.from(bankCsv, 'utf8'), 'cmb_bank_receipt.csv')
  assert.equal(bank.period, '2026-11')
  assert.equal(bank.anomalies.some((a) => a.category === '存在缺失日期的有效交易行'), false)
})

test('红队漏洞2：exportRebateCancelImpact 输出 beforeRebateChange 与 rebateEffectiveDate，供 Tax.tsx 精准提示', () => {
  const early = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'bamboo_ecig_24',
    exportDate: '2027-03-31', oldRebateRate: 0,
  })
  assert.equal(early.beforeRebateChange, true)
  assert.equal(early.rebateEffectiveDate, '2027-04-01')

  const after = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'bamboo_ecig_24',
    exportDate: '2027-04-01', oldRebateRate: 0,
  })
  assert.equal(after.beforeRebateChange, false)
  assert.equal(after.rebateEffectiveDate, '2027-04-01')

  const manual = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, exportDate: '2027-03-31',
    oldRebateRate: 0.13, newRebateRate: 0,
  })
  assert.equal(manual.beforeRebateChange, false)
  assert.equal(manual.rebateEffectiveDate, null)

  const pending = calculate('export_rebate_cancel_impact', {
    purchaseGrossCny: 113000, exportFobCny: 135600, productCategory: 'bamboo_ecig_24',
  })
  assert.equal(pending.beforeRebateChange, null)
  assert.equal(pending.rebateEffectiveDate, null)
})

test('红队漏洞3：Temu 全表负扣减（dedSign=-1）中同行/独立行正退款均归一为正退款额', () => {
  // 同行正退款 + 负佣金（全表 dedSign = -1n）
  const sameRowCsv = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,售后退款,技术服务费,应结金额',
    '2026-11-05,T-NEG-1,半托管,销售结算,US,USD,100.00,0.00,-10.00,90.00',
    '2026-11-06,T-NEG-2,半托管,销售结算,US,USD,100.00,20.00,-10.00,70.00',
  ].join('\n')
  const [same] = parseStatementBuffer(Buffer.from(sameRowCsv, 'utf8'), 'temu_neg_same_row.csv')
  assert.equal(same.grossSales, 20000000000n)
  assert.equal(same.customerRefund, 2000000000n)
  assert.equal(same.platformCommission, 2000000000n)
  assert.equal(same.theoreticalPayout, 16000000000n)
  assert.equal(same.horizontalDiffTotal, 0n)

  // 独立行正退款（存在应结金额列但该行单元格留空，hasNetCol=false）
  const noNetCsv = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,售后退款,技术服务费,应结金额',
    '2026-11-05,T-NEG-3,半托管,销售结算,US,USD,100.00,0.00,-10.00,90.00',
    '2026-11-06,T-NEG-4,半托管,售后退款,US,USD,0.00,20.00,0.00,',
  ].join('\n')
  const [noNet] = parseStatementBuffer(Buffer.from(noNetCsv, 'utf8'), 'temu_neg_no_net.csv')
  assert.equal(noNet.grossSales, 10000000000n)
  assert.equal(noNet.customerRefund, 2000000000n)
  assert.equal(noNet.grossSales - noNet.customerRefund, 8000000000n)
})

test('红队漏洞4：Shopify 文件名小写普通词不误归站、多国名不瞎猜、新增国家映射与冷门国家不冒充美国', () => {
  const noCountryCsv = [
    'Transaction Date,Type,Order,Financial Status,Currency,Amount,Discount Amount,Tax,Fee,Net',
    '2026-11-06,charge,#1,paid,USD,200.00,0.00,0.00,6.00,194.00',
  ].join('\n')
  for (const name of ['shopify_be_checked.csv', 'shopify_it_export.csv', 'shopify_us_checked.csv', 'US_UK_orders.csv']) {
    const [s] = parseStatementBuffer(Buffer.from(noCountryCsv, 'utf8'), name)
    assert.equal(s.site, 'DTC', `${name} 不应误归站`)
  }
  const [explicitBe] = parseStatementBuffer(Buffer.from(noCountryCsv, 'utf8'), 'shopify-BE-202611.csv')
  assert.equal(explicitBe.site, 'BE')
  const [explicitIt] = parseStatementBuffer(Buffer.from(noCountryCsv, 'utf8'), 'shopify_IT_202611.csv')
  assert.equal(explicitIt.site, 'IT')

  const intlCsv = [
    'Transaction Date,Type,Order,Financial Status,Shipping Country,Currency,Amount,Discount Amount,Tax,Fee,Net',
    '2026-11-05,charge,#1,paid,United States,USD,100.00,0.00,0.00,3.00,97.00',
    '2026-11-06,charge,#2,paid,Brazil,USD,200.00,0.00,0.00,6.00,194.00',
    '2026-11-07,charge,#3,paid,Iceland,USD,150.00,0.00,0.00,4.50,145.50',
  ].join('\n')
  const rows = parseStatementBuffer(Buffer.from(intlCsv, 'utf8'), 'shopify_intl.csv')
  assert.equal(rows.find((x) => x.site === 'US')?.grossSales, 10000000000n)
  assert.equal(rows.find((x) => x.site === 'BR')?.grossSales, 20000000000n)
  assert.equal(rows.find((x) => x.site === 'NON_US_OTHER')?.grossSales, 15000000000n)
  const mapped = rows.map((s) => ({
    role: 'sales_platform', platform: s.platform, site: s.site, currency: s.currency,
    grossOrig: Number(s.grossSales) / 1e8, grossCny: (Number(s.grossSales) / 1e8) * 7.2, orderCount: s.orderCount,
  }))
  const kpi = buildArchiveKpis(mapped, { breakdown: mapped, totals: { grossCny: 450 * 7.2 } })
  assert.equal(kpi.usSalesUsd, 100)
})

test('红队漏洞5：SHEIN 通用表头不被 Temu 抢走，且带 Temu 专属列的账单即便文件名含希音/shein 仍必认 Temu', () => {
  const genericShein = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,应结金额',
    '2026-11-05,ORD-1,半托管,销售结算,US,USD,100.00,90.00',
  ].join('\n')
  const [shn] = parseStatementBuffer(Buffer.from(genericShein, 'utf8'), 'shein_202611.csv')
  assert.equal(shn.platform, 'SHEIN')

  const shnIdCsv = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,应结金额',
    '2026-11-05,SHN-1,半托管,销售结算,US,USD,100.00,90.00',
  ].join('\n')
  const [shn2] = parseStatementBuffer(Buffer.from(shnIdCsv, 'utf8'), 'shein_202611.csv')
  assert.equal(shn2.platform, 'SHEIN')

  const temuExclusive = [
    '结算时间,订单号,经营模式,账务类型,站点,币种,商品零售价,供货结算价,尾程物流费,履约罚款,应结金额',
    '2026-11-05,SHN-9,半托管,销售结算,US,USD,100.00,0.00,10.00,0.00,90.00',
  ].join('\n')
  for (const name of ['希音_202611.csv', 'shein_202611.csv']) {
    const [tm] = parseStatementBuffer(Buffer.from(temuExclusive, 'utf8'), name)
    assert.equal(tm.platform, 'Temu')
  }
})
