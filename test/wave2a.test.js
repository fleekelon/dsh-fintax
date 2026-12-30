import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calculate, cbecAssessedCit, getAllCalcSpecs } from '../lib/calc.js'
import { usT86Vs9810Ddp } from '../lib/calc_crossborder.js'
import { exportRebateCancelImpact } from '../lib/calc_extra.js'
import { renderAnnualSummaryHtml, renderAnnualSummaryMarkdown } from '../lib/annual_report.js'
import { CREDENTIALS_HELP, clearImaCache, searchImaKnowledge } from '../lib/ima.js'

test('Wave2A-1: us_t86_vs_9810_ddp FIOR 零 $20M、19 CFR §110.2(b) 原文、entryDate 阻断与 FBA 自动联动、默认 45% 关税及 301 豁免', () => {
  for (const rel of [
    '../lib/calc_crossborder.js',
    '../src/client/calc_specs.js',
    '../src/client/tab_calc.js',
    '../index.js',
    '../skills/fintax-crossborder-check/SKILL.md',
    '../skills/fintax-policy-qa/SKILL.md',
    '../skills/fintax-calc/SKILL.md',
    '../skills/fintax-mode-select/SKILL.md',
  ]) {
    const txt = readFileSync(new URL(rel, import.meta.url), 'utf8')
    assert.equal(txt.includes('$20M'), false, `${rel} 不得残留 $20M`)
    assert.equal(txt.includes('20_000_000'), false, `${rel} 不得残留 20_000_000`)
  }

  // 默认关税率为 0.45（45%）：declared=10 -> duty=4.5
  const defRes = usT86Vs9810Ddp({ sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10 })
  assert.equal(defRes.breakdown.type11Direct.tariffRate, 0.45)
  assert.equal(defRes.breakdown.warehouse9810Ddp.tariffRate, 0.45)
  assert.equal(defRes.breakdown.fiorCtpatCompliance.cfrCitation, '19 CFR §110.2(b) (91 FR 69977)')
  assert.equal(defRes.breakdown.fiorCtpatCompliance.alternativeAssetStandard, 'significant_amount_of_unencumbered_us_real_property')
  assert.equal(defRes.breakdown.fiorCtpatCompliance.usAssetThresholdUsd, undefined)
  assert.equal(defRes.breakdown.fiorCtpatCompliance.priorYearValueAssetPct, undefined)
  assert.equal(defRes.breakdown.fiorCtpatCompliance.fiorActiveOnEntry, null)
  assert.ok(defRes.policyRefs.some((p) => p.ref.includes('301') && p.note.includes('2027-01-09')))

  // entryDate 在 2027-01-05~05-05 (CSMS #70738275 知情合规期 ICP) 且 fiorCtpatCompliant=false -> 先提醒确认身份申报 + warning_only + clearanceBlocked=false
  const icp = usT86Vs9810Ddp({
    sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10,
    entryDate: '2027-01-06', fiorCtpatCompliant: false,
  })
  assert.equal(icp.breakdown.fiorCtpatCompliance.fiorActiveOnEntry, true)
  assert.equal(icp.breakdown.fiorCtpatCompliance.iorDeclarationCheckRequired, true)
  assert.equal(icp.breakdown.fiorCtpatCompliance.fiorInformedCompliancePeriod, true)
  assert.equal(icp.breakdown.fiorCtpatCompliance.fiorAceEnforcement, 'warning_only')
  assert.equal(icp.breakdown.fiorCtpatCompliance.fiorCtpatCompliant, false)
  assert.equal(icp.breakdown.fiorCtpatCompliance.clearanceBlocked, false)
  assert.ok(icp.warnings.some((w) => w.includes('先确认 ACE 进口商身份申报') && w.includes('2027-01-05 起未申报进口商身份的直接拒单')))
  assert.ok(icp.warnings.some((w) => w.includes('P1') && w.includes('CSMS #70738275') && w.includes('clearanceBlocked=false')))
  // 2027-01-06 早于 2027-01-15，不自动开启 FBA 涨价
  assert.equal(icp.breakdown.warehouse9810Ddp.fba2027HikeAppliedUsd, 0)

  // entryDate >= 2027-05-06 且 fiorCtpatCompliant=false -> 先提醒确认身份申报 + clearanceBlocked=true + P0 告警
  const blocked = usT86Vs9810Ddp({
    sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10,
    entryDate: '2027-05-06', fiorCtpatCompliant: false,
  })
  assert.equal(blocked.breakdown.fiorCtpatCompliance.fiorActiveOnEntry, true)
  assert.equal(blocked.breakdown.fiorCtpatCompliance.iorDeclarationCheckRequired, true)
  assert.equal(blocked.breakdown.fiorCtpatCompliance.fiorInformedCompliancePeriod, false)
  assert.equal(blocked.breakdown.fiorCtpatCompliance.fiorAceEnforcement, 'reject')
  assert.equal(blocked.breakdown.fiorCtpatCompliance.clearanceBlocked, true)
  assert.ok(blocked.warnings.some((w) => w.includes('先确认 ACE 进口商身份申报')))
  assert.ok(blocked.warnings.some((w) => w.includes('P0') && w.includes('clearanceBlocked=true')))

  // entryDate >= 2027-01-15 且未显式传 apply2027FbaHike -> 自动开启 +$0.19 并在 assumptions 说明
  const autoFba = usT86Vs9810Ddp({
    sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10,
    ddpFirstLegUsd: 2.2, localDeliveryUsd: 5.4, monthlyStorageUsd: 0.35,
    entryDate: '2027-01-20',
  })
  assert.equal(autoFba.breakdown.warehouse9810Ddp.fba2027HikeAppliedUsd, 0.19)
  assert.ok(autoFba.assumptions.some((a) => a.includes('2027-01-20') && a.includes('自动计入')))

  // 显式传 apply2027FbaHike=false 仍可覆盖关闭
  const overrideOff = usT86Vs9810Ddp({
    sellingPriceUsd: 39.99, purchaseCostUsd: 8, declaredValueUsd: 10,
    entryDate: '2027-01-20', apply2027FbaHike: false,
  })
  assert.equal(overrideOff.breakdown.warehouse9810Ddp.fba2027HikeAppliedUsd, 0)
})

test('Wave2A-2: export_rebate_cancel_impact 2027-09-01/2028-04-01 消费税 2% 终止门禁与 stageStatus', () => {
  const base = {
    policySimulation: true, purchaseGrossCny: 113000, exportFobCny: 135600,
    isConsumptionTaxItem: true, hasValidCmaReport: true,
    meetsNationalStandard: true, cmaScopeCovered: true,
    consumptionTaxRate: 0.02, exportConsumptionTaxExempt: false,
  }

  // 2027-09-05 锂电过渡 2% 已终止，即使 CMA 齐备也强制按 4%
  const liExpired = exportRebateCancelImpact({ ...base, exportDate: '2027-09-05' })
  assert.equal(liExpired.applicableConsumptionTaxRate, 0.04)
  assert.equal(liExpired.consumptionTaxBreakdown.transition2PctExpired, true)
  assert.equal(liExpired.domesticProductionConsumptionTaxCny, 4000)
  assert.ok(liExpired.warnings.some((w) => w.includes('P0') && w.includes('2% 过渡期已终止')))
  assert.equal(liExpired.stageStatus.battery22ZeroRebateEffective, true)
  assert.equal(liExpired.stageStatus.batteryExcise4PctEffective, true)

  // 2027-08-31 仍在锂电 2% 过渡窗口内
  const liActive = exportRebateCancelImpact({ ...base, exportDate: '2027-08-31' })
  assert.equal(liActive.applicableConsumptionTaxRate, 0.02)
  assert.equal(liActive.consumptionTaxBreakdown.transition2PctExpired, false)
  assert.equal(liActive.domesticProductionConsumptionTaxCny, 2000)

  // 常规光伏 pv_general 在 2027-10-01 仍适用 2%，到 2028-04-02 强制 4%
  const pvActive = exportRebateCancelImpact({ ...base, productCategory: 'pv_general', exportDate: '2027-10-01' })
  assert.equal(pvActive.applicableConsumptionTaxRate, 0.02)
  assert.equal(pvActive.consumptionTaxBreakdown.transition2PctExpired, false)

  const pvExpired = exportRebateCancelImpact({ ...base, productCategory: 'pv_general', exportDate: '2028-04-02' })
  assert.equal(pvExpired.applicableConsumptionTaxRate, 0.04)
  assert.equal(pvExpired.consumptionTaxBreakdown.transition2PctExpired, true)

  // 常规光伏 2027-03-15 提示尚未开征消费税
  const pvEarly = exportRebateCancelImpact({ ...base, productCategory: 'pv_general', exportDate: '2027-03-15' })
  assert.ok(pvEarly.warnings.some((w) => w.includes('尚未开征消费税') && w.includes('2027-04-01')))
})

test('Wave2A-3: 2027 双年度 cbec_assessed_cit 末年提示、规格下拉选项与 annual_report 动态 2028-01-31', () => {
  const cit2027 = cbecAssessedCit({ revenue: 15_000_000, taxYear: 2027, smallLowProfit: true, assessedQualificationConfirmed: true })
  assert.equal(cit2027.smallLowProfitApplied, true)
  assert.ok(cit2027.warnings.some((w) => w.includes('最后一年') && w.includes('2027-12-31')))

  const specs = getAllCalcSpecs()
  const citSpec = specs.find((s) => s.code === 'cbec_assessed_cit')
  const yearField = citSpec.fields.find((f) => f.key === 'taxYear')
  assert.equal(yearField.type, 'select')
  assert.equal(yearField.def, '2026')
  assert.ok(yearField.options.some((o) => o.value === '2027'))

  const summary2027 = {
    year: 2027, yearLabel: '2027', scopeLabel: '测试主体',
    quarters: [], byPlatform: [], byEntity: [],
    annual: { coveredMonthCount: 1, missingMonthCount: 11, grossCny: 1000, refundCny: 0, netSalesCny: 1000, feesCny: 0, payoutCny: 900, stage2WalletInboundCny: 900, stage3BankReceivedCny: 900, p0Count: 0, p1Count: 0, p2Count: 0 },
    threeJurisdictions: { cards: [] },
  }
  const html = renderAnnualSummaryHtml(summary2027)
  const md = renderAnnualSummaryMarkdown(summary2027)
  assert.ok(html.includes('2028-01-31') && !html.includes('2027-01-31'))
  assert.ok(md.includes('2028-01-31') && !md.includes('2027-01-31'))
})

test('Wave2A-4: IMA 新短词锚点（外汇名录/1039外汇/301豁免/东盟3.0/新能源汽车/光伏消费税/英国DPI/W-8BEN-E）与抽屉快捷词', async (t) => {
  assert.ok(CREDENTIALS_HELP.includes('17 通道') && CREDENTIALS_HELP.includes('14 场景'))
  const drawerCode = readFileSync(new URL('../src/client/ima_drawer.js', import.meta.url), 'utf8')
  assert.ok(drawerCode.includes("'2027'") && drawerCode.includes("'9610试点'"))

  const saved = [process.env.IMA_CLIENT_ID, process.env.IMA_API_KEY]
  process.env.IMA_CLIENT_ID = 'fake-client-wave2a'
  process.env.IMA_API_KEY = 'fake-key-wave2a'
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

  await searchImaKnowledge({ query: '19 CFR 110.2 对美国本土 IOR 有什么要求？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('FIOR'))

  queries.length = 0
  await searchImaKnowledge({ query: '外汇名录登记和1039外汇怎么合规？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('外汇名录'))
  assert.ok(queries.slice(1).includes('1039外汇'))

  queries.length = 0
  await searchImaKnowledge({ query: '东盟3.0原产地和9903.88.69有什么规定？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('东盟3.0'))
  assert.ok(queries.slice(1).includes('301豁免'))

  queries.length = 0
  await searchImaKnowledge({ query: '新能源汽车67项出口政策有什么变化？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('新能源汽车'))

  queries.length = 0
  await searchImaKnowledge({ query: '光伏消费税和4%消费税怎么区分？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('光伏消费税'))

  queries.length = 0
  await searchImaKnowledge({ query: '4%消费税从什么时候开始？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('4%消费税'))

  queries.length = 0
  await searchImaKnowledge({ query: '英国DPI卖家数据报送规则是什么？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('英国DPI'))

  queries.length = 0
  await searchImaKnowledge({ query: '美国卖家W-8BEN-E表怎么填写提交？', knowledge_base_id: 'kb1' }, { noCache: true, retries: 0 })
  assert.ok(queries.slice(1).includes('W-8BEN-E'))

  // Also verify calculate() dispatch works cleanly
  const r = calculate('export_rebate_cancel_impact', { purchaseGrossCny: 113, exportFobCny: 135.6, exportDate: '2027-04-05', productCategory: 'nev_67' })
  assert.equal(r.stageStatus.nev67Reduced9PctEffective, true)
})
