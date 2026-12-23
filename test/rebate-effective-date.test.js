import test from 'node:test'
import assert from 'node:assert/strict'
import { exportRebateCancelImpact } from '../lib/calc.js'

const impact = (p) => exportRebateCancelImpact({ purchaseGrossCny: 113000, exportFobCny: 135600, ...p })
const says = (r, text) => r.warnings.some((w) => w.includes(text))

test('竹木和电子烟：2027-04-01 之前沿用原退税率，当天起才按取消计算', () => {
  const batch = { purchaseGrossCny: 58760, exportFobCny: 80000, otherCostsCny: 8000, oldRebateRate: 0.13, productCategory: 'bamboo_ecig_24' }
  for (const exportDate of ['2026-12-23', '2027-03-20', '2027-03-31']) {
    const r = impact({ ...batch, exportDate })
    assert.deepEqual([r.oldGrossProfit, r.newGrossProfit, r.newRebateRate, r.fobRaiseNeeded, r.newMode], [20000, 20000, 0.13, 0, 'reduced_rebate'], exportDate)
    assert.ok(r.summaryLine.startsWith('退税调整尚未生效（2027-04-01 起）'))
  }
  const after = impact({ ...batch, exportDate: '2027-04-01' })
  assert.deepEqual([after.newGrossProfit, after.newRebateRate, after.newMode], [10796.46, 0, 'deemed_domestic_vat'])
  assert.equal(says(after, '尚未生效'), false)
  assert.ok(impact({ ...batch, exportDate: '2027-03-20', newRebateRate: 0 }).summaryLine.startsWith('【政策模拟，非实际业务结果】'), '显式填了新税率仍可模拟')
})

test('其他品类在各自生效日前同样不提前计算', () => {
  const rates = (productCategory, exportDate) => { const r = impact({ productCategory, exportDate }); return [r.oldRebateRate, r.newRebateRate] }
  assert.deepEqual(rates('nev_67', '2027-03-31'), [0.13, 0.13])
  assert.deepEqual(rates('nev_67', '2027-04-01'), [0.13, 0.09])
  assert.deepEqual(rates('battery_22', '2026-03-31'), [0.09, 0.09])
  assert.deepEqual(rates('battery_22', '2026-12-31'), [0.09, 0.06])
  assert.deepEqual(rates('battery_22', '2027-01-01'), [0.06, 0])
  assert.deepEqual(rates('pv_general', '2026-03-31'), [0.09, 0.09])
  assert.deepEqual(rates('pv_general', '2026-04-01'), [0.09, 0])
})

test('没填出口日期：默认待确认，不出任何测算数', () => {
  for (const p of [{}, { productCategory: 'nev_67' }, { productCategory: 'nev_67', newRebateRate: 0.09 }, { oldRebateRate: 0.13, newRebateRate: 0 }, { policySimulation: false }, { policySimulation: 'false' }]) {
    const r = impact(p)
    assert.equal(r.status, 'pending_confirmation')
    assert.deepEqual(r.pendingFields, ['exportDate'])
    assert.equal(r.resultType, 'pending')
    // 只有使用者自己填的两项金额可以是数字，其余一律 null：不出数，也不用 0 顶替。
    const numbers = Object.entries({ ...r.consumptionTaxBreakdown, ...r }).filter(([, v]) => typeof v === 'number').map(([k]) => k)
    assert.deepEqual(numbers.sort(), ['exportFobCny', 'purchaseGrossCny'])
    assert.ok(Object.values(r.consumptionTaxBreakdown).every((v) => v === null))
    assert.match(r.summaryLine, /^待确认：未填报关单出口日期/)
    assert.doesNotMatch([r.summaryLine, ...r.steps, ...r.warnings].join(''), /\d 元/)
  }
  const simulatedKeys = Object.keys(impact({ policySimulation: true })).sort()
  assert.deepEqual(Object.keys(impact({})).sort(), simulatedKeys, '待确认与正常结果字段一致，调用方不会读到 undefined')
})

test('主动选择政策模拟：可以出数，但处处标明不是实际业务结果', () => {
  for (const [productCategory, from] of [['nev_67', '2027-04-01'], ['bamboo_ecig_24', '2027-04-01'], ['battery_22', '2027-01-01'], ['pv_general', '2026-04-01']]) {
    const r = impact({ productCategory, policySimulation: true })
    assert.equal(r.resultType, 'policy_simulation')
    assert.equal(r.status, 'calculated')
    assert.ok(r.summaryLine.startsWith(`【政策模拟，非实际业务结果】未填出口日期，假设 ${from} 起的调整已生效`), r.summaryLine)
    for (const text of [r.scenario, r.resultLabel, r.steps[0], r.warnings[0]]) assert.match(text, /政策模拟，非实际业务结果/)
  }
  const nev = impact({ productCategory: 'nev_67', policySimulation: true })
  assert.deepEqual([nev.oldRebateRate, nev.newRebateRate], [0.13, 0.09], '新能源车是下调到 9%，不是取消')
  assert.equal(impact({ productCategory: 'nev_67', exportDate: '2027-04-01', policySimulation: true }).resultType, 'policy_simulation', '填了日期仍可主动模拟')
  assert.equal(impact({ productCategory: 'nev_67', exportDate: '2027-04-01', newRebateRate: 0 }).resultType, 'policy_simulation', '自填税率与日期分期不一致，也只能算模拟')
})

test('填了出口日期：按实际业务测算，不带模拟字样；与独立算式一致', () => {
  const r = impact({ productCategory: 'battery_22', exportDate: '2027-01-05' })
  assert.equal(r.resultType, 'actual_business')
  assert.doesNotMatch([r.scenario, r.resultLabel, r.summaryLine, ...r.steps].join(''), /模拟/)
  // 113000 含税采购 = 100000 + 13000；原退 6% = 6000 → 毛利 135600−107000=28600；取消后视同内销 120000−100000=20000。
  assert.deepEqual([r.oldGrossProfit, r.newGrossProfit, r.profitDelta, r.requiredFobToKeepProfit], [28600, 20000, -8600, 145318])
})

test('有日期但税率没有依据：同样待确认，不拿 6% 占位数当结果', () => {
  assert.deepEqual(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01' }).pendingFields, ['oldRebateRate'])
  assert.deepEqual(impact({ exportDate: '2027-04-01' }).pendingFields, ['oldRebateRate', 'newRebateRate'])
  assert.equal(impact({ exportDate: '2027-04-01', oldRebateRate: 0.13, newRebateRate: 0.09 }).resultType, 'actual_business')
  assert.ok(says(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01', policySimulation: true }), '原退税率待填'))
  assert.equal(says(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01', oldRebateRate: 0.09 }), '原退税率待填'), false)
})
