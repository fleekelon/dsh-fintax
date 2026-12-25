import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateTax, getAllCalcSpecs } from '../lib/calc.js'
import { V9_CALC_SCENARIOS, buildInitialValues } from '../src/client/calc_specs.js'

const CODE = 'us_t86_vs_9810_ddp'
const BASE = {
  sellingPriceUsd: 39.99,
  purchaseCostUsd: 8,
  declaredValueUsd: 10,
  tariffRate: 0.45,
  type11ShippingUsd: 9.5,
  type11ClearanceFeeUsd: 3.5,
  ddpFirstLegUsd: 2.2,
  localDeliveryUsd: 5.4,
  monthlyStorageUsd: 0.35,
}
const run = (extra = {}) => calculateTax(CODE, { ...BASE, ...extra })
const duties = (r) => [r.breakdown.type11Direct.dutyUsd, r.breakdown.warehouse9810Ddp.dutyUsd]
const nets = (r) => [r.breakdown.type11Direct.netProfitUsd, r.breakdown.warehouse9810Ddp.netProfitUsd]

test('美国 12.5% 附加税：没选明时不改用户填的税率，只提醒并给出没含时的差额', () => {
  const r = run()
  const fl = r.breakdown.forcedLabor301
  assert.deepEqual(duties(r), [4.5, 4.5])
  assert.equal(fl.status, 'unconfirmed')
  assert.equal(fl.addedRate, 0)
  assert.equal(fl.type11DutyUsd, 1.25)
  assert.equal(fl.ddpDutyUsd, 1.25)
  assert.ok(r.warnings.some((w) => w.includes('12.5% 附加税待确认') && w.includes('9903.05.31')))
  assert.match(r.summaryLine, /未确认税率是否含美国 12\.5% 附加税/)
  for (const v of ['', '  ', null]) assert.equal(run({ forcedLabor301: v }).breakdown.forcedLabor301.status, 'unconfirmed')
})

test('美国 12.5% 附加税：选「没含」才加，结果与提醒里的预估一致，且等于直接填 57.5%', () => {
  const before = run()
  const added = run({ forcedLabor301: 'add' })
  const direct = run({ tariffRate: 0.575, forcedLabor301: 'included' })
  assert.deepEqual(duties(added), [5.75, 5.75])
  assert.equal(added.breakdown.type11Direct.tariffRate, 0.575)
  assert.deepEqual(nets(added), nets(direct))
  const fl = before.breakdown.forcedLabor301
  assert.deepEqual(nets(added), [fl.type11NetProfitIfNotIncludedUsd, fl.ddpNetProfitIfNotIncludedUsd])
  assert.ok(added.steps.some((s) => s.includes('含附加税 12.5%')))
  assert.equal(added.warnings.some((w) => w.includes('待确认')), false)
  const split = run({ forcedLabor301: 'add', type11TariffRate: 0.2, ddpTariffRate: 0.1 })
  assert.deepEqual(duties(split), [3.25, 2.25])
})

test('美国 12.5% 附加税：已含或已查豁免都不重复加；豁免提醒写明 178 项不免这一项', () => {
  for (const v of ['included', 'exempt']) assert.deepEqual(duties(run({ forcedLabor301: v })), [4.5, 4.5])
  const exempt = run({ forcedLabor301: 'exempt' })
  assert.ok(exempt.warnings.some((w) => w.includes('不免这 12.5%') && w.includes('9903.05.92')))
  assert.equal(run({ forcedLabor301: 'included' }).warnings.some((w) => w.includes('12.5%')), false)
})

test('美国 12.5% 附加税：入境日在 2026-07-24 之前一律不加，当天起才加', () => {
  const early = run({ entryDate: '2026-07-23', forcedLabor301: 'add' })
  assert.equal(early.breakdown.forcedLabor301.status, 'not_yet_effective')
  assert.deepEqual(duties(early), [4.5, 4.5])
  assert.equal(early.warnings.some((w) => w.includes('12.5% 附加税待确认')), false)
  assert.deepEqual(duties(run({ entryDate: '2026-07-24', forcedLabor301: 'add' })), [5.75, 5.75])
  assert.equal(run({ entryDate: '2026-07-24' }).breakdown.forcedLabor301.status, 'unconfirmed')
})

test('美国 12.5% 附加税：非法选项报错；依据、两份表单规格一致', () => {
  for (const v of ['yes', true, 1, {}]) assert.throws(() => run({ forcedLabor301: v }), /forcedLabor301/)
  assert.ok(run().policyRefs.some((p) => p.ref.includes('91 FR 47318') && p.ref.includes('69326983') && p.note.includes('9903.05.43')))
  const fields = [getAllCalcSpecs(), V9_CALC_SCENARIOS].map((list) => {
    const sc = list.find((s) => s.code === CODE)
    assert.equal(buildInitialValues(sc).forcedLabor301, '')
    return sc.fields.find((f) => f.key === 'forcedLabor301')
  })
  assert.deepEqual(fields[0], fields[1])
  assert.deepEqual(fields[0].options.map((o) => o.value), ['', 'included', 'add', 'exempt'])
})
