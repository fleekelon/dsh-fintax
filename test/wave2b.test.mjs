import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateCrossborder as calc, CROSSBORDER_CALC_SPECS } from '../lib/calc_crossborder.js'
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
