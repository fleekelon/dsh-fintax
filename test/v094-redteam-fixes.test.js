import test from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { fmtAmount, parseStatementBuffer, readTabularSheetsFromBuffer } from '../lib/statement.js'
import { parseBankReceiptRows, reconcileStage3 } from '../lib/bank_receipt.js'
import { parseV9PlatformRows } from '../lib/platforms_v9.js'
import { computeRolling12m } from '../lib/history.js'
import { renderRollingTrendReportHtml } from '../lib/report.js'
import { exportRebateCancelImpact } from '../lib/calc.js'

function csvRows(lines, fileName = 'test.csv') {
  return readTabularSheetsFromBuffer(Buffer.from(lines.join('\n'), 'utf8'), fileName).sheets[0][1]
}

function buildZip(entries) {
  const local = []
  const central = []
  let off = 0
  for (const [name, txt] of entries) {
    const nb = Buffer.from(name, 'utf8')
    const raw = Buffer.from(txt, 'utf8')
    const comp = deflateRawSync(raw)
    const lh = Buffer.alloc(30)
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8)
    lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nb.length, 26)
    local.push(lh, nb, comp)
    const ch = Buffer.alloc(46)
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(8, 10)
    ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(off, 42)
    central.push(ch, nb)
    off += lh.length + nb.length + comp.length
  }
  const cd = Buffer.concat(central)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(entries.length, 8); eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(off, 16)
  return Buffer.concat([...local, cd, eocd])
}

test('[v0.9.4 Bug1 P0] 银行借方冲正币种为空或无法识别时按 UNKNOWN fail-closed 冻结外币回单，显式异币种不误伤', () => {
  const [llUsd] = parseV9PlatformRows('lianlian', csvRows([
    '交易时间,连连流水号,交易类型,收款户名,收款银行账号,收款银行,币种,提现金额,手续费,净额,结汇汇率,实收人民币,状态',
    '2026-11-20,LL-WD-USD1,结汇提现,深圳星海跨境科技有限公司,755901238821,招商银行,USD,10000.00,0.00,-10000.00,1.0000,10000.00,Completed',
  ]), { fileName: 'll_usd.csv' })
  // 1a) 有币种列但借方冲正行币种空白：不得回退 CNY，必须冻结同日同户同额 USD 贷方回单
  const bankBlankDebit = parseBankReceiptRows(csvRows([
    '交易日期,贷方发生额,借方发生额,币种,手续费,对方户名,本方户名,本方账号,摘要,银行回单号,关联流水号',
    '2026-11-20,10000.00,0.00,USD,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,入账 LL-WD-USD1,CMB-CR-1,LL-WD-USD1',
    '2026-11-20,0.00,10000.00,,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,退汇冲正,CMB-DR-1,',
  ]), { fileName: 'cmb_blank_dr.csv', bank: 'CMB' })
  assert.equal(bankBlankDebit.debitReversals.length, 1)
  assert.equal(bankBlankDebit.debitReversals[0].currency, 'UNKNOWN')
  assert.equal(bankBlankDebit.debitReversals[0].blankCurrency, true)
  const resBlank = reconcileStage3([llUsd], [bankBlankDebit], { fxRates: { USD: 7.2 } })
  assert.equal(resBlank.stage3MatchedCny, 0)
  assert.equal(resBlank.abnormalReceipts.filter((x) => x.status === 'debit_reversed').length, 1)

  // 1b) 借方冲正行币种无法识别：同样按 UNKNOWN 保守冻结
  const bankBadCcyDebit = parseBankReceiptRows(csvRows([
    '交易日期,贷方发生额,借方发生额,币种,手续费,对方户名,本方户名,本方账号,摘要,银行回单号,关联流水号',
    '2026-11-20,10000.00,0.00,USD,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,入账 LL-WD-USD1,CMB-CR-1,LL-WD-USD1',
    '2026-11-20,0.00,10000.00,INVALID???,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,退汇冲正,CMB-DR-2,',
  ]), { fileName: 'cmb_bad_dr.csv', bank: 'CMB' })
  assert.equal(bankBadCcyDebit.debitReversals[0].currency, 'UNKNOWN')
  const resBad = reconcileStage3([llUsd], [bankBadCcyDebit], { fxRates: { USD: 7.2 } })
  assert.equal(resBad.stage3MatchedCny, 0)
  assert.equal(resBad.abnormalReceipts.filter((x) => x.status === 'debit_reversed').length, 1)

  // 1c) 无币种列且无表头/上下文币种：借方冲正 currency 必须为 UNKNOWN，而非 CNY
  const bankNoCcyCol = parseBankReceiptRows(csvRows([
    '交易日期,贷方发生额,借方发生额,手续费,对方户名,本方户名,本方账号,摘要,银行回单号,关联流水号',
    '2026-11-20,0.00,10000.00,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,退汇冲正,CMB-DR-3,',
  ]), { fileName: 'cmb_noccy.csv', bank: 'CMB' })
  assert.equal(bankNoCcyCol.debitReversals[0].currency, 'UNKNOWN')

  // 1d) 显式 CNY 借方冲正不得误伤显式 USD 贷方回单；显式 USD 借方冲正必须冻结 USD 回单
  const bankExplicitCny = parseBankReceiptRows(csvRows([
    '交易日期,贷方发生额,借方发生额,币种,手续费,对方户名,本方户名,本方账号,摘要,银行回单号,关联流水号',
    '2026-11-20,10000.00,0.00,USD,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,入账 LL-WD-USD1,CMB-CR-1,LL-WD-USD1',
    '2026-11-20,0.00,10000.00,CNY,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,退汇冲正,CMB-DR-CNY,',
  ]), { fileName: 'cmb_explicit_cny.csv', bank: 'CMB' })
  assert.equal(bankExplicitCny.debitReversals[0].currency, 'CNY')
  const resCnyDiff = reconcileStage3([llUsd], [bankExplicitCny], { fxRates: { USD: 7.2 } })
  assert.equal(resCnyDiff.abnormalReceipts.filter((x) => x.status === 'debit_reversed').length, 0)

  const bankExplicitUsd = parseBankReceiptRows(csvRows([
    '交易日期,贷方发生额,借方发生额,币种,手续费,对方户名,本方户名,本方账号,摘要,银行回单号,关联流水号',
    '2026-11-20,10000.00,0.00,USD,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,入账 LL-WD-USD1,CMB-CR-1,LL-WD-USD1',
    '2026-11-20,0.00,10000.00,USD,0.00,连连银通,深圳星海跨境科技有限公司,755901238821,退汇冲正,CMB-DR-USD,',
  ]), { fileName: 'cmb_explicit_usd.csv', bank: 'CMB' })
  const resUsdSame = reconcileStage3([llUsd], [bankExplicitUsd], { fxRates: { USD: 7.2 } })
  assert.equal(resUsdSame.stage3MatchedCny, 0)
  assert.equal(resUsdSame.abnormalReceipts.filter((x) => x.status === 'debit_reversed').length, 1)
})

test('[v0.9.4 Bug2 P1] ZIP 批量解析传内层安全基名，依赖文件名的渠道识别与路径穿越防护均生效', () => {
  const pingPongCsv = [
    '交易时间,流水号,交易类型,收款户名,收款银行账号,收款银行,币种,提现金额,手续费,净额,结汇汇率,实收人民币,状态',
    '2026-11-18,WD-202611-01,结汇提现,深圳星海跨境科技有限公司,755901238821,招商银行,USD,5000.00,15.00,-5000.00,7.2200,35991.70,Completed',
  ].join('\n')
  const lazadaCsv = [
    'Transaction Date,Order No.,Fee Name,Amount,Currency',
    '2026-11-12,LZ-9001,Order Revenue,300.00,MYR',
  ].join('\n')

  // 对照：裸文件名无渠道提示时，PingPong 会误判为其他钱包、Lazada 会直接报 STATEMENT_UNKNOWN_FORMAT
  const barePp = parseStatementBuffer(Buffer.from(pingPongCsv, 'utf8'), 'monthly_bundle.csv')
  assert.notEqual(barePp[0]?.platform, 'PingPong')
  assert.throws(
    () => parseStatementBuffer(Buffer.from(lazadaCsv, 'utf8'), 'monthly_bundle.csv'),
    { code: 'STATEMENT_UNKNOWN_FORMAT' },
  )

  // 外层用无品牌提示的包名，内层包含路径穿越片段与渠道文件名提示
  const zipBuf = buildZip([
    ['../../nested/PingPong_USD_202611.csv', pingPongCsv],
    ['sub\\Lazada_MY_202611.csv', lazadaCsv],
  ])
  const parsed = parseStatementBuffer(zipBuf, 'monthly_bundle.zip')
  assert.equal(parsed.length, 2)
  const pp = parsed.find((x) => x.platform === 'PingPong')
  const lz = parsed.find((x) => x.platform === 'Lazada')
  assert.ok(pp, '内层 PingPong_USD_202611.csv 应凭内层文件名识别为 PingPong')
  assert.equal(pp.fileName, 'PingPong_USD_202611.csv')
  assert.ok(lz, '内层 Lazada_MY_202611.csv 应凭内层文件名识别为 Lazada')
  assert.equal(lz.fileName, 'Lazada_MY_202611.csv')
})

test('[v0.9.4 Bug3 P1] 按 entityKey 筛选滚动趋势月报 HTML 时标题与明细表同口径，不串同名主体且兼容待认领', () => {
  const history = [
    { month: '2026-10', entityKey: 'uscc_91440300ma5', entityName: '深圳星海贸易有限公司', ownershipStatus: 'claimed', label: '星海10月', netSalesCny: 100000, platforms: ['Amazon'] },
    { month: '2026-11', entityKey: 'uscc_91440300ma5', entityName: '深圳星海贸易有限公司', ownershipStatus: 'claimed', label: '星海11月', netSalesCny: 200000, platforms: ['Shopify'] },
    { month: '2026-11', entityKey: 'uscc_other', entityName: '深圳星海贸易有限公司', ownershipStatus: 'claimed', label: '同名异码主体', netSalesCny: 50000, platforms: ['Stripe'] },
    { month: '2026-11', entityKey: 'unclaimed', entityName: '待认领', ownershipStatus: 'unclaimed', label: '旧档待认领', netSalesCny: 30000, platforms: ['PayPal'] },
  ]

  // 3a) entityKey 筛选（含大小写归一化）：只含 uscc_91440300ma5，不含同名异码主体与待认领
  const r12Key = computeRolling12m(history, { entityKey: 'USCC_91440300MA5', referenceMonth: '2026-11' })
  assert.equal(r12Key.totalNetSalesCny, 300000)
  assert.equal(r12Key.snapshotCount, 2)
  assert.equal(r12Key.activeEntityLabel, '深圳星海贸易有限公司')
  const htmlKey = renderRollingTrendReportHtml({ history, rolling12m: r12Key })
  assert.match(htmlKey, /核算主体：深圳星海贸易有限公司/)
  assert.match(htmlKey, /窗口内 2 份 \/ 当前筛选共 2 份/)
  assert.ok(htmlKey.includes('星海10月') && htmlKey.includes('星海11月'))
  assert.ok(!htmlKey.includes('同名异码主体') && !htmlKey.includes('旧档待认领'))
  assert.ok(!htmlKey.includes('暂无月度归档记录'))

  // 3b) 兼容旧格式/外部仅传 activeEntity = entityKey（无 activeEntityKey/Label/Mode）
  const htmlLegacyKey = renderRollingTrendReportHtml({
    history,
    rolling12m: {
      activeEntity: 'uscc_91440300ma5',
      windowStart: '2025-12',
      windowEnd: '2026-11',
      thresholdApplicable: true,
      totalNetSalesCny: 300000,
      monthlySeries: r12Key.monthlySeries,
    },
  })
  assert.match(htmlLegacyKey, /核算主体：深圳星海贸易有限公司/)
  assert.match(htmlLegacyKey, /窗口内 2 份 \/ 当前筛选共 2 份/)

  // 3c) entityKey = 'unclaimed'：归档状态显示待认领，隐藏阈值进度条，且列出待认领记录
  const r12Unclaimed = computeRolling12m(history, { entityKey: 'unclaimed', referenceMonth: '2026-11' })
  const htmlUnclaimed = renderRollingTrendReportHtml({ history, rolling12m: r12Unclaimed })
  assert.match(htmlUnclaimed, /归档状态：待认领/)
  assert.match(htmlUnclaimed, /窗口内 1 份 \/ 当前筛选共 1 份/)
  assert.ok(htmlUnclaimed.includes('旧档待认领') && !htmlUnclaimed.includes('星海11月'))
  assert.doesNotMatch(htmlUnclaimed, /滚动登记参考/)

  // 3d) 无匹配主体：0 份且空表提示正常
  const r12Miss = computeRolling12m(history, { entityKey: 'uscc_missing', referenceMonth: '2026-11' })
  const htmlMiss = renderRollingTrendReportHtml({ history, rolling12m: r12Miss })
  assert.match(htmlMiss, /窗口内 0 份 \/ 当前筛选共 0 份/)
  assert.ok(htmlMiss.includes('暂无月度归档记录'))
})

test('[v0.9.4 Bug4 P1] Lazada 独立 WHT 行填有 WHT included in Amount 时不双倍扣计，普通订单行仍正常计提', () => {
  const csv = [
    'Transaction Date,Order No.,Fee Name,Amount,VAT in Amount,WHT included in Amount,Paid Status,Statement,Currency',
    '2026-11-05,LZ-1001,Item Price Credit,500.00,0.00,-15.00,Paid,01 Nov 2026 - 30 Nov 2026,MYR',
    '2026-11-06,LZ-1002,Withholding Tax,-10.00,0.00,-10.00,Paid,01 Nov 2026 - 30 Nov 2026,MYR',
    '2026-11-07,LZ-1003,Withholding Tax,0.00,0.00,-12.00,Paid,01 Nov 2026 - 30 Nov 2026,MYR',
    '2026-11-08,LZ-1004,Withholding Tax,-8.00,-0.48,-8.00,Paid,01 Nov 2026 - 30 Nov 2026,MYR',
  ].join('\n')
  const [lz] = parseV9PlatformRows('lazada', csvRows(csv.split('\n'), 'Lazada_MY_202611.csv'), { fileName: 'Lazada_MY_202611.csv' })
  assert.equal(fmtAmount(lz.grossSales), '500.00')
  // 15.00 (普通订单行 WHT 列) + 10.00 (独立 WHT 行不双计) + 12.00 (Amount=0 回退 WHT 列) + 8.48 (含税独立 WHT 行) = 45.48
  assert.equal(fmtAmount(lz.gatewayDisputeFee), '45.48')
  const whtAnomaly = lz.anomalies.find((a) => a.category.includes('预提所得税'))
  assert.ok(whtAnomaly)
  assert.equal(whtAnomaly.amount, '45.48')
  assert.ok(whtAnomaly.detail.includes('45.48'))
})

test('[v0.9.4 Bug5 P2] exportRebateCancelImpact 在购价含消费税且缺 CMA 时 taxPayable 计入 cmaRiskExtraTax', () => {
  const base = {
    policySimulation: true,
    purchaseGrossCny: 113,
    exportFobCny: 135.6,
    vatRate: 0.13,
    oldRebateRate: 0.06,
    newRebateRate: 0,
    isConsumptionTaxItem: true,
    isFinishedPowerBank: false,
    consumptionTaxRate: 0.02,
    purchasePriceIncludesConsumptionTax: true,
    hasValidCmaReport: false,
  }
  const exemptTrue = exportRebateCancelImpact({ ...base, cancelAppliesDeemedDomesticVat: false, exportConsumptionTaxExempt: true })
  assert.equal(exemptTrue.cmaRiskExtraTax, 2)
  assert.equal(exemptTrue.newVatPayable, 0)
  assert.equal(exemptTrue.taxPayable, 2)

  const exemptFalse = exportRebateCancelImpact({ ...base, cancelAppliesDeemedDomesticVat: false, exportConsumptionTaxExempt: false })
  assert.equal(exemptFalse.cmaRiskExtraTax, 2)
  assert.equal(exemptFalse.taxPayable, 2)

  const deemedVat = exportRebateCancelImpact({ ...base, cancelAppliesDeemedDomesticVat: true, exportConsumptionTaxExempt: true })
  assert.equal(deemedVat.cmaRiskExtraTax, 2)
  assert.ok(deemedVat.newVatPayable > 0)
  assert.equal(deemedVat.taxPayable, Math.round((deemedVat.newVatPayable + 2) * 100) / 100)

  const withCma = exportRebateCancelImpact({ ...base, cancelAppliesDeemedDomesticVat: false, hasValidCmaReport: true, exportConsumptionTaxExempt: false })
  assert.equal(withCma.cmaRiskExtraTax, 0)
  assert.equal(withCma.taxPayable, 0)

  const notEmbedded = exportRebateCancelImpact({ ...base, purchasePriceIncludesConsumptionTax: false, cancelAppliesDeemedDomesticVat: false, exportConsumptionTaxExempt: false })
  assert.equal(notEmbedded.taxPayable, notEmbedded.unrefundedConsumptionTaxCostCny)
})
