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
  assert.ok(impact({ ...batch, exportDate: '2027-03-20', newRebateRate: 0 }).summaryLine.startsWith('自定义模拟'), '显式填了新税率仍可模拟')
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

test('没填出口日期：写明是假设调整已生效，不能当成确定结果', () => {
  for (const [productCategory, from] of [['nev_67', '2027-04-01'], ['bamboo_ecig_24', '2027-04-01'], ['battery_22', '2027-01-01'], ['pv_general', '2026-04-01']]) {
    const r = impact({ productCategory })
    assert.ok(r.summaryLine.startsWith(`未填出口日期，假设 ${from} 起的调整已生效`), r.summaryLine)
    assert.ok(says(r, '出口日期待填'), productCategory)
  }
  const nev = impact({ productCategory: 'nev_67' })
  assert.deepEqual([nev.oldRebateRate, nev.newRebateRate], [0.13, 0.09], '新能源车是下调到 9%，不是取消')
  for (const p of [{ productCategory: 'nev_67', exportDate: '2027-04-01' }, { productCategory: 'nev_67', newRebateRate: 0.09 }, {}]) assert.equal(says(impact(p), '出口日期待填'), false)
})

test('竹木和电子烟没填原退税率：提示 6% 只是占位', () => {
  assert.ok(says(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01' }), '原退税率待填'))
  assert.equal(says(impact({ productCategory: 'bamboo_ecig_24', exportDate: '2027-04-01', oldRebateRate: 0.09 }), '原退税率待填'), false)
})
