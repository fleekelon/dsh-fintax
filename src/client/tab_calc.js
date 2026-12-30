// Tab 2: 14 Deterministic Tax Calculators (Scheme C: searchable sidebar, verified badge, expandable formula & policy refs).

import { CALC_SCENARIOS, buildInitialValues, fieldApplies } from './calc_specs.js'
import { callApi, useLatestRequest } from './api.js'
import { ConfidenceBadge, Icon } from './components.js'

function toFiniteOrNull(v) {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

function renderV9ResultCards({ code, result, isZh }) {
  if (!result || typeof result !== 'object') return null
  if (code === 'eu_low_value_parcel' && result.breakdown) {
    const b = result.breakdown
    const planCmp = b.planComparison || {}
    const wh = planCmp.euWarehouse || null
    const sunkFee = result.returnSunkHandlingFeeEur ?? b.returnSunkCosts?.returnSunkHandlingFeeEur ?? 0
    if (result.exceeds150Threshold) {
      return h(
        'div',
        { className: 'ftx-calc-compare' },
        h(
          'div',
          { className: 'ftx-chain-cell warn' },
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '超 €150 已知处理费（无 €3 临时关税）' : 'Over €150 Known Handling Fee'),
          h('b', { className: 'ftx-num', style: { fontSize: 17, color: 'var(--ftx-p1-fg)' } }, `€${result.euHandlingFeeEur ?? '—'}`),
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `€3 临时关税 €0｜退货沉没 €${sunkFee}｜常规从价关税待另算，暂停直邮净利比价` : `€3 temp duty €0 | Return sunk €${sunkFee} | Regular MFN duty required`),
        ),
        h(
          'div',
          { className: `ftx-chain-cell${wh?.configured ? ' ok' : ''}` },
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? (wh?.configured ? '欧盟海外仓一般贸易净利' : '后续核对路径（非低值直邮）') : (wh?.configured ? 'EU Warehouse General Trade Net' : 'Next Step (Non-Low-Value)')),
          h('b', { className: 'ftx-num', style: { fontSize: 16 } }, wh?.configured ? `€${wh.netProfitEur}` : (isZh ? '转一般贸易清关 / 欧盟海外仓' : 'General Trade / EU Warehouse')),
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, wh?.configured
            ? (isZh ? `毛利率 ${wh.netMarginPct}%｜一般贸易关税 €${wh.bulkCustomsDutyEur}（不受 €150 限制）` : `Margin ${wh.netMarginPct}% | MFN duty €${wh.bulkCustomsDutyEur}`)
            : (isZh ? '展开高级参数填入欧盟海外仓成本，可直接测算一般贸易单件净利' : 'Enter EU warehouse costs in advanced options to model general-trade margin')),
        ),
      )
    }
    const mixed = planCmp.mixedDirect || {}
    const splitByHs = planCmp.splitParcelByHsDirect || null
    const singleHs = planCmp.singleHsDirect || {}
    const rp = b.reversePricing?.mixedDirect || null
    const levyTotal = result.euCustomsLevyTotalEur ?? b.customsLevies?.totalCustomsLevyEur ?? '—'
    const mixedProfit = result.netProfitEur ?? mixed.netProfitEur ?? '—'
    const rawMinMain = toFiniteOrNull(rp?.minSellingPriceEur)
    const rawMinCeil = toFiniteOrNull(rp?.minSellingPriceCeilEur)
    const minPriceEur = rawMinMain !== null && rawMinCeil !== null
      ? Math.max(rawMinMain, rawMinCeil)
      : rawMinMain !== null ? rawMinMain : rawMinCeil
    const currentPriceEur = toFiniteOrNull(b.inputs?.sellingPriceEur ?? b.revenueAndTax?.sellingPriceEur ?? result.sellingPriceEur ?? result.inputs?.sellingPriceEur)
    const rawIncCeil = toFiniteOrNull(rp?.priceIncreaseNeededCeilEur)
    const increaseNeededEur = rawIncCeil !== null
      ? rawIncCeil
      : (minPriceEur !== null && currentPriceEur !== null)
        ? Math.max(0, Math.round((minPriceEur - currentPriceEur + Number.EPSILON) * 100) / 100)
        : (toFiniteOrNull(rp?.priceIncreaseNeededEur) ?? 0)
    const exceeds150 = rp?.exceeds150Threshold === true
    const displayOver150Eur = toFiniteOrNull(rp?.unconstrainedMinSellingPriceEur) ?? minPriceEur
    const rpFeasibleUnderRegime = Boolean(rp?.feasible) && !exceeds150 && minPriceEur !== null
    return h(
      'div',
      { className: 'ftx-calc-compare' },
      h(
        'div',
        { className: 'ftx-chain-cell' },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '混装直邮税费（€3×N + €2×N）' : 'Mixed Direct Levy'),
        h('b', { className: 'ftx-num', style: { fontSize: 17, color: 'var(--ftx-ink)' } }, `€${levyTotal}`),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `净利 €${mixedProfit}，退货沉没 €${sunkFee}（€3自2026-07-01/€2自2026-11-01）`),
      ),
      h(
        'div',
        { className: 'ftx-chain-cell ok' },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '同篮按项拆包 vs 单税则SKU归并 / 海外仓' : 'Physical Split vs Single-HS / Warehouse'),
        h(
          'b',
          { className: 'ftx-num', style: { fontSize: 16 } },
          wh?.configured
            ? `海外仓 €${wh.netProfitEur}`
            : splitByHs?.netProfitEur != null
              ? `同篮拆包 €${splitByHs.netProfitEur} ｜ 单税则SKU €${singleHs.netProfitEur ?? '—'}`
              : `单税则SKU €${singleHs.netProfitEur ?? '—'}`,
        ),
        wh?.breakevenTotalLogisticsVsMixedEur != null &&
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `海外仓盈亏平衡履约线 €${wh.breakevenTotalLogisticsVsMixedEur}/单（物理拆包多付运费不省税）`),
      ),
      rp &&
        h(
          'div',
          { className: `ftx-chain-cell${rpFeasibleUnderRegime ? '' : ' warn'}` },
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '含税抽佣保毛利反推最低价' : 'Reverse Min Selling Price'),
          h(
            'b',
            { className: 'ftx-num', style: { fontSize: 17 } },
            exceeds150
              ? (displayOver150Eur !== null ? `€${displayOver150Eur}（超 €150）` : '超 €150 不可行')
              : (!rp.feasible || minPriceEur === null)
                ? (isZh ? '目标净利率不可达' : 'Infeasible')
                : `€${minPriceEur}`,
          ),
          h(
            'span',
            { style: { fontSize: 12, color: exceeds150 ? 'var(--ftx-p1-fg)' : 'var(--ftx-mut)' } },
            exceeds150
              ? '反推不含税价已超 €150 门槛，不适用低值包裹 €3 关税（仍适用 €2 处理费）'
              : (!rp.feasible || minPriceEur === null)
                ? `理论净利率上限 ${((rp.maxTheoreticalMarginRate || 0) * 100).toFixed(1)}%`
                : `需调价 +€${increaseNeededEur}`,
          ),
        ),
    )
  }
  if (code === 'us_t86_vs_9810_ddp') {
    const ieepa = result.breakdown?.ieepaRefund || null
    const fior = result.breakdown?.fiorCtpatCompliance || null
    const fl301 = result.breakdown?.forcedLabor301 || null
    const fiorBlocked = fior?.clearanceBlocked === true
    const fiorActive = fior?.fiorActiveOnEntry === true
    const fiorIcpWarning = !fiorBlocked && fior?.fiorInformedCompliancePeriod === true && fior?.fiorCtpatCompliant === false
    const achHold = ieepa?.achHoldAlert === true || result.achHoldAlert === true || result.summary?.achHoldAlert === true
    const type11Ineligible = result.type11Eligible === false || result.breakdown?.type11Direct?.type11Eligible === false
    const t11Profit = result.type11NetProfitUsd ?? result.summary?.type11NetProfitUsd ?? result.breakdown?.type11Direct?.netProfitUsd ?? '—'
    const t11Duty = result.breakdown?.type11Direct?.dutyUsd ?? '—'
    const ddpProfit = result.ddpNetProfitUsd ?? result.summary?.ddpNetProfitUsd ?? result.breakdown?.warehouse9810Ddp?.netProfitUsd ?? '—'
    const unitDiff = result.unitProfitDiffUsd ?? result.summary?.unitProfitDiffUsd ?? result.breakdown?.comparison?.unitProfitDiffUsd ?? '—'
    const afterHike = result.ddpProfitAfter2027FbaHikeUsd ?? result.breakdown?.warehouse9810Ddp?.profitAfter2027FbaHikeUsd
    return h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
      h(
        'div',
        { className: 'ftx-calc-compare' },
        h(
          'div',
          { className: `ftx-chain-cell${type11Ineligible ? ' warn' : ''}` },
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? 'Type 11 直邮单件净利' : 'Type 11 Direct Net/Unit'),
          h('b', { className: 'ftx-num', style: { fontSize: 17 } }, type11Ineligible ? (isZh ? '不适用 Type 11' : 'Ineligible') : `$${t11Profit}`),
          h('span', { style: { fontSize: 12, color: type11Ineligible ? 'var(--ftx-p1-fg)' : 'var(--ftx-mut)' } }, type11Ineligible ? (isZh ? '完税价 >$2,500 须走 Type 01 正式报关' : 'Value >$2,500 requires Type 01 entry') : (isZh ? `单件关税 $${t11Duty}${fl301?.status === 'added' ? '（含 12.5% 附加税）' : ''}` : `Duty $${t11Duty}/unit${fl301?.status === 'added' ? ' (incl. 12.5%)' : ''}`)),
        ),
        h(
          'div',
          { className: 'ftx-chain-cell ok' },
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '9810 海外仓 DDP 单件净利' : '9810 Warehouse DDP Net/Unit'),
          h('b', { className: 'ftx-num', style: { fontSize: 17 } }, `$${ddpProfit}`),
          h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `单件利差 $${unitDiff}${afterHike != null ? `，2027 FBA+$0.19 后 $${afterHike}` : ''}` : `Spread $${unitDiff}${afterHike != null ? `, Post-2027 FBA +$0.19: $${afterHike}` : ''}`),
        ),
        ieepa &&
          h(
            'div',
            { className: `ftx-chain-cell${achHold ? ' danger' : ''}` },
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? 'IEEPA/CAPE 核定退税与 ACE ACH' : 'IEEPA/CAPE Refund & ACE ACH'),
            h('b', { className: 'ftx-num', style: { fontSize: 17, color: achHold ? 'var(--ftx-p0-fg)' : 'var(--ftx-ink)' } }, `$${result.ieepaEligibleRefundUsd ?? ieepa.eligibleRefundUsd ?? 0}`),
            h('span', { style: { fontSize: 12, color: achHold ? 'var(--ftx-p0-fg)' : 'var(--ftx-mut)', fontWeight: achHold ? 600 : 400 } }, achHold ? (isZh ? '先处理 · P0：ACE ACH Hold 暂缓退税' : 'P0: ACE ACH Hold pauses refund') : (ieepa.status || (isZh ? '窗口已校验' : 'Window verified'))),
          ),
      ),
      fl301?.status === 'unconfirmed' &&
        h(
          'div',
          { className: 'ftx-notice', style: { borderColor: 'var(--ftx-p1-line)', background: 'var(--ftx-p1-bg)', color: 'var(--ftx-p1-fg)' } },
          h(
            'div',
            { className: 'ftx-notice-row' },
            h(Icon, { kind: 'alert', size: 16 }),
            h('span', null, isZh
              ? `先确认：税率含不含美国 12.5% 附加税？2026-07-24 起，中国和香港原产货多数要加。如果没含，直邮每件再多交 $${fl301.type11DutyUsd}，净利降到 $${fl301.type11NetProfitIfNotIncludedUsd}；9810 每件再多交 $${fl301.ddpDutyUsd}，净利降到 $${fl301.ddpNetProfitIfNotIncludedUsd}。在表单里选「没含，帮我加上」可以重算。`
              : `Check first: does your rate include the 12.5% Section 301 duty? From 2026-07-24 it applies to most China and Hong Kong origin goods. If not included, direct mail pays $${fl301.type11DutyUsd} more per unit (net $${fl301.type11NetProfitIfNotIncludedUsd}) and 9810 pays $${fl301.ddpDutyUsd} more (net $${fl301.ddpNetProfitIfNotIncludedUsd}). Choose "Not included, add it" in the form to recalculate.`),
          ),
        ),
      h(
        'div',
        {
          className: 'ftx-notice',
          style: fiorBlocked
            ? { borderColor: 'var(--ftx-p0-line)', background: 'var(--ftx-p0-bg)', color: 'var(--ftx-p0-fg)' }
            : fiorActive
              ? { borderColor: 'var(--ftx-p1-line)', background: 'var(--ftx-p1-bg)', color: 'var(--ftx-p1-fg)' }
              : undefined,
        },
        h(
          'div',
          { className: 'ftx-notice-row' },
          h(Icon, { kind: 'alert', size: 16 }),
          h('span', null, fiorBlocked
            ? (isZh
                ? 'P0 · 先确认 ACE 进口商身份申报 + 资格核验拒单阻断（entryDate ≥ 2027-05-06，CSMS #70738275）：① 未在 ACE 申报进口商属美国还是境外的，2027-01-05 起直接拒单，无宽限期；② 2027-05-06 起 CTPAT 等资格验证未通过的亦直接拒单。境外进口商想在 2028-07-05 前继续自报或用任意持牌报关行，须在 2027-01-31 23:59 前提交 CTPAT 申请并取得认证（已申请未获认证的境外进口商须用 CTPAT-validated/certified 报关行，已申请未获认证的报关行不得代理无 certified/validated 资质的境外进口商；2028-07-06 起未 validated 须用 CTPAT-validated 报关行）。CBP 称临时最终规则最迟 01-05 发布，正式文本出来后以它为准。'
                : 'P0 · Confirm ACE IOR Declaration First + Qualification Rejection (entryDate ≥ 2027-05-06, CSMS #70738275): (1) Entries missing US vs. Foreign IOR declaration are rejected directly from 2027-01-05 with no phase-in; (2) Failed CTPAT qualification validations are also rejected from 2027-05-06. To self-file or use any licensed broker through 2028-07-05, a foreign IOR must apply for CTPAT by 2027-01-31 23:59 and become certified (timely applicants not yet certified must use a CTPAT-validated/certified broker, and uncertified applicant brokers cannot file for non-certified/validated foreign IORs; from 2028-07-06 non-validated foreign IORs must use a CTPAT-validated broker). CBP expects the TFR by 01-05; published text controls.')
            : fiorIcpWarning
              ? (isZh
                  ? 'P1 · 先确认 ACE 进口商身份申报（未报直接拒单）+ 知情合规期警告（CSMS #70738275，2027-01-05~05-05）：① 本工具不知是否已申报进口商是美国还是境外——2027-01-05 起未申报身份直接拒单，无宽限期；② 已申报身份但 CTPAT 等资格验证未通过的，2027-05-05 23:59 前只警告、05-06 起拒单；③ 境外进口商想在 2028-07-05 前继续自报或用任意持牌报关行，须在 2027-01-31 23:59 前提交 CTPAT 申请并取得认证（已申请未获认证的境外进口商须用 CTPAT-validated/certified 报关行；已申请未获认证的报关行不得代理无 certified/validated 资质的境外进口商；2028-07-06 起未 validated 须用 CTPAT-validated 报关行）。CBP 称临时最终规则最迟 01-05 发布，正式文本出来后以它为准。'
                  : 'P1 · Confirm ACE IOR Status First (Missing = Immediate Reject) + ICP Qualification Warning (CSMS #70738275, 2027-01-05 to 05-05): (1) Confirm US vs. Foreign IOR is declared in ACE—entries without it are rejected from 2027-01-05 with no phase-in; (2) If declared, failed CTPAT validations receive warnings only through 2027-05-05 23:59 and are rejected from 05-06; (3) Foreign IORs seeking to self-file or use any licensed broker through 2028-07-05 must apply for CTPAT by 2027-01-31 23:59 and get certified (timely applicants not yet certified must use a CTPAT-validated/certified broker; uncertified applicant brokers cannot file for non-certified/validated foreign IORs; from 2028-07-06 non-validated foreign IORs must use a CTPAT-validated broker). CBP expects the TFR by 01-05; published text controls.')
              : fiorActive
                ? (isZh
                    ? 'P1 · 先确认已在 ACE 申报进口商身份（entryDate ≥ 2027-01-05，CSMS #70738275）：本工具无法获知报关单是否已申报进口商是美国还是境外——2027-01-05 起未申报身份直接拒单，无宽限期！CTPAT 等资格验证未通过的，2027-05-05 23:59 前只警告、05-06 起拒单；境外进口商想在 2028-07-05 前继续自报或用任意持牌报关行，须在 2027-01-31 23:59 前提交 CTPAT 申请并取得认证（已申请未获认证的境外进口商须用 CTPAT-validated/certified 报关行；已申请未获认证的报关行不得代理无 certified/validated 资质的境外进口商；2028-07-06 起未 validated 须用 CTPAT-validated 报关行）。CBP 称临时最终规则最迟 01-05 发布，正式文本出来后以它为准。'
                    : 'P1 · Confirm ACE IOR Status Declaration First (entryDate ≥ 2027-01-05, CSMS #70738275): This tool cannot verify whether US vs. Foreign IOR status is declared in ACE—entries missing it are rejected directly from 2027-01-05 with no phase-in! Failed CTPAT validations receive warnings through 2027-05-05 23:59 and are rejected from 05-06; to self-file or use any licensed broker through 2028-07-05, a foreign IOR must apply for CTPAT by 2027-01-31 23:59 and become certified (timely applicants not yet certified must use a CTPAT-validated/certified broker; uncertified applicant brokers cannot file for non-certified/validated foreign IORs; from 2028-07-06 non-validated foreign IORs must use a CTPAT-validated broker). CBP expects the TFR by 01-05; published text controls.')
                : (isZh
                    ? '2027-01-05 美线清关要求（91 FR 69977 + CSMS #70738275）：① 未在 ACE 申报进口商是美国还是境外的，2027-01-05 起直接拒单，无宽限期；② CTPAT 等资格验证未通过的，2027-05-05 23:59 前只警告、05-06 起拒单；③ 境外进口商想在 2028-07-05 前继续自报或用任意持牌报关行，须在 2027-01-31 23:59 前提交 CTPAT 申请并取得认证（已申请未获认证的境外进口商须用 CTPAT-validated/certified 报关行；已申请未获认证的报关行不得代理无 certified/validated 资质的境外进口商；2028-07-06 起未 validated 须用 CTPAT-validated 报关行）。CBP 称临时最终规则最迟 01-05 发布，正式文本出来后以它为准。'
                    : '2027-01-05 US Requirement (91 FR 69977 + CSMS #70738275): (1) Entries missing US vs. Foreign IOR declaration in ACE are rejected from 2027-01-05 with no phase-in; (2) Failed CTPAT validations receive warnings through 2027-05-05 23:59 and are rejected from 05-06; (3) Foreign IORs seeking to self-file or use any licensed broker through 2028-07-05 must apply for CTPAT by 2027-01-31 23:59 and become certified (timely applicants not yet certified must use a CTPAT-validated/certified broker; uncertified applicant brokers cannot file for non-certified/validated foreign IORs; from 2028-07-06 non-validated foreign IORs must use a CTPAT-validated broker). CBP expects the TFR by 01-05; published text controls.')),
        ),
      ),
    )
  }
  if (code === 'fba_mixed_procurement_split') {
    return h(
      'div',
      { className: 'ftx-calc-compare' },
      h(
        'div',
        { className: 'ftx-chain-cell warn' },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '方案 A：混报一票（A1 视同内销 / A2 不退）' : 'Plan A: Mixed Entry'),
        h('b', { className: 'ftx-num', style: { fontSize: 17, color: 'var(--ftx-p1-fg)' } }, `¥${Number(result.mixedDeemedNetProfitCny ?? 0).toLocaleString()}`),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `免税不退对照 ¥${Number(result.mixedNoRefundNetProfitCny ?? 0).toLocaleString()}` : `Exempt baseline ¥${Number(result.mixedNoRefundNetProfitCny ?? 0).toLocaleString()}`),
      ),
      h(
        'div',
        { className: `ftx-chain-cell${result.recommendedPlan === 'split_0110_and_no_invoice' ? ' ok' : ''}` },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `方案 B：0110 退税 + ${result.splitNoInvoiceMode || '9810'} 拆单` : `Plan B: 0110 + ${result.splitNoInvoiceMode || '9810'} Split`),
        h('b', { className: 'ftx-num', style: { fontSize: 17 } }, `¥${Number(result.splitNetProfitCny ?? 0).toLocaleString()}`),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `较混报多留存 ¥${Number(result.gainVsMixedDeemedVatCny ?? 0).toLocaleString()}` : `Saves ¥${Number(result.gainVsMixedDeemedVatCny ?? 0).toLocaleString()} vs mixed`),
      ),
      h(
        'div',
        { className: `ftx-chain-cell${result.recommendedPlan === 'all_invoiced_0110' ? ' ok' : ''}` },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '方案 C：加点补票全走 0110' : 'Plan C: Markup All-0110'),
        h('b', { className: 'ftx-num', style: { fontSize: 17 } }, `¥${Number(result.allInvoiced0110NetProfitCny ?? 0).toLocaleString()}`),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `临界加点率 g* = ${result.noInvoiceBreakevenMarkupPct ?? '—'}%` : `Breakeven markup g* = ${result.noInvoiceBreakevenMarkupPct ?? '—'}%`),
      ),
    )
  }
  return null
}

function buildAllInitialForms() {
  const init = {}
  for (const sc of CALC_SCENARIOS) init[sc.code] = buildInitialValues(sc)
  return init
}

export function CalculatorTab({ t, isZh, onCopyText, copiedKey, calcSeed, onOpenIma, localResetNonce = 0 }) {
  const [activeCode, setActiveCode] = useState(CALC_SCENARIOS[0].code)
  const [searchTerm, setSearchTerm] = useState('')
  const [forms, setForms] = useState(buildAllInitialForms)
  const [showAdv, setShowAdv] = useState(false)
  const [showSteps, setShowSteps] = useState(false)
  const [seededFromAudit, setSeededFromAudit] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [result, setResult] = useState(null)
  const [startCalculation, invalidateCalculation] = useLatestRequest()
  const prevResetRef = useRef(localResetNonce)

  const sc = CALC_SCENARIOS.find((x) => x.code === activeCode) || CALC_SCENARIOS[0]
  const vals = forms[sc.code] || {}

  const resetCalculation = () => {
    invalidateCalculation()
    setResult(null)
    setErr('')
    setBusy(false)
  }

  // 换客户/清空本地数据时重置所有算税场景表单，避免残留上一家数值（不改动 useState 槽位顺序）。
  useEffect(() => {
    if (localResetNonce === prevResetRef.current) return
    prevResetRef.current = localResetNonce
    setForms(buildAllInitialForms())
    setSeededFromAudit(false)
    setShowAdv(false)
    setShowSteps(false)
    resetCalculation()
  }, [localResetNonce, invalidateCalculation])

  const setField = (k, v) => {
    resetCalculation()
    setForms((prev) => ({ ...prev, [sc.code]: { ...(prev[sc.code] || {}), [k]: v } }))
  }

  const runCalc = useCallback(async (targetSc, targetVals) => {
    const request = startCalculation()
    setBusy(true); setErr(''); setResult(null)
    try {
      const params = {}
      for (const f of [...(targetSc.fields || []), ...(targetSc.advancedFields || [])]) {
        if (!fieldApplies(f, targetVals)) continue
        const raw = targetVals[f.key]
        if (raw === '' || raw === null || raw === undefined) continue
        if (f.type === 'bool' || f.type === 'confirmation') params[f.key] = raw === true || raw === 'true'
        else if (f.type === 'select' || f.type === 'date') params[f.key] = String(raw)
        else params[f.key] = Number(raw)
      }
      if (targetSc.code === 'export_rebate_cancel_impact' && params.purchasePriceIncludesConsumptionTax !== undefined && params.purchaseIncludesConsumptionTax === undefined) {
        params.purchaseIncludesConsumptionTax = params.purchasePriceIncludesConsumptionTax
      }
      const res = await callApi('/calc', { method: 'POST', signal: request.signal, body: JSON.stringify({ scenario: targetSc.code, params }) })
      if (request.isCurrent()) setResult(res.result)
    } catch (e) {
      if (request.isCurrent()) setErr(e.message || '计算失败，请检查输入数值')
    } finally {
      if (request.isCurrent()) setBusy(false)
    }
  }, [startCalculation])

  useEffect(() => {
    if (!calcSeed?.scenario) return
    const targetSc = CALC_SCENARIOS.find((x) => x.code === calcSeed.scenario)
    if (!targetSc) return
    const merged = { ...buildInitialValues(targetSc), ...(calcSeed.values || {}) }
    setActiveCode(targetSc.code)
    setForms((prev) => ({ ...prev, [targetSc.code]: merged }))
    setSeededFromAudit(Object.keys(calcSeed.values || {}).length > 0)
    invalidateCalculation()
    setResult(null); setErr(''); setBusy(false)
    const hasAdvOverride = (targetSc.advancedFields || []).some(
      (f) => calcSeed.values?.[f.key] !== undefined && String(calcSeed.values[f.key]) !== '' && String(calcSeed.values[f.key]) !== '0',
    )
    setShowAdv(hasAdvOverride)
    if (calcSeed.autoRun !== false) runCalc(targetSc, merged)
  }, [calcSeed, runCalc, invalidateCalculation])

  const renderFieldControl = (f) => {
    if (f.type === 'confirmation') {
      return h('select', { value: String(vals[f.key] ?? ''), onChange: (e) => setField(f.key, e.target.value), className: 'ftx-input' }, h('option', { value: '' }, t.unverified), h('option', { value: 'true' }, isZh ? '是' : 'Yes'), h('option', { value: 'false' }, isZh ? '否' : 'No'))
    }
    if (f.type === 'bool') {
      return h('select', { value: vals[f.key] ? 'true' : 'false', onChange: (e) => setField(f.key, e.target.value === 'true'), className: 'ftx-input' }, h('option', { value: 'true' }, isZh ? '是' : 'Yes'), h('option', { value: 'false' }, isZh ? '否' : 'No'))
    }
    if (f.type === 'select') {
      return h('select', { value: String(vals[f.key] ?? f.def ?? ''), onChange: (e) => setField(f.key, e.target.value), className: 'ftx-input' }, ...(f.options || []).map((opt) => h('option', { key: opt.value, value: opt.value }, (!isZh && opt.enLabel) ? opt.enLabel : opt.label)))
    }
    if (f.type === 'date') {
      return h('input', { type: 'date', value: vals[f.key] ?? '', onChange: (e) => setField(f.key, e.target.value), className: 'ftx-input' })
    }
    return h('input', { type: 'number', step: 'any', value: vals[f.key] ?? '', onChange: (e) => setField(f.key, e.target.value), className: 'ftx-input' })
  }

  const formatHeadline = (r) => {
    if (!r) return ''
    if (r.summaryLine) return r.summaryLine
    if (r.taxPayable === null || r.taxAmount === null || r.taxRefund === null) return isZh ? '待核' : 'Pending'
    if (!isZh && r.taxAmount !== undefined) return `Net ${r.netAmount} CNY, VAT ${r.taxAmount} CNY, gross ${r.grossAmount} CNY`
    if (r.taxRefund !== undefined) return `应退增值税 ${r.taxRefund} 元，征退差转成本 ${r.nonRefundableToCost} 元`
    if (r.afterTax !== undefined) return `应纳个税 ${r.taxPayable} 元（实际税负 ${r.effectiveRate}），税后到手 ${r.afterTax} 元`
    if (r.taxAmount !== undefined) return `不含税额 ${r.netAmount} 元，税额 ${r.taxAmount} 元，价税合计 ${r.grossAmount} 元`
    if (r.taxPayable !== undefined) return `应纳税额 ${r.taxPayable} 元（综合税负 ${r.effectiveRate || r.effectiveRateOnRevenue || '—'}）`
    return r.scenario || ''
  }
  const refText = (item) => (typeof item === 'string' ? item : item?.ref || '')
  const headline = formatHeadline(result)
  const isPending = result?.status === 'pending_confirmation'
  const isSimulated = result?.resultType === 'policy_simulation'
  const aiPrompt = result
    ? `${isPending ? '我在财税工作台本地引擎试算' : '我已用财税工作台本地引擎完成'}【${result.scenario}】${isPending ? '，因信息未填齐没有出数' : '计算'}（结论：${headline}）。请结合我的 IMA 财税知识库核对相关现行政策文号（${(result.policyRefs || []).map(refText).filter(Boolean).join('、')}）及实操注意事项。`
    : ''
  const imaQuery = (result?.imaKeywords || sc.imaKeywords || [sc.zh]).slice(0, 3).join(' ')

  const groups = [
    { key: 'audit', label: isZh ? '对账与登记线测算' : 'Reconcile & Thresholds' },
    { key: 'crossborder', label: isZh ? '跨境关税与低值包裹' : 'Cross-Border Tariffs' },
    { key: 'export', label: isZh ? '出口退税与拆单退运' : 'Export Rebate & Split' },
    { key: 'general', label: isZh ? '个税与基础计税' : 'IIT & Core Tax' },
  ]
  const q = searchTerm.trim().toLowerCase()

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
    h(
      'div',
      { className: 'ftx-scope' },
      h(
        'div',
        { className: 'ftx-scope-fields' },
        h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '当前引擎' : 'Engine'), h('span', null, isZh ? sc.zh : sc.en)),
        h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '口径' : 'Mode'), h('span', null, isZh ? '本机确定性计算' : 'Local deterministic')),
      ),
    ),
    h(
      'div',
      { style: { display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-start' } },
      h(
        'aside',
        { className: 'ftx-card', style: { flex: '1 1 284px', minWidth: 0, maxWidth: '100%', padding: 12, gap: 10 } },
        h('input', {
          type: 'search',
          className: 'ftx-input',
          value: searchTerm,
          placeholder: isZh ? '搜索 14 项算法，如欧盟、拆单…' : 'Search 14 calculators…',
          'aria-label': isZh ? '搜索算税算法' : 'Search calculators',
          onChange: (e) => setSearchTerm(e.target.value),
        }),
        ...groups.map((grp) => {
          const list = CALC_SCENARIOS.filter((x) => x.group === grp.key && (!q || `${x.zh} ${x.en} ${x.desc || ''}`.toLowerCase().includes(q)))
          if (!list.length) return null
          return h(
            'div',
            { key: grp.key, style: { display: 'flex', flexDirection: 'column', gap: 2 } },
            h('div', { style: { fontSize: 12, fontWeight: 600, color: 'var(--ftx-mut)', padding: '4px 10px 2px' } }, grp.label),
            ...list.map((item) => {
              const on = item.code === sc.code
              return h(
                'button',
                { key: item.code, type: 'button', className: `ftx-nav-btn${on ? ' is-active' : ''}`, title: isZh ? item.zh : item.en, onClick: () => { if (!on) { resetCalculation(); setActiveCode(item.code); setShowAdv(false); setSeededFromAudit(false) } } },
                h('span', { style: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 } }, isZh ? item.zh : item.en),
                item.isNew && h('span', { className: 'ftx-badge net', style: { fontSize: 11, padding: '0 6px', flexShrink: 0 } }, isZh ? '新' : 'New'),
              )
            }),
          )
        }),
      ),
      h(
        'div',
        { style: { flex: '999 1 360px', minWidth: 0, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 14 } },
        h(
          'section',
          { className: 'ftx-card' },
          h(
            'div',
            { className: 'ftx-card-hd' },
            h('h2', { style: { fontSize: 16 } }, isZh ? sc.zh : sc.en),
            h(ConfidenceBadge, { kind: 'sure', isZh }),
          ),
          seededFromAudit && h('div', { className: 'ftx-tip' }, h('i', { className: 'ftx-dot' }), '已从「账单体检」带入本次汇总数字，修改参数后点击重新计算。'),
          h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, (!isZh && sc.enDesc) ? sc.enDesc : (sc.desc || t.fourLayers)),
          h(
            'div',
            { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 185px), 1fr))', gap: 12, alignItems: 'stretch' } },
            ...sc.fields.filter((f) => fieldApplies(f, vals)).map((f) => h('div', { key: f.key, style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 5, minWidth: 0 } }, h('label', { style: { fontSize: 13, fontWeight: 500, color: 'var(--ftx-mut)' } }, (!isZh && f.enLabel) ? f.enLabel : f.label), renderFieldControl(f))),
          ),
          (sc.advancedFields || []).length > 0 &&
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--ftx-line-in)', paddingTop: 10 } },
              h('button', { type: 'button', className: 'ftx-link', style: { alignSelf: 'flex-start' }, onClick: () => setShowAdv(!showAdv) }, showAdv ? (isZh ? '收起高级参数' : 'Hide advanced parameters') : (isZh ? `展开高级参数（${sc.advancedFields.length} 项）` : `Show advanced parameters (${sc.advancedFields.length})`), h(Icon, { kind: 'chevDown', size: 14 })),
              showAdv &&
                h(
                  'div',
                  { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 185px), 1fr))', gap: 12, alignItems: 'stretch' } },
                  ...sc.advancedFields.filter((f) => fieldApplies(f, vals)).map((f) => h('div', { key: f.key, style: { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 5, minWidth: 0 } }, h('label', { style: { fontSize: 13, fontWeight: 500, color: 'var(--ftx-mut)' } }, (!isZh && f.enLabel) ? f.enLabel : f.label), renderFieldControl(f))),
                ),
            ),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
          h('button', { type: 'button', className: 'ftx-btn-pri', disabled: busy, onClick: () => runCalc(sc, vals) }, busy ? (isZh ? '计算中…' : 'Calculating…') : (isZh ? '立即计算' : 'Calculate')),
          h('button', { type: 'button', className: 'ftx-btn-sec', disabled: busy, onClick: () => { resetCalculation(); setForms((prev) => ({ ...prev, [sc.code]: buildInitialValues(sc) })); setSeededFromAudit(false); setShowAdv(false); setShowSteps(false) } }, isZh ? '重置表单' : 'Reset form'),
          result && h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => onCopyText('calc-ai', aiPrompt) }, copiedKey === 'calc-ai' ? t.copied : (isZh ? '复制结果去对话' : 'Copy result')),
          result && typeof onOpenIma === 'function' &&
            h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => onOpenIma(imaQuery) }, t.imaQuickBtn, h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, t.netTag)),
        ),
        err && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, err))),
      ),
      result &&
        h(
          'section',
          { className: 'ftx-card' },
          h(
            'div',
            { className: 'ftx-card-hd' },
            h('h2', null, isZh ? '计算结果' : 'Result'),
            h(ConfidenceBadge, { kind: isPending || isSimulated ? 'ref' : 'sure', isZh }),
          ),
          (isPending || isSimulated) &&
            h('div', { className: 'ftx-notice', role: 'status' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, isPending
              ? (isZh ? '待确认：必要信息没填齐，没有计算。补齐后重算；只想看政策影响，可把「按政策模拟」选为「是」。' : 'Pending: required facts are missing, nothing was calculated. Complete them, or turn on Policy Simulation.')
              : (isZh
                  ? `政策模拟，非实际业务结果。不能用于报价定稿、申报或入账。${result.oldRebateRateAssumed ? (result.exportDate ? '当前原退税率为默认假设值，请按商品编码与出口日期核实。' : '当前原退税率为未填日期时的默认假设值，请按商品编码与出口日期核实。') : ''}`
                  : `Policy simulation, not an actual business result. Do not use it for quoting, filing or booking.${result.oldRebateRateAssumed ? ' The baseline rebate rate is an assumed default; verify against the HS code and export date.' : ''}`)))),
          h('div', { className: 'ftx-num', style: { fontSize: 18, fontWeight: 700, color: (result.eligible === false || result.exceeded === true || result.exceeds150Threshold === true || result.withinLimit === false) ? 'var(--ftx-p1-fg)' : 'var(--ftx-ink)', lineHeight: 1.5 } }, headline),
          renderV9ResultCards({ code: sc.code, result, isZh }),
          h(
            'div',
            { style: { borderTop: '1px solid var(--ftx-line-in)', paddingTop: 10 } },
            h('button', { type: 'button', className: 'ftx-link', onClick: () => setShowSteps((v) => !v) }, showSteps ? (isZh ? '收起计算过程与依据' : 'Hide formula & policy refs') : (isZh ? '怎么算的（展开公式与依据）' : 'How it was calculated'), h(Icon, { kind: 'chevDown', size: 14 })),
          ),
          showSteps &&
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 } },
              ...(result.steps || []).map((st, i) => h('div', { key: i, style: { display: 'flex', gap: 8, alignItems: 'flex-start' } }, h('span', { className: 'ftx-sev ftx-num' }, String(i + 1)), h('span', null, st))),
              (result.warnings || []).length > 0 &&
                h(
                  'div',
                  { className: 'ftx-notice' },
                  ...result.warnings.map((w, i) => h('div', { key: i, className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, w))),
                ),
              (result.policyRefs || []).length > 0 &&
                h(
                  'div',
                  { style: { display: 'flex', flexWrap: 'wrap', gap: 6, paddingTop: 4 } },
                  ...result.policyRefs.map((item, i) => h('span', { key: i, title: item?.note || '', className: 'ftx-pill' }, refText(item))),
                ),
            ),
        ),
      ),
    ),
    h(
      'div',
      { className: 'ftx-foot' },
      h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), isZh ? '本机确定性计算 · 参数不出本机' : 'Local deterministic engine · offline'),
      h('span', { className: 'ftx-num' }, isZh ? '结果供人工核查' : 'For manual verification'),
    ),
  )
}
