import test from 'node:test'
import assert from 'node:assert/strict'
import { exportRebateCancelImpact } from '../lib/calc.js'

const raise = (p) => Math.round(exportRebateCancelImpact({ policySimulation: true, ...p }).fobRaiseNeeded * 100)
const same = (purchaseGrossCny, exportFobCny, otherCostsCny = 0, rate = 0.13) => ({ purchaseGrossCny, exportFobCny, otherCostsCny, oldRebateRate: rate, newRebateRate: rate })

test('原、新退税率相同：大额批次不再建议提价 0.01 元', () => {
  assert.equal(raise({ purchaseGrossCny: 15402025.94, exportFobCny: 71576858.15, otherCostsCny: 91553.89, productCategory: 'nev_67', exportDate: '2027-03-31' }), 0)
  assert.equal(raise(same(1452784.56, 4194580.23, 28980.65)), 0, '已找到的最小反例')
  assert.equal(raise(same(297507267.23, 62859683.75, 2087457.29, 0.06)), 0, '采购额远大于 FOB')
})
test('真实需要向上取一分时仍然保留', () => {
  // 含税采购 0.01–0.28 元、退税率降 4 个点：精确提价不足 1 分，必须取到 1 分；FOB 放到 1 亿元检验容差。
  for (let g = 1; g <= 28; g++) assert.equal(raise({ purchaseGrossCny: g / 100, exportFobCny: 100_000_000, oldRebateRate: 0.13, newRebateRate: 0.09 }), 1, `采购 ${g / 100}`)
})
test('提价为整分时不多收，差一点到整分时进位', () => {
  // 不含税 10,000,000 元 × 4% = 400,000.00 元，恰为整分
  assert.equal(raise({ purchaseGrossCny: 11_300_000, exportFobCny: 20_000_000, oldRebateRate: 0.13, newRebateRate: 0.09 }), 40_000_000)
  assert.equal(raise({ purchaseGrossCny: 11_300_000.01, exportFobCny: 20_000_000, oldRebateRate: 0.13, newRebateRate: 0.09 }), 40_000_001)
})
