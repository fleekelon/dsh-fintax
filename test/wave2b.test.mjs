import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calculateCrossborder as calc, CROSSBORDER_CALC_SPECS } from '../lib/calc_crossborder.js'
import { exportRebateCancelImpact, vatTaxpayerThreshold } from '../lib/calc_extra.js'
import { clearImaCache, searchImaKnowledge } from '../lib/ima.js'
import { V9_CALC_SCENARIOS, buildInitialValues } from '../src/client/calc_specs.js'

test('Wave2B | EU €150 边界只切换临时关税，未配海外仓时常规税额未知禁止展示直邮利润', () => {
  const run = (sellingPriceEur, extra = {}) =>
    calc('eu_low_value_parcel', { sellingPriceEur, vatRate: 0.2, hsLineCount: 2, returnRate: 0.1, ...extra })

  for (const r of [run(180), run(192, { separateShippingInPriceEur: 12 })]) {
    assert.equal(r.exceeds150Threshold, false)
    assert.equal(r.euTempDutyEur, 6)
    assert.equal(r.euCustomsLevyTotalEur, 10)
  }

  const r = run(180.01, { targetMarginRate: 0.1 })
  assert.equal(r.exceeds150Threshold, true)
  assert.equal(r.euHandlingFeeEur, 4)
  assert.equal(r.returnSunkHandlingFeeEur, 0.4)
  for (const v of [r, r.summary, r.breakdown.customsLevies]) {
    assert.equal(v.euTempDutyEur, 0)
    assert.equal(v.euHandlingFeeEur, 4)
  }
  assert.equal(r.euCustomsLevyTotalEur, null)
  assert.equal(r.summary.euCustomsLevyTotalEur, null)
  assert.equal(r.breakdown.customsLevies.totalCustomsLevyEur, null)
  assert.equal(r.netProfitEur, null)
  assert.equal(r.summary.netProfitEur, null)
  assert.equal(r.breakdown.reversePricing, null)
  assert.equal(r.recommendedPlan, 'general_trade_clearance')
  assert.doesNotMatch(r.summaryLine, /净利|可省/)
})

test('Wave2B | EU 超 €150 且配置欧盟海外仓成本时：直邮停算但仍准确产出海外仓一般贸易净利', () => {
  const r = calc('eu_low_value_parcel', {
    sellingPriceEur: 240,
    vatRate: 0.2,
    hsLineCount: 2,
    purchaseCostEur: 60,
    commissionRate: 0.15,
    returnRate: 0.05,
    euWarehouseFirstLegEur: 8,
    euWarehouseDutyRate: 0.05,
    euWarehouseLocalDeliveryEur: 6,
    euWarehouseStorageEur: 1,
  })
  assert.equal(r.exceeds150Threshold, true)
  assert.equal(r.euTempDutyEur, 0)
  assert.equal(r.euHandlingFeeEur, 4)
  assert.equal(r.euCustomsLevyTotalEur, null)
  assert.equal(r.netProfitEur, null)
  assert.equal(r.recommendedPlan, 'eu_warehouse')
  const wh = r.breakdown.planComparison.euWarehouse
  assert.equal(wh.configured, true)
  assert.equal(wh.bulkCustomsDutyEur, 3.4) // (60 + 8) * 0.05
  assert.equal(wh.totalLogisticsEur, 18.4) // 8 + 3.4 + 6 + 1
  assert.ok(Number.isFinite(wh.netProfitEur) && wh.netProfitEur > 0)
  assert.equal(wh.advantageVsMixedDirectEur, null)
  assert.match(r.summaryLine, /欧盟海外仓一般贸易净利 €/)
})

test('Wave2B | US FBA 2027-01-15 日期切换的空值、显式开关与双端三态默认值一致', () => {
  const code = 'us_t86_vs_9810_ddp'
  const run = (entryDate, extra = {}) =>
    calc(code, { sellingPriceUsd: 30, purchaseCostUsd: 5, entryDate, ...extra })
      .breakdown.warehouse9810Ddp.fba2027HikeAppliedUsd

  assert.equal(run('2027-01-14'), 0)
  assert.equal(run('2027-01-15'), 0.19)
  for (const v of [null, '', '  ']) assert.equal(run('2027-01-15', { apply2027FbaHike: v }), 0.19)
  assert.equal(run('2027-01-15', { apply2027FbaHike: false }), 0)
  assert.equal(run('2027-01-15', { apply2027FbaHike: 'false' }), 0)
  assert.equal(run('2027-01-14', { apply2027FbaHike: 'true', fba2027DeltaUsd: 0.41 }), 0.41)

  for (const specs of [CROSSBORDER_CALC_SPECS, V9_CALC_SCENARIOS]) {
    const sc = specs.find((s) => s.code === code)
    const field = sc.advancedFields.find((f) => f.key === 'apply2027FbaHike')
    assert.equal(field.type, 'select')
    assert.ok(field.options.every((opt) => typeof opt.enLabel === 'string' && opt.enLabel.length > 0))
    const v = buildInitialValues(sc).apply2027FbaHike
    assert.equal(v, '')
    assert.equal(run('2027-01-15', { apply2027FbaHike: v }), 0.19)
  }
})

test('Wave2B | FBA 一分钱收益差额跨 FOB 不翻转推荐，平手保留 B 且无负零文案', () => {
  for (const totalExportCny of [10, 32, 100, 1000]) {
    for (const fee of [0.01, 0, 0.02]) {
      const r = calc('fba_mixed_procurement_split', {
        totalExportCny,
        invoicedPurchaseGrossCny: 1,
        noInvoicePurchaseCny: 1,
        invoicedVatRate: 0,
        supplierInvoiceMarkupRate: 0,
        split0110CostCny: 0,
        splitNoInvoiceCostCny: fee,
      })
      assert.equal(r.deltaAllInvoicedVsSplitCny, fee)
      assert.equal(r.recommendedPlan, fee ? 'all_invoiced_0110' : 'split_0110_and_no_invoice')
      assert.equal(r.breakdown.planComparison.recommendedPlan, r.recommendedPlan)
      assert.doesNotMatch(r.steps.join(' '), /推荐 · 方案 B/)
      assert.doesNotMatch(r.steps.join(' '), /少赚 0 元/)
    }
  }
})

test('Wave2B | US FIOR CSMS #70652318 过渡缓冲期（2027-01-05~05-05 warning_only vs 05-06 起硬阻断）与 Slip Op. 26-156', () => {
  const base = { sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10, fiorCtpatCompliant: false }

  const pre = calc('us_t86_vs_9810_ddp', { ...base, entryDate: '2027-01-04' })
  assert.equal(pre.breakdown.fiorCtpatCompliance.fiorActiveOnEntry, false)
  assert.equal(pre.breakdown.fiorCtpatCompliance.fiorGracePeriod, false)
  assert.equal(pre.breakdown.fiorCtpatCompliance.fiorAceEnforcement, 'pre_effective')
  assert.equal(pre.breakdown.fiorCtpatCompliance.clearanceBlocked, false)
  assert.equal(pre.breakdown.fiorCtpatCompliance.fiorBlocked, false)

  for (const d of ['2027-01-10', '2027-05-05']) {
    const grace = calc('us_t86_vs_9810_ddp', { ...base, entryDate: d })
    const fior = grace.breakdown.fiorCtpatCompliance
    assert.equal(fior.csmsGraceRef, 'CSMS #70652318')
    assert.equal(fior.fiorActiveOnEntry, true)
    assert.equal(fior.fiorGracePeriod, true)
    assert.equal(fior.fiorAceEnforcement, 'warning_only')
    assert.equal(fior.clearanceBlocked, false)
    assert.equal(fior.fiorBlocked, false)
    assert.equal(fior.requiredBrokerStatus, 'CTPAT-validated')
    assert.deepEqual(fior.gracePeriodBrokerStatus, ['CTPAT-certified', 'CTPAT-validated'])
    assert.ok(grace.warnings.some((w) => w.includes('P1') && w.includes('CSMS #70652318') && w.includes('CTPAT-certified') && w.includes('2027-05-05')))
  }

  for (const d of ['2027-05-06', '2027-05-10']) {
    const hard = calc('us_t86_vs_9810_ddp', { ...base, entryDate: d })
    const fior = hard.breakdown.fiorCtpatCompliance
    assert.equal(fior.fiorActiveOnEntry, true)
    assert.equal(fior.fiorGracePeriod, false)
    assert.equal(fior.fiorAceEnforcement, 'reject')
    assert.equal(fior.clearanceBlocked, true)
    assert.equal(fior.fiorBlocked, true)
    assert.ok(hard.warnings.some((w) => w.includes('P0') && w.includes('2027-05-06') && w.includes('clearanceBlocked=true')))
  }

  const compliantPost = calc('us_t86_vs_9810_ddp', { ...base, entryDate: '2027-05-10', fiorCtpatCompliant: true })
  assert.equal(compliantPost.breakdown.fiorCtpatCompliance.fiorGracePeriod, false)
  assert.equal(compliantPost.breakdown.fiorCtpatCompliance.fiorAceEnforcement, 'reject')
  assert.equal(compliantPost.breakdown.fiorCtpatCompliance.clearanceBlocked, false)

  // CIT 26-01088 Freestyle World Slip Op. 26-156 (2026-12-18) 取代 Doc. 74
  const citRef = pre.policyRefs.find((r) => r.ref.includes('26-01088'))
  assert.ok(citRef && citRef.ref.includes('Slip Op. 26-156') && citRef.ref.includes('2026-12-18'))
  assert.ok(citRef.note.includes('2027-02-16') && citRef.note.includes('DOJ'))
  const src = readFileSync(new URL('../lib/calc_crossborder.js', import.meta.url), 'utf8')
  assert.equal(/Doc\.\s*74/.test(src), false)
})

test('Wave2B | 国内新公告衔接：税总2026年第24号新版增值税表与2026年第31号/第25号消费税', () => {
  const deemed = exportRebateCancelImpact({
    purchaseGrossCny: 113000,
    exportFobCny: 135600,
    oldRebateRate: 0.06,
    newRebateRate: 0,
    cancelAppliesDeemedDomesticVat: true,
    productCategory: 'bamboo_ecig_24',
    exportDate: '2027-04-05',
  })
  assert.ok(deemed.warnings.some((w) => w.includes('2026年第24号') && w.includes('新版《增值税及附加税费申报表》')))
  assert.ok(deemed.warnings.some((w) => w.includes('2026年第31号') && w.includes('木制一次性筷子') && w.includes('2026 年第 29 号')))
  assert.ok(deemed.policyRefs.some((p) => p.ref.includes('2026年第24号')))
  assert.ok(deemed.policyRefs.some((p) => p.ref.includes('2026年第31号')))

  const thr = vatTaxpayerThreshold({ rolling12mTaxableSales: 4_200_000 })
  assert.ok(thr.policyRefs.some((p) => p.ref.includes('2026年第24号')))
})

test('Wave2B | IMA 新增 Dec20 短词检索锚点（70652318 / 26-156 / 2026年第24号 / 2026年第31号 / 汇发〔2026〕53号 / 1210退货）', async (t) => {
  const saved = [process.env.IMA_CLIENT_ID, process.env.IMA_API_KEY]
  process.env.IMA_CLIENT_ID = 'fake-client-wave2b'
  process.env.IMA_API_KEY = 'fake-key-wave2b'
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

  const cases = [
    ['CSMS 70652318 FIOR 过渡缓冲期到什么时候？', '70652318'],
    ['Slip Op. 26-156 Freestyle 集体退税裁定怎么落地？', '26-156'],
    ['国家税务总局公告2026年第24号新版增值税申报表怎么填报？', '2026年第24号'],
    ['2026年第31号消费税后移与取消木制一次性筷子消费税怎么区分？', '2026年第31号'],
    ['汇发〔2026〕53号文对ODI便利化与支付命令函怎么规定？', '汇发〔2026〕53号'],
    ['海关总署公告2026年第164号1210跨关区退货全国推广怎么操作？', '1210退货'],
  ]
  for (const [q, expected] of cases) {
    queries.length = 0
    await searchImaKnowledge({ query: q, knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
    assert.ok(queries.slice(1).includes(expected), `查询「${q}」应触发短词锚点「${expected}」，实际=${JSON.stringify(queries.slice(1))}`)
  }
})
