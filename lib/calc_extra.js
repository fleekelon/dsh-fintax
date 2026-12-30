// dsh-fintax 扩展确定性算税引擎（纯 ESM，零外部依赖）：
//   8. cbec_return_duty_exempt    — 2026年第16号公告跨境电商出口退运免税资格与省税测算
//   9. export_rebate_manufacturer — 生产企业出口货物“免、抵、退”税五步法测算
//  10. vat_taxpayer_threshold     — 500万一般纳税人强制认定临界 & 进项抵扣盈亏平衡拐点测算
//  11. export_rebate_cancel_impact — 退税取消/下调（2026#2/#29/#11）与电池消费税（2026#20）双税冲击测算

import { CalcInputError, boolOrDefault, optBoolean, optIsoDate, optNum, reqNum, round2, taxProduct } from './calc_shared.js'

const ELIGIBLE_RETURN_CODES = new Set(['9610', '9710', '9810', '1210'])
const RETURN_DECLARATION_START = '2026-01-01'
const RETURN_DECLARATION_END = '2027-12-31'
const ceil2 = (x, tol = 1e-9) => Math.ceil((x - tol) * 100) / 100

function optCleanStr(raw, name) {
  if (raw === undefined || raw === null) return ''
  if (typeof raw === 'boolean' || typeof raw === 'object') {
    throw new CalcInputError(`${name} 必须是有效字符串`)
  }
  return String(raw).trim()
}

function addCalendarMonths(date, months) {
  const end = new Date(date)
  end.setUTCMonth(date.getUTCMonth() + months + 1, 0)
  end.setUTCDate(Math.min(date.getUTCDate(), end.getUTCDate()))
  return end
}

/** 场景 8：跨境电商出口退运免税资格核验与进口环节省税测算（2026年第16号公告）。 */
export function cbecReturnDutyExempt(p = {}) {
  const customsCode = optCleanStr(p?.customsCode, 'customsCode')
  const exportValueCny = reqNum(p?.exportValueCny, 'exportValueCny 必须是正数（退运商品原出口货值，元）', { allowZero: false })
  const tariffRate = optNum(p?.tariffRate, 0.10, 'tariffRate')
  const importVatRate = optNum(p?.importVatRate, 0.13, 'importVatRate')
  const ctr = optNum(p?.consumptionTaxRate, 0, 'consumptionTaxRate')
  const refundedExportTax = optNum(p?.refundedExportTax, null, 'refundedExportTax')
  const inOriginalCondition = optBoolean(p?.inOriginalCondition, 'inOriginalCondition')
  const isFood = optBoolean(p?.isFood, 'isFood')
  const hasTaxCertificate = optBoolean(p?.hasTaxCertificate, 'hasTaxCertificate')
  const returnReason = optCleanStr(p?.returnReason, 'returnReason').toLowerCase()
  const isZoneExport = customsCode === '1210'

  if (tariffRate > 2 || importVatRate > 1 || ctr >= 1) {
    throw new CalcInputError('税率参数应为小数（如关税 10% 传 0.10、增值税 13% 传 0.13、消费税率须小于 1）')
  }

  const reasons = []
  const pending = []
  if (!customsCode) pending.push('请确认出口海关监管代码。')
  else if (!ELIGIBLE_RETURN_CODES.has(customsCode)) reasons.push(`海关监管代码 ${customsCode} 不适用第 16 号公告，专项范围为 9610、9710、9810、1210。`)

  const exportDate = optIsoDate(p?.exportDate, 'exportDate')
  const returnDate = optIsoDate(p?.returnDate, 'returnDate')
  const exportDay = exportDate?.toISOString().slice(0, 10)
  if (!exportDay) pending.push('请提供原出口申报日期。')
  else if (exportDay < RETURN_DECLARATION_START || exportDay > RETURN_DECLARATION_END) {
    reasons.push(`出口申报日期 ${exportDay} 超出第 16 号公告适用期间（${RETURN_DECLARATION_START} 至 ${RETURN_DECLARATION_END}）。`)
  }
  if (!returnDate) pending.push('请提供商品退运进境日期。')

  const windowStart = isZoneExport
    ? optIsoDate(p?.zoneExitDate, 'zoneExitDate')
    : optIsoDate(p?.departureDate, 'departureDate') ?? exportDate
  if (isZoneExport) {
    if (!windowStart) pending.push('1210 须提供货物从海关特殊监管区域或保税物流中心（B 型）出区离境的日期。')
    const returnedOutsideZone = optBoolean(p?.returnedOutsideZone, 'returnedOutsideZone')
    if (returnedOutsideZone === null) pending.push('请确认 1210 货物是否退运至境内区外。')
    else if (!returnedOutsideZone) reasons.push('1210 专项要求货物退运至境内区外。')
  }
  if (returnDate && ((windowStart && returnDate < windowStart) || (exportDate && returnDate < exportDate))) {
    throw new CalcInputError('退运进境日期不得早于出口申报日期或适用的离境日期')
  }

  const deadline = windowStart && addCalendarMonths(windowStart, 6)
  if (deadline && deadline.getUTCFullYear() > 9999) throw new CalcInputError('退运截止日超出四位年份范围')
  const returnDeadline = deadline?.toISOString().slice(0, 10) ?? null
  const monthsSinceExport = windowStart && returnDate
    ? round2((returnDate - windowStart) / 86_400_000 / 30.4375)
    : optNum(p?.monthsSinceExport, null, 'monthsSinceExport')
  if (deadline && returnDate && returnDate > deadline) reasons.push(`退运进境超过 6 个月，测算截止日为 ${returnDeadline}。`)
  if (inOriginalCondition === null) pending.push('请确认商品是否符合原状退运条件。')
  else if (!inOriginalCondition) reasons.push('商品不符合原状退运条件。')
  if (isFood === null) pending.push('请确认商品是否为食品。')
  else if (isFood) reasons.push('第 16 号公告的退运免税范围不含食品。')
  if (!returnReason) pending.push('请确认退运原因为滞销或退货。')
  else if (!['unsold', 'customer_return', '滞销', '退货'].includes(returnReason)) reasons.push('第 16 号公告仅适用于因滞销或退货退运的商品。')

  if (refundedExportTax === null) pending.push('请确认原出口已退税金额，未退税填 0。')
  if (refundedExportTax > 0 && optBoolean(p?.exportRefundRepaid, 'exportRefundRepaid') !== true) {
    pending.push('已办理出口退税的，须先向主管税务机关补缴原退税款。')
  }
  if (hasTaxCertificate !== true) pending.push('请确认已取得主管税务机关出具的《出口货物已补税/未退税证明》。')

  const eligibilityStatus = reasons.length > 0 ? 'ineligible' : pending.length > 0 ? 'pending' : 'eligible'
  const eligible = eligibilityStatus === 'eligible'
  const importTariff = exportValueCny * tariffRate
  const dutiablePlusTariff = exportValueCny + importTariff
  const taxBase = ctr > 0 ? dutiablePlusTariff / (1 - ctr) : dutiablePlusTariff
  const importConsumptionTax = taxBase * ctr
  const importVat = taxBase * importVatRate
  const totalImportTax = importTariff + importConsumptionTax + importVat
  const netCashBenefit = eligible ? round2(totalImportTax - refundedExportTax) : null

  const steps = [
    `出口申报日期 ${exportDay ?? '待确认'}，退运进境日期 ${returnDate?.toISOString().slice(0, 10) ?? '待确认'}。六个月从${isZoneExport ? '出区离境日' : '出口日'} ${windowStart?.toISOString().slice(0, 10) ?? '待确认'} 起算，测算截止日 ${returnDeadline ?? '待确认'}。`,
    `按普通进口税率估算关税 = ${exportValueCny} × ${tariffRate} = ${round2(importTariff)} 元`,
  ]
  if (ctr > 0) {
    steps.push(`进口消费税组价 = (${exportValueCny} + ${round2(importTariff)}) ÷ (1 − ${ctr}) = ${round2(taxBase)} 元；进口消费税 = ${round2(importConsumptionTax)} 元`)
  }
  steps.push(
    `按普通进口税率估算进口增值税 = ${round2(taxBase)} × ${importVatRate} = ${round2(importVat)} 元`,
    `普通进口情形下的税费对照值为 ${round2(totalImportTax)} 元（占货值 ${((totalImportTax / exportValueCny) * 100).toFixed(2)}%）。`,
  )
  if (eligible && refundedExportTax > 0) {
    steps.push(`扣除退税补缴后的净现金流测算 = ${round2(totalImportTax)} − ${round2(refundedExportTax)} = ${netCashBenefit} 元`)
  }

  const warnings = reasons.map((reason) => `【专项不适用】${reason}`)
  warnings.push(...pending.map((reason) => `【待核验】${reason}`))
  if (eligible) {
    warnings.push('申办时提交《出口货物已补税/未退税证明》、出口申报清单或报关单，以及滞销声明或退货记录等材料，由海关核验。')
  } else if (eligibilityStatus === 'ineligible') {
    if (ELIGIBLE_RETURN_CODES.has(customsCode) && exportDay >= '2023-01-30' && exportDay <= '2025-12-31') {
      warnings.push('2023-01-30 至 2025-12-31 的出口申报批次，另核对三部门公告 2023 年第 4 号及第 34 号的历史专项条件。')
    }
    warnings.push('另按《关税法》第 39 条及进口环节税收规定判断普通复运进境待遇，如因品质、规格或不可抗力在一年内原状复运进境，可核对不征收进口关税的条件。')
  }

  let summaryLine = '第 16 号公告专项资格待核验，请补齐待核事项。'
  if (eligible) summaryLine = `按输入符合第 16 号公告专项条件，估算免征进口关税、进口环节增值税和消费税合计 ${round2(totalImportTax)} 元。`
  else if (eligibilityStatus === 'ineligible') summaryLine = '第 16 号公告专项不适用，实际税费须按适用的复运进境规定另行判断。'

  return {
    scenario: '跨境电商出口退运免税资格与省税测算（2026年第16号公告）',
    customsCode,
    exportValueCny: round2(exportValueCny),
    monthsSinceExport,
    returnDeadline,
    eligible,
    eligibilityStatus,
    disqualifyReasons: reasons,
    pendingReasons: pending,
    importTariff: round2(importTariff),
    importConsumptionTax: round2(importConsumptionTax),
    importVat: round2(importVat),
    totalImportTaxSaved: eligible ? round2(totalImportTax) : 0,
    generalTradeImportTax: round2(totalImportTax),
    refundedExportTax: refundedExportTax === null ? null : round2(refundedExportTax),
    netCashBenefit,
    taxPayable: eligible ? 0 : null,
    summaryLine,
    steps,
    warnings,
    policyRefs: [
      { ref: '财政部 海关总署 税务总局公告2026年第16号', note: '规定出口申报期间、六个月时限、商品条件、退运原因与退税补缴凭证，1210 从出区离境起算并退至境内区外' },
      { ref: '《中华人民共和国关税法》第39条', note: '普通出口货物原状复运进境不征收进口关税的原因与时限条件' },
    ],
  }
}

/** 场景 9：生产企业出口货物“免、抵、退”税五步法测算（工贸一体/工厂型跨境卖家）。 */
export function exportRebateManufacturer(p = {}) {
  const exportFobCny = reqNum(p?.exportFobCny, 'exportFobCny 必须是正数（当期出口离岸价 FOB 人民币，元）', { allowZero: false })
  const totalInputVat = reqNum(p?.totalInputVat, 'totalInputVat 必须是非负数字（当期全部可抵扣进项税额，元）')
  const vatRate = optNum(p?.vatRate, 0.13, 'vatRate')
  const rebateRate = optNum(p?.rebateRate, vatRate, 'rebateRate')
  const dutyFreeMaterialsCny = optNum(p?.dutyFreeMaterialsCny, 0, 'dutyFreeMaterialsCny')
  const domesticOutputVat = optNum(p?.domesticOutputVat, 0, 'domesticOutputVat')
  const priorCreditCarryover = optNum(p?.priorCreditCarryover, 0, 'priorCreditCarryover')

  if (vatRate > 1 || rebateRate > 1) throw new CalcInputError('vatRate 与 rebateRate 应为 0~1 小数（如 13% 传 0.13）')
  if (dutyFreeMaterialsCny > exportFobCny) throw new CalcInputError('dutyFreeMaterialsCny（免税购进原材料价格）不能大于当期出口离岸价 exportFobCny')

  const warnings = []
  const effRebateRate = Math.min(vatRate, rebateRate)
  if (rebateRate > vatRate) {
    warnings.push(`传入退税率 ${rebateRate} 高于征税率 ${vatRate}，已按孰低原则锁定有效退税率为 ${effRebateRate}。`)
  }

  const netFob = round2(exportFobCny - dutyFreeMaterialsCny)
  const nonDeductibleToCost = taxProduct(netFob, vatRate, false, effRebateRate)
  const netInputAfterTransfer = totalInputVat - nonDeductibleToCost
  const currentTaxBalance = round2(domesticOutputVat - netInputAfterTransfer - priorCreditCarryover)

  const vatPayable = Math.max(0, currentTaxBalance)
  const endingCredit = Math.max(0, -currentTaxBalance)
  const maxRebateLimit = taxProduct(netFob, effRebateRate)
  const taxRefund = Math.min(endingCredit, maxRebateLimit)
  const taxExemptOffset = round2(maxRebateLimit - taxRefund)
  const nextCarryover = round2(endingCredit - taxRefund)

  const steps = [
    `计税基础 = 出口离岸价 ${exportFobCny} − 免税购进料件 ${dutyFreeMaterialsCny} = ${round2(netFob)} 元`,
    `① 不得免征和抵扣税额（转成本）= ${round2(netFob)} × (${vatRate} − ${effRebateRate}) = ${round2(nonDeductibleToCost)} 元`,
    `② 当期应纳税额 = 内销销项 ${domesticOutputVat} − (全部进项 ${totalInputVat} − 转出 ${round2(nonDeductibleToCost)}) − 上期留抵 ${priorCreditCarryover} = ${round2(currentTaxBalance)} 元`,
    `③ 当期应缴增值税 ${round2(vatPayable)} 元，期末留抵税额 ${round2(endingCredit)} 元；当期免抵退税额上限 = ${round2(netFob)} × ${effRebateRate} = ${round2(maxRebateLimit)} 元`,
    `④ 当期应退税额 = min(${round2(endingCredit)}, ${round2(maxRebateLimit)}) = ${round2(taxRefund)} 元`,
    `⑤ 当期免抵税额 = ${round2(maxRebateLimit)} − ${round2(taxRefund)} = ${round2(taxExemptOffset)} 元｜结转下期留抵 = ${round2(nextCarryover)} 元`,
  ]

  if (taxExemptOffset > 0) {
    warnings.push(`【城建税及附加待核】试算免抵税额 ${round2(taxExemptOffset)} 元，请按税务机关正式审核批准的当期免抵税额核对城建税、教育费附加及地方教育附加的计征依据。`)
  }
  if (dutyFreeMaterialsCny > 0) {
    warnings.push('已按免税购进料件抵减免抵退计税基础；进料加工业务须按主管税务机关核定的实耗法/购进法办理年度核销。')
  }
  warnings.push('生产企业自产或视同自产货物适用免抵退税；外购非视同自产贸易货物需区分口径，切勿混报。')

  const summaryLine = `当期应缴增值税 ${round2(vatPayable)} 元｜应退增值税 ${round2(taxRefund)} 元｜免抵税额 ${round2(taxExemptOffset)} 元｜结转下期留抵 ${round2(nextCarryover)} 元`

  return {
    scenario: '生产企业出口“免、抵、退”税测算',
    exportFobCny: round2(exportFobCny),
    dutyFreeMaterialsCny: round2(dutyFreeMaterialsCny),
    nonDeductibleToCost: round2(nonDeductibleToCost),
    vatPayable: round2(vatPayable),
    endingCredit: round2(endingCredit),
    maxRebateLimit: round2(maxRebateLimit),
    taxRefund: round2(taxRefund),
    taxExemptOffset: round2(taxExemptOffset),
    nextCarryover: round2(nextCarryover),
    summaryLine,
    steps,
    warnings,
    policyRefs: [
      { ref: '财政部 税务总局公告2026年第11号', note: '出口业务增值税政策：生产企业出口自产货物适用免抵退税办法' },
      { ref: '国家税务总局公告2026年第5号', note: '《出口业务增值税和消费税退（免）税管理办法》免抵退五步计算与单证备案要求' },
      { ref: '财税〔2005〕25号', note: '生产企业经税务机关正式审核批准的当期免抵的增值税税额应纳入城市维护建设税和教育费附加的计征范围' },
    ],
  }
}

/** 场景 10：500 万一般纳税人强制认定临界 & 小规模 vs 一般纳税人进项抵扣拐点测算。 */
export function vatTaxpayerThreshold(p = {}) {
  const rolling12m = reqNum(p?.rolling12mTaxableSales, 'rolling12mTaxableSales 必须是非负数字（近连续12个月累计应税销售额，元）')
  const projectedGross = optNum(p?.projectedAnnualGrossSales, rolling12m > 0 ? rolling12m : 4_000_000, 'projectedAnnualGrossSales')
  const deductibleCostRatio = optNum(p?.deductibleCostRatio, 0.65, 'deductibleCostRatio')
  const inputVatRate = optNum(p?.inputVatRate, 0.13, 'inputVatRate')
  const generalOutputRate = optNum(p?.generalOutputRate, 0.13, 'generalOutputRate')
  const smallScaleRate = optNum(p?.smallScaleRate, 0.01, 'smallScaleRate')
  const hasExportRebateDemand = boolOrDefault(p?.hasExportRebateDemand, true, 'hasExportRebateDemand')
  const taxPeriod = optCleanStr(p?.taxPeriod, 'taxPeriod')
  const periodTaxableSales = optNum(p?.periodTaxableSales, null, 'periodTaxableSales')
  const periodWaivedSales = optNum(p?.periodWaivedSales, 0, 'periodWaivedSales')

  if (deductibleCostRatio > 1 || inputVatRate > 1 || generalOutputRate > 1 || smallScaleRate > 1) {
    throw new CalcInputError('占比与税率参数均须为 0~1 之间的小数（如 65% 传 0.65，1% 传 0.01）')
  }
  if (taxPeriod && taxPeriod !== 'month' && taxPeriod !== 'quarter') throw new CalcInputError('taxPeriod 须为 month（按月）或 quarter（按季）')
  if (Boolean(taxPeriod) !== (periodTaxableSales !== null)) throw new CalcInputError('请同时填写税期 taxPeriod 和当期不含税销售额 periodTaxableSales')
  if (periodWaivedSales > (periodTaxableSales ?? 0)) throw new CalcInputError('放弃起征点免税的销售额不得超过当期不含税销售额')

  let periodSmallScale = null
  if (taxPeriod) {
    const threshold = taxPeriod === 'month' ? 100_000 : 300_000
    const reachesThreshold = periodTaxableSales >= threshold
    const taxBase = reachesThreshold ? periodTaxableSales : periodWaivedSales
    periodSmallScale = {
      taxPeriod,
      threshold,
      periodTaxableSales,
      reachesThreshold,
      exemptSales: round2(periodTaxableSales - taxBase),
      taxBase,
      estimatedVat: round2(taxBase * smallScaleRate),
    }
  }

  const THRESHOLD = 5_000_000
  const remainingQuota = Math.max(0, THRESHOLD - rolling12m)
  const utilizationPct = round2((rolling12m / THRESHOLD) * 100)
  const exceeded = rolling12m > THRESHOLD

  const smallScaleTax = (projectedGross / (1 + smallScaleRate)) * smallScaleRate
  const generalOutputTax = (projectedGross / (1 + generalOutputRate)) * generalOutputRate
  const generalInputTax = ((projectedGross * deductibleCostRatio) / (1 + inputVatRate)) * inputVatRate
  const generalNetTax = Math.max(0, generalOutputTax - generalInputTax)

  const outFactor = generalOutputRate / (1 + generalOutputRate)
  const inFactor = inputVatRate / (1 + inputVatRate)
  const smallFactor = smallScaleRate / (1 + smallScaleRate)
  const candidate = inFactor > 0 ? (outFactor - smallFactor) / inFactor : null
  const breakevenInputRatio = candidate !== null && candidate >= 0 && candidate <= 1 ? candidate : null
  const breakevenPct = breakevenInputRatio === null ? null : round2(breakevenInputRatio * 100)
  const breakText = breakevenPct === null ? '无唯一可行平衡点' : `${breakevenPct}%`
  const taxDiff = round2(round2(generalNetTax) - round2(smallScaleTax))
  const steps = [
    `500 万登记标准监测：连续不超过 12 个月或 4 个季度的累计应征增值税销售额 ${round2(rolling12m)} 元，占比 ${utilizationPct}%，${exceeded ? `已超标 ${round2(rolling12m - THRESHOLD)} 元` : `剩余额度 ${round2(remainingQuota)} 元`}`,
    `按预计年含税营收 ${round2(projectedGross)} 元对比国内应税税负：`,
    `· 小规模路径（征收率 ${(smallScaleRate * 100).toFixed(1)}%）：应纳增值税 = ${round2(projectedGross)} ÷ (1 + ${smallScaleRate}) × ${smallScaleRate} = ${round2(smallScaleTax)} 元`,
    `· 一般纳税人路径（销项 ${(generalOutputRate * 100).toFixed(1)}% / 进项占比 ${(deductibleCostRatio * 100).toFixed(1)}%）：销项 ${round2(generalOutputTax)} − 进项 ${round2(generalInputTax)} = ${round2(generalNetTax)} 元`,
    breakevenPct === null ? `· 无差别税负临界拐点：${breakText}` : `· 无差别税负临界拐点：可取得专票的含税成本占比达到 ${breakevenPct}% 时，两类主体内销增值税持平；高于 ${breakevenPct}% 则一般纳税人更省税`,
  ]
  if (periodSmallScale) {
    const { threshold, reachesThreshold, taxBase, estimatedVat } = periodSmallScale
    const comparison = reachesThreshold ? '达到起征点，全额纳入计税基数' : '低于起征点，仅对放弃免税的销售额计税'
    steps.push(`假设按小规模申报，${taxPeriod === 'month' ? '月' : '季'}不含税销售额 ${periodTaxableSales} 元，起征点 ${threshold} 元。${comparison}，按计税基数 ${taxBase} 元 × ${smallScaleRate} 估算增值税 ${estimatedVat} 元。`)
  }

  const warnings = []
  if (exceeded) {
    warnings.push('【强制转一般纳税人红灯】超过 500 万元的，应在超标次月的申报纳税期限内办理登记。因自行补充或更正、风控核查、稽查查补等调整导致超标的，从调整之日起 10 个工作日内办理。自然人及符合规定并选择按小规模纳税的非企业单位依公告处理。')
    warnings.push('一般纳税人通常从超标所属期首日生效，涉及 2025 年或更早所属期按公告第十一条执行。逾期未办理的，自规定期限结束后第 5 个工作日起按一般纳税人管理，生效日仍按公告确定，已按小规模申报的所属期须逐期更正并确认相关扣税凭证用途。')
  } else if (utilizationPct >= 80) {
    warnings.push(`⚠【500 万红线黄灯】累计应税销售额已达 500 万红线的 ${utilizationPct}%（仅余 ${round2(remainingQuota)} 元），请提前梳理进项专票供应链与主体规划，避免被动强制转档后因缺进项导致税负骤增。`)
  }
  if (periodSmallScale || projectedGross <= 1_200_000) {
    warnings.push('2026-01-01 至 2027-12-31 按实际税期判断。月不含税销售额低于 10 万元或季不含税销售额低于 30 万元时适用起征点免税，等于边界即达到起征点，按规定以全额计税。差额征收以扣除后的不含税余额判断。')
    warnings.push('未达起征点时可就部分或全部交易放弃免税并按规定开具专票。税额按所填征收率估算，另有税收优惠或税率不同的业务应分别核对。')
  }
  if (hasExportRebateDemand) {
    warnings.push('【跨境出口关键分水岭】小规模纳税人出口仅适用“免税不退税”（进项税无法退回）；若采购可取得 13% 专票，主动登记一般纳税人可办理出口免退税，往往大幅优于小规模，请联动「供应商开票加点毛利临界」测算！')
  }

  const domesticBetter = taxDiff === 0 ? "两路径按分持平" : taxDiff > 0 ? `内销口径小规模少缴 ${round2(taxDiff)} 元` : `内销口径一般纳税人少缴 ${round2(Math.abs(taxDiff))} 元`
  const summaryLine = `${exceeded ? '已超 500 万登记标准，须核对适用情形' : `距 500 万红线剩余 ${round2(remainingQuota)} 元（${utilizationPct}%）`}｜进项专票占比拐点 ${breakText}｜${domesticBetter}`

  return {
    scenario: '500 万一般纳税人临界与税负拐点测算',
    rolling12mTaxableSales: round2(rolling12m),
    remainingQuota: round2(remainingQuota),
    utilizationPct,
    exceeded,
    smallScaleVat: round2(smallScaleTax),
    generalVat: round2(generalNetTax),
    periodSmallScale,
    breakevenInputRatio: breakevenInputRatio === null ? null : round2(breakevenInputRatio),
    breakevenInputPct: breakevenPct,
    taxPayable: round2(exceeded ? generalNetTax : Math.min(smallScaleTax, generalNetTax)),
    summaryLine,
    steps,
    warnings,
    policyRefs: [
      { ref: '《中华人民共和国增值税法》第9条、第23条', note: '500 万元为小规模纳税人年度标准。达到起征点时以全额计算增值税。' },
      { ref: '国家税务总局公告2026年第2号', note: '一般纳税人登记标准、期限、例外与生效规则，以法定应征增值税销售额为准' },
      { ref: '财政部 税务总局公告2026年第10号', note: '2026–2027 年小规模纳税人的按月和按季起征点及减按 1% 征收政策' },
      { ref: '国家税务总局公告2026年第4号', note: '未达起征点时，可以对全部或部分交易放弃免税' },
      { ref: '国家税务总局公告2026年第24号', note: '2026-12-01 发、2027-01-01 施行：税款所属期 2027-01-01 起全国除自然人外统一启用新版《增值税及附加税费申报表》（合并一般纳税人与小规模纳税人申报表；2027 年 1 月申报 2026 年属期的税不适用）' },
    ],
  }
}

/**
 * 场景 11：出口退税取消/下调（2026年第2号/第29号/第11号）与电池消费税（2026年第20号）双税毛利冲击测算。
 * 严守护城河纪律：仅提供通用确定性算术模型，不内嵌 362 项税号全量字典；具体税号须核对官方附件或 IMA 知识库。
 */
const REBATE_PENDING_LABELS = {
  exportDate: '报关单出口日期', oldRebateRate: '原退税率', newRebateRate: '调整后退税率（或选择分期品类）',
}

/** 关键业务事实未确认：只回传输入和待补项，所有测算值置 null，不出数也不用 0 顶替。 */
function pendingRebateImpact(p, pendingFields) {
  const shape = exportRebateCancelImpact({ ...p, policySimulation: true })
  const inputs = new Set(['scenario', 'purchaseGrossCny', 'exportFobCny', 'exportDate', 'productCategory', 'policyRefs',
    'hasValidCmaReport', 'meetsNationalStandard', 'cmaScopeCovered'])
  const blank = (obj) => Object.fromEntries(Object.entries(obj).map(([key, value]) => [key,
    inputs.has(key) ? value : key === 'consumptionTaxBreakdown' ? blank(value) : null]))
  const missing = pendingFields.map((key) => REBATE_PENDING_LABELS[key]).join('、')
  const guide = '请补齐后重新计算。只想看政策影响，可主动选择「按政策模拟」，结果会标明为模拟，不能当作实际业务结果。'
  return {
    ...blank(shape),
    scenario: '出口退税取消/下调与电池消费税双税毛利冲击测算（待确认）',
    status: 'pending_confirmation',
    resultType: 'pending',
    resultLabel: '待确认，未出测算结果',
    pendingFields,
    summaryLine: `待确认：未填${missing}，暂不出测算结果`,
    steps: [`未填${missing}，无法判断本批适用哪一档退税率和消费税，未做计算。`, guide],
    warnings: [`【待确认】未填${missing}。${guide}`],
  }
}

export function exportRebateCancelImpact(p = {}) {
  const purchaseGrossCny = reqNum(p?.purchaseGrossCny, 'purchaseGrossCny 必须是正数（含税采购金额，元）', { allowZero: false })
  const exportFobCny = reqNum(p?.exportFobCny, 'exportFobCny 必须是正数（出口离岸价 FOB 人民币，元）', { allowZero: false })
  const vatRate = optNum(p?.vatRate, 0.13, 'vatRate')
  const otherCostsCny = optNum(p?.otherCostsCny, 0, 'otherCostsCny')
  const cancelAppliesDeemedDomesticVat = boolOrDefault(p?.cancelAppliesDeemedDomesticVat, true, 'cancelAppliesDeemedDomesticVat')
  const isConsumptionTaxItem = boolOrDefault(p?.isConsumptionTaxItem, false, 'isConsumptionTaxItem')
  const isFinishedPowerBank = boolOrDefault(p?.isFinishedPowerBank, false, 'isFinishedPowerBank')
  const consumptionTaxRate = optNum(p?.consumptionTaxRate, 0.02, 'consumptionTaxRate')
  const hasValidCmaReport = optBoolean(p?.hasValidCmaReport, 'hasValidCmaReport')
  const meetsNationalStandard = optBoolean(p?.meetsNationalStandard, 'meetsNationalStandard')
  const cmaScopeCovered = optBoolean(p?.cmaScopeCovered, 'cmaScopeCovered')
  const exportConsumptionTaxExempt = boolOrDefault(p?.exportConsumptionTaxExempt, true, 'exportConsumptionTaxExempt')
  const oldConsumptionTaxExempt = boolOrDefault(p?.oldConsumptionTaxExempt, true, 'oldConsumptionTaxExempt')
  const rawIncludesCt = p?.purchasePriceIncludesConsumptionTax !== undefined && p?.purchasePriceIncludesConsumptionTax !== ''
    ? p.purchasePriceIncludesConsumptionTax
    : p?.purchaseIncludesConsumptionTax
  const purchasePriceIncludesConsumptionTax = boolOrDefault(rawIncludesCt, false, 'purchasePriceIncludesConsumptionTax')
  const exportDateObj = optIsoDate(p?.exportDate ?? p?.customsExportDate ?? p?.报关出口日期, 'exportDate')
  const exportDateStr = exportDateObj ? exportDateObj.toISOString().slice(0, 10) : ''
  const productCategory = optCleanStr(p?.productCategory ?? p?.taxStage, 'productCategory')
  if (!new Set(['', 'battery_22', 'nev_67', 'bamboo_ecig_24', 'pv_general']).has(productCategory)) {
    throw new CalcInputError('productCategory 仅支持 battery_22、nev_67、bamboo_ecig_24 或 pv_general')
  }

  // 默认按实际业务测算，缺关键事实即待确认；政策模拟须由使用者主动选择。
  const policySimulation = boolOrDefault(p?.policySimulation, false, 'policySimulation')

  // Retain explicit scenario overrides, but distinguish them from date-based defaults.
  const april = exportDateStr >= '2027-04-01'
  // 各品类退税调整生效日；生效日之前默认沿用原退税率，不得提前计取消/下调。
  const rebateEffectiveDate = {
    nev_67: '2027-04-01', bamboo_ecig_24: '2027-04-01', battery_22: '2026-04-01', pv_general: '2026-04-01',
  }[productCategory] ?? null
  const beforeRebateChange = Boolean(exportDateStr && rebateEffectiveDate && exportDateStr < rebateEffectiveDate)
  // [原退税率, 本期退税率]；原退税率 null = 未内置，本期 null = 与原退税率相同（尚未生效）。
  const scheduled = !exportDateStr ? null
    : productCategory === 'nev_67' ? [0.13, april ? 0.09 : 0.13]
    : productCategory === 'bamboo_ecig_24' ? [null, april ? 0 : null]
    : productCategory === 'battery_22' && exportDateStr >= '2027-01-01' ? [0.06, 0]
    : productCategory === 'battery_22' ? [0.09, beforeRebateChange ? 0.09 : 0.06]
    : productCategory === 'pv_general' ? [0.09, beforeRebateChange ? 0.09 : 0]
    : null
  const oldRebateRate = optNum(p?.oldRebateRate, scheduled?.[0] ?? ({ pv_general: 0.09, nev_67: 0.13 }[productCategory] ?? 0.06), 'oldRebateRate')
  const scheduledNewRate = scheduled ? scheduled[1] ?? oldRebateRate : null
  const newRebateRate = optNum(p?.newRebateRate, scheduledNewRate ?? (productCategory === 'nev_67' ? 0.09 : 0), 'newRebateRate')
  const customStage = scheduled && (newRebateRate !== scheduledNewRate ||
    (scheduled[0] !== null && oldRebateRate !== scheduled[0]))
  const isBlank = (v) => v === undefined || v === null || String(v).trim() === ''
  const oldRebateRateMissing = isBlank(p?.oldRebateRate)
  const oldRebateRateAssumed = Boolean(oldRebateRateMissing && (scheduled?.[0] ?? null) === null)
  // 政策模拟下选了分期品类却没填出口日期和新退税率：假设调整已生效，结果写明这一假设。
  const assumedEffectiveFrom = !exportDateStr && isBlank(p?.newRebateRate)
    ? { nev_67: '2027-04-01', bamboo_ecig_24: '2027-04-01', battery_22: '2027-01-01', pv_general: '2026-04-01' }[productCategory] ?? null
    : null
  for (const [name, v] of Object.entries({ vatRate, oldRebateRate, newRebateRate })) {
    if (v > 1) throw new CalcInputError(`${name} 必须是 0~1 的小数（如 13% 传 0.13，6% 传 0.06）`)
  }
  if (consumptionTaxRate >= 1) throw new CalcInputError('consumptionTaxRate（消费税率）必须小于 1（如 2% 传 0.02，4% 传 0.04）')

  if (!policySimulation) {
    const pendingFields = [
      ...(exportDateStr ? [] : ['exportDate']),
      // 内置分期没有的税率不能拿占位值当实际业务结果。
      ...(exportDateStr && oldRebateRateMissing && (scheduled?.[0] ?? null) === null ? ['oldRebateRate'] : []),
      ...(exportDateStr && isBlank(p?.newRebateRate) && !scheduled ? ['newRebateRate'] : []),
    ]
    if (pendingFields.length) return pendingRebateImpact(p, pendingFields)
  }
  const isSimulation = policySimulation || Boolean(customStage)

  const purchaseExclTax = purchaseGrossCny / (1 + vatRate)
  const inputVat = purchaseGrossCny - purchaseExclTax
  const effOldRate = Math.min(vatRate, oldRebateRate)
  const effNewRate = Math.min(vatRate, newRebateRate)

  // 消费税侧分列核算（2026#20 国标+CMA+附表覆盖硬门禁 & 法定税率档位校验 & 2027-09-01/2028-04-01 2% 过渡终止门禁 & 第三条出口退免开关）
  const ordinaryPv = productCategory === 'pv_general'
  // 本场景消费税指电池消费税：未选品类按锂电等应税电池 2026-09-01 开征口径。
  const beforeStart = Boolean(exportDateStr) && (ordinaryPv ? !april :
    (productCategory === 'battery_22' || productCategory === '') && exportDateStr < '2026-09-01')
  const consumptionTaxApplies = isConsumptionTaxItem && !isFinishedPowerBank && !beforeStart
  const requestedConsumptionTaxRate = (ordinaryPv && consumptionTaxRate === 0)
    ? (exportDateStr ? 0.02 : 0.04) : consumptionTaxRate
  const isStatutoryBatteryRate = [0, 0.02, 0.04].some((r) => Math.abs(requestedConsumptionTaxRate - r) < 1e-9)
  const nonStatutoryRateProvided = consumptionTaxApplies && !isStatutoryBatteryRate
  const datedRelief = Boolean(exportDateStr) && requestedConsumptionTaxRate < 0.04
  const standardOrScopeFailed = datedRelief ? meetsNationalStandard !== true || cmaScopeCovered !== true
    : meetsNationalStandard === false || cmaScopeCovered === false
  const transition2PctExpired = Boolean(
    consumptionTaxApplies &&
    exportDateStr &&
    (productCategory === 'pv_general' ? exportDateStr >= '2028-04-01' : exportDateStr >= '2027-09-01'),
  )
  const transitionExpiryBlocked = transition2PctExpired && isStatutoryBatteryRate && requestedConsumptionTaxRate > 0 && requestedConsumptionTaxRate < 0.04
  const cmaGateBlocked = consumptionTaxApplies && (
    standardOrScopeFailed ||
    (requestedConsumptionTaxRate < 0.04 && hasValidCmaReport !== true)
  )
  const applicableConsumptionTaxRate = !consumptionTaxApplies
    ? 0
    : nonStatutoryRateProvided || cmaGateBlocked || transitionExpiryBlocked
      ? 0.04
      : requestedConsumptionTaxRate
  const customConsumptionTaxAssumptionRefCny = nonStatutoryRateProvided ? purchaseExclTax * requestedConsumptionTaxRate : null
  const domesticProductionConsumptionTax = consumptionTaxApplies ? purchaseExclTax * applicableConsumptionTaxRate : 0
  const conditionalCmaConsumptionTaxRef = cmaGateBlocked && isStatutoryBatteryRate && !transition2PctExpired
    ? purchaseExclTax * requestedConsumptionTaxRate
    : null
  const cmaRiskExtraTax = cmaGateBlocked
    ? Math.max(0, domesticProductionConsumptionTax - purchaseExclTax * Math.min(0.04, transitionExpiryBlocked ? 0.04 : requestedConsumptionTaxRate))
    : 0
  // 购价已含消费税时，供应商按报价税率仅内嵌基准税额；缺国标/CMA/附表触发的补征差额 cmaRiskExtraTax 不在购价内、亦不可退免
  const purchaseEmbeddedConsumptionTax =
    consumptionTaxApplies && purchasePriceIncludesConsumptionTax
      ? Math.max(0, domesticProductionConsumptionTax - cmaRiskExtraTax)
      : 0
  // 当出口消费税退免开启但国标/CMA/附表门禁未通过时，仅已具备合规完税/减免依据的基准部分可退免，缺 CMA 触发的补征差额 cmaRiskExtraTax 形成新增负担
  const exportConsumptionTaxRefundable = !consumptionTaxApplies || !exportConsumptionTaxExempt
    ? 0
    : Math.max(0, domesticProductionConsumptionTax - cmaRiskExtraTax)
  const unrefundedConsumptionTaxCost = !consumptionTaxApplies
    ? 0
    : !exportConsumptionTaxExempt
      ? (purchasePriceIncludesConsumptionTax ? cmaRiskExtraTax : domesticProductionConsumptionTax)
      : cmaRiskExtraTax

  // 分离旧基准消费税负担（原退免或未开征期默认 0，支持 oldConsumptionTaxExempt 覆盖）与新口径消费税负担，杜绝正负代数抵消！
  const oldCtCostInProfit = !consumptionTaxApplies
    ? 0
    : purchasePriceIncludesConsumptionTax
      ? (oldConsumptionTaxExempt ? -purchaseEmbeddedConsumptionTax : 0)
      : (oldConsumptionTaxExempt ? 0 : domesticProductionConsumptionTax)
  const newCtCostInProfit = !consumptionTaxApplies
    ? 0
    : purchasePriceIncludesConsumptionTax
      ? unrefundedConsumptionTaxCost - exportConsumptionTaxRefundable
      : unrefundedConsumptionTaxCost

  // 旧口径（按一般纳税人外贸企业免退税测算）
  const oldVatRefund = purchaseExclTax * effOldRate
  const oldNonRefundableCost = purchaseExclTax * (vatRate - effOldRate)
  const oldNetPurchaseCost = purchaseGrossCny - oldVatRefund
  const oldGrossProfitBeforeCt = exportFobCny - oldNetPurchaseCost - otherCostsCny
  const oldGrossProfit = oldGrossProfitBeforeCt - oldCtCostInProfit

  // 新口径：newRebateRate === 0 且适用第 11 号第七条 → 视同内销征税；否则按免税不退或下调后新退税率测算
  let newMode = 'reduced_rebate'
  let newVatRefund = 0
  let newVatPayable = 0
  let newNonRefundableCost = 0
  let newGrossProfitBeforeCt = 0
  let newGrossProfit = 0
  let exactRequiredFob = exportFobCny
  let exactRequiredFobPreCt = exportFobCny
  let evalNewProfitAtFob = (fob) => fob

  if (effNewRate === 0 && cancelAppliesDeemedDomesticVat && (!beforeRebateChange || customStage)) {
    newMode = 'deemed_domestic_vat'
    const deemedExclSales = exportFobCny / (1 + vatRate)
    const deemedOutputVat = deemedExclSales * vatRate
    newVatPayable = Math.max(0, deemedOutputVat - inputVat)
    newGrossProfitBeforeCt = deemedExclSales - purchaseExclTax - otherCostsCny
    newGrossProfit = newGrossProfitBeforeCt - newCtCostInProfit
    exactRequiredFob = (oldGrossProfit + purchaseExclTax + otherCostsCny + newCtCostInProfit) * (1 + vatRate)
    exactRequiredFobPreCt =
      (oldGrossProfitBeforeCt + purchaseExclTax + otherCostsCny + Math.max(0, newCtCostInProfit)) * (1 + vatRate)
    evalNewProfitAtFob = (fob) => fob / (1 + vatRate) - purchaseExclTax - otherCostsCny - newCtCostInProfit
  } else if (effNewRate === 0) {
    newMode = 'exempt_no_refund'
    newNonRefundableCost = inputVat
    newGrossProfitBeforeCt = exportFobCny - purchaseGrossCny - otherCostsCny
    newGrossProfit = newGrossProfitBeforeCt - newCtCostInProfit
    exactRequiredFob = oldGrossProfit + purchaseGrossCny + otherCostsCny + newCtCostInProfit
    exactRequiredFobPreCt =
      oldGrossProfitBeforeCt + purchaseGrossCny + otherCostsCny + Math.max(0, newCtCostInProfit)
    evalNewProfitAtFob = (fob) => fob - purchaseGrossCny - otherCostsCny - newCtCostInProfit
  } else {
    newMode = 'reduced_rebate'
    newVatRefund = purchaseExclTax * effNewRate
    newNonRefundableCost = purchaseExclTax * (vatRate - effNewRate)
    newGrossProfitBeforeCt = exportFobCny - (purchaseGrossCny - newVatRefund) - otherCostsCny
    newGrossProfit = newGrossProfitBeforeCt - newCtCostInProfit
    exactRequiredFob = oldGrossProfit + (purchaseGrossCny - newVatRefund) + otherCostsCny + newCtCostInProfit
    exactRequiredFobPreCt =
      oldGrossProfitBeforeCt + (purchaseGrossCny - newVatRefund) + otherCostsCny + Math.max(0, newCtCostInProfit)
    evalNewProfitAtFob = (fob) => fob - (purchaseGrossCny - newVatRefund) - otherCostsCny - newCtCostInProfit
  }

  // 容差随本批最大金额放大：固定 1e-9 在约 419 万元（2^22）以上小于浮点间隔，残差会被进位成多余的 0.01 元。
  const fobTol = Math.max(1e-9, 8 * Number.EPSILON * Math.max(purchaseGrossCny, exportFobCny, otherCostsCny, Math.abs(exactRequiredFob)))
  let requiredFobToKeepProfit = ceil2(exactRequiredFob, fobTol)
  if (round2(evalNewProfitAtFob(requiredFobToKeepProfit)) < round2(oldGrossProfit)) {
    requiredFobToKeepProfit = round2(requiredFobToKeepProfit + 0.01)
  }
  let requiredFobToKeepPreCtProfit = ceil2(exactRequiredFobPreCt, fobTol)
  if (round2(evalNewProfitAtFob(requiredFobToKeepPreCtProfit)) < round2(oldGrossProfitBeforeCt)) {
    requiredFobToKeepPreCtProfit = round2(requiredFobToKeepPreCtProfit + 0.01)
  }

  const profitDelta = newGrossProfit - oldGrossProfit
  const fobRaiseNeeded = Math.max(0, requiredFobToKeepProfit - exportFobCny)
  const fobRaisePct = exportFobCny > 0 ? (fobRaiseNeeded / exportFobCny) * 100 : 0
  const fobRaiseToKeepPreCtProfit = Math.max(0, requiredFobToKeepPreCtProfit - exportFobCny)
  const domesticConsumptionTaxRef = domesticProductionConsumptionTax
  const directConsumptionTaxPayable = !purchasePriceIncludesConsumptionTax ? unrefundedConsumptionTaxCost : cmaRiskExtraTax
  const totalTaxPayable = newVatPayable + directConsumptionTaxPayable

  const oldCtNote =
    oldCtCostInProfit > 0
      ? ` − 原未退免消费税 ${round2(oldCtCostInProfit)}`
      : oldCtCostInProfit < 0
        ? ` + 出口退还购价已含消费税 ${round2(-oldCtCostInProfit)}`
        : ''
  const ctCostNote =
    newCtCostInProfit > 0
      ? ` − 新口径未退免/补征消费税 ${round2(newCtCostInProfit)}`
      : newCtCostInProfit < 0
        ? ` + 出口退还购价已含消费税 ${round2(-newCtCostInProfit)}`
        : ''

  const steps = [
    `采购价税分离：含税采购 ${round2(purchaseGrossCny)} 元 ÷ (1 + ${vatRate}) = 不含税采购 ${round2(purchaseExclTax)} 元，进项税额 ${round2(inputVat)} 元`,
    `【原退税口径（退税率 ${(effOldRate * 100).toFixed(2)}%）】应退增值税 ${round2(oldVatRefund)} 元，征退差转成本 ${round2(oldNonRefundableCost)} 元 → 毛利 = ${round2(exportFobCny)} − (${round2(purchaseGrossCny)} − ${round2(oldVatRefund)})${otherCostsCny > 0 ? ` − 其他成本 ${round2(otherCostsCny)}` : ''}${oldCtNote} = ${round2(oldGrossProfit)} 元`,
  ]

  if (newMode === 'deemed_domestic_vat') {
    const deemedExcl = exportFobCny / (1 + vatRate)
    const deemedOut = deemedExcl * vatRate
    steps.push(
      `【取消退税·视同内销征税（2026年第11号第七条）】不含税销售额 = ${round2(exportFobCny)} ÷ (1 + ${vatRate}) = ${round2(deemedExcl)} 元，销项税 ${round2(deemedOut)} 元 − 进项税 ${round2(inputVat)} 元 = 应纳增值税 ${round2(newVatPayable)} 元（不含城建及附加）`,
      `新口径毛利 = 不含税收入 ${round2(deemedExcl)} − 不含税采购 ${round2(purchaseExclTax)}${otherCostsCny > 0 ? ` − 其他成本 ${round2(otherCostsCny)}` : ''}${ctCostNote} = ${round2(newGrossProfit)} 元`,
    )
  } else if (newMode === 'exempt_no_refund') {
    steps.push(
      `【免税不退对照口径（仅进项全额转成本）】应退增值税 0 元，进项转出 ${round2(newNonRefundableCost)} 元${ctCostNote} → 新口径毛利 = ${round2(newGrossProfit)} 元`,
    )
  } else if (beforeRebateChange && effNewRate === effOldRate) {
    steps.push(
      `【退税调整尚未生效（沿用原退税率 ${(effNewRate * 100).toFixed(2)}%）】应退增值税 ${round2(newVatRefund)} 元，征退差转成本 ${round2(newNonRefundableCost)} 元${ctCostNote} → 本期毛利 = ${round2(newGrossProfit)} 元`,
    )
  } else {
    steps.push(
      `【退税率下调口径（新退税率 ${(effNewRate * 100).toFixed(2)}%）】新应退增值税 ${round2(newVatRefund)} 元，征退差转成本 ${round2(newNonRefundableCost)} 元${ctCostNote} → 新口径毛利 = ${round2(newGrossProfit)} 元`,
    )
  }

  steps.push(
    `【同口径毛利变动】${round2(oldGrossProfit)} 元 → ${round2(newGrossProfit)} 元（差额 ${round2(profitDelta)} 元）；保同口径原毛利 ${round2(oldGrossProfit)} 元须调价至 FOB ${round2(requiredFobToKeepProfit)} 元（+${round2(fobRaiseNeeded)} 元 / +${round2(fobRaisePct)}%）${unrefundedConsumptionTaxCost > 0 && Math.abs(requiredFobToKeepPreCtProfit - requiredFobToKeepProfit) > 0.005 ? `；若同时覆盖未退免消费税 ${round2(unrefundedConsumptionTaxCost)} 元并恢复无消费税前毛利 ${round2(oldGrossProfitBeforeCt)} 元，FOB 须上调至 ${round2(requiredFobToKeepPreCtProfit)} 元（+${round2(fobRaiseToKeepPreCtProfit)} 元）` : ''}`,
  )

  if (isFinishedPowerBank) {
    steps.push('【消费税豁免】已标注为成品充电宝：属用电充电系统，不在 2026 年第 20 号公告电池消费税征税范围内（消费税额 0 元）。')
  } else if (consumptionTaxApplies) {
    const rateLabel = transitionExpiryBlocked
      ? `4.00%（2% 过渡期已于 ${productCategory === 'pv_general' ? '2028-04-01' : '2027-09-01'} 到期终止，强制法定 4%）`
      : cmaGateBlocked
        ? conditionalCmaConsumptionTaxRef === null ? '主口径按法定 4.00%（无可用减征参考值）'
          : `主口径按法定 4.00%（未确认国标+有效 CMA 报告；备齐国标+CMA 后 ${(requestedConsumptionTaxRate * 100).toFixed(2)}% 条件参考值为 ${round2(conditionalCmaConsumptionTaxRef)} 元）`
        : `${(applicableConsumptionTaxRate * 100).toFixed(2)}%`
    steps.push(
      `【消费税分列核算（2026年第20号）】国内生产环节应纳消费税（${rateLabel}）= ${round2(domesticProductionConsumptionTax)} 元｜购价已含消费税 = ${round2(purchaseEmbeddedConsumptionTax)} 元｜本批出口实际可退免额 = ${round2(exportConsumptionTaxRefundable)} 元｜实际未退免消费税成本 = ${round2(unrefundedConsumptionTaxCost)} 元。${exportConsumptionTaxExempt ? '当前按适用出口消费税退（免）税核算。' : '当前开关 exportConsumptionTaxExempt=false，未退免消费税已真实扣减新旧毛利并计入保毛利 FOB 公式。'}`,
    )
  }

  const stageStatus = exportDateStr
    ? {
        exportDate: exportDateStr,
        productCategory: productCategory || null,
        battery22ZeroRebateEffective: exportDateStr >= '2027-01-01',
        nev67Reduced9PctEffective: exportDateStr >= '2027-04-01',
        bambooEcig24CancelEffective: exportDateStr >= '2027-04-01',
        pvGeneralExciseStarted: exportDateStr >= '2027-04-01',
        pvGeneral2PctEffective: exportDateStr >= '2027-04-01' && exportDateStr < '2028-04-01',
        pvGeneral4PctEffective: exportDateStr >= '2028-04-01',
        batteryExcise2PctEffective: exportDateStr >= '2026-09-01' && exportDateStr < '2027-09-01',
        batteryExcise4PctEffective: exportDateStr >= '2027-09-01',
        summary: [
          exportDateStr >= '2027-01-01' ? '22项电池退税6%→0%已生效' : exportDateStr >= '2026-04-01' ? '22项电池退税6%窗口期内' : '22项电池尚未到2026-04-01下调节点',
          exportDateStr >= '2027-04-01' ? '67项新能源车13%→9%、24项竹木/电子烟具8543400010取消及常规光伏2%消费税已生效' : '67项新能源车/24项竹木电子烟具/常规光伏尚未到2027-04-01节点',
          exportDateStr >= '2027-09-01' ? '锂电等应税电池过渡2%已终止（法定4%）' : (exportDateStr >= '2026-09-01' ? '锂电等应税电池过渡2%窗口期内' : '应税电池尚未到2026-09-01开征日'),
        ].join('；'),
      }
    : null

  const warnings = [
    '【按完整税号与出口日期核对】2026 年第 2 号（249 项光伏等取消 + 22 项电池 2026-12-31 报关单出口日锁 6%、2027-01-01 归零）与第 29 号（67 项新能源车 13%→9% + 竹木及电子烟具 8543400010 自 2027-04-01 取消，而 8543400090 已取消）须按完整 8/10 位商品代码与官方附件逐码核验，切勿只看前 4 位。',
  ]
  if (beforeRebateChange) {
    warnings.push(
      `【退税调整尚未生效】出口日 ${exportDateStr} 早于该品类生效日 ${rebateEffectiveDate}，本批仍适用原退税率${customStage ? '；下述结果是按您显式指定税率的模拟' : '，本次未计取消/下调影响（模拟生效后情形请改出口日期）'}。`,
    )
  }
  if (isSimulation) {
    const assumptions = [
      exportDateStr ? `出口日期 ${exportDateStr}`
        : assumedEffectiveFrom ? `未填出口日期，假设该品类 ${assumedEffectiveFrom} 起的退税调整已经生效，在此之前出口的批次不适用`
          : '未填出口日期，未按日期核对分期',
      `退税率 ${round2(effOldRate * 100)}% → ${round2(effNewRate * 100)}%${oldRebateRateAssumed ? '（原退税率为默认假设值）' : ''}`,
    ]
    warnings.unshift(`【政策模拟，非实际业务结果】${assumptions.join('；')}。不能用于报价定稿、申报或入账。`)
  }
  if (newMode === 'deemed_domestic_vat' && effOldRate === 0 && effNewRate === 0 && cancelAppliesDeemedDomesticVat) {
    warnings.push('【原退税率为 0% 提示】原退税率填写为 0%，当前系按由免税转为视同内销征税口径对比（若实际原适用正退税率请补填）。')
  }
  if (productCategory === 'bamboo_ecig_24' && oldRebateRateMissing) {
    warnings.push('【原退税率待填】24 项竹木及电子烟具 8543400010 的原退税率未内置，当前按 6% 占位测算；请按完整税号填写实际原退税率（oldRebateRate）后再引用金额。')
  }
  if (customStage) warnings.push(`自定义模拟与日期分期不一致，该品类本期退税率参考 ${round2(scheduledNewRate * 100)}%，请按商品代码及出口日核对。`)
  if (productCategory === 'pv_general' && exportDateStr && exportDateStr < '2027-04-01') {
    warnings.push(
      `【常规光伏电池尚未开征消费税（2027-04-01 起开征）】出口日 ${exportDateStr} 早于 2027-04-01，依 2026 年第 20 号公告，常规光伏电池自 2027-04-01 起方开征 2% 过渡期消费税（2028-04-01 起 4%）；如在 2027-04-01 前出口，请确认无须计征消费税。`,
    )
  }
  if (isConsumptionTaxItem && !isFinishedPowerBank && beforeStart && !ordinaryPv) {
    warnings.push(
      `【应税电池消费税尚未开征（2026-09-01 起）】出口日 ${exportDateStr} 早于开征日，本次未计消费税；常规光伏电池请选 productCategory=pv_general（2027-04-01 起征）。`,
    )
  }
  if (transition2PctExpired) {
    warnings.push(
      `【P0 · 2% 过渡期已终止（强制 4% 消费税）】出口日 ${exportDateStr} 已进入 2026 年第 20 号公告法定 4% 征收期（${productCategory === 'pv_general' ? '常规光伏电池自 2028-04-01 起' : '锂电等应税电池自 2027-09-01 起'} 2% 过渡减征已到期终止），即使已备齐国标与有效 CMA 报告，消费税仍强制按 4%（${round2(domesticProductionConsumptionTax)} 元）核算！`,
    )
  }
  if (newMode === 'deemed_domestic_vat') {
    if (round2(newVatPayable) > 0) {
      warnings.push(
        `【增值税与附加税提示】取消出口退税适用 2026 年第 11 号公告第七条征税时，除少退原退税额外还须按销项减进项计缴增值税 ${round2(newVatPayable)} 元，并据实计提城建税及教育费附加（约增税 ${taxProduct(round2(newVatPayable), 0.12)} 元，未计入上述毛利）。`,
      )
    }
    warnings.push(
      '【新版增值税申报表与出口征税用途确认（国家税务总局公告2026年第24号，2027-01-01 施行）】税款所属期 2027-01-01 起，全国除自然人外统一启用新版《增值税及附加税费申报表》（合并一般/小规模表）；仅针对出口适用征税政策的货物，在税款所属期 2027-01-01 以后办理增值税申报时须在电子税务局做出口货物信息用途确认（1 月申报 2026 年的税不适用）。',
    )
  }
  if (productCategory === 'battery_22' || productCategory === 'pv_general' || productCategory === '') {
    warnings.push(
      '【2027 税则新税号退税率待核提示（税委会公告2026年第7号 / 第8号，2027-01-01 施行）】2027-01-01 起启用新税号如钠离子蓄电池 8507.8010（自 8507.8090 拆出）、瓷制坐便器及卫浴 6910.1011 / 6910.1019 / 6910.1090（自 6910.1000 拆出），按原编码口径可能取消出口退税，待核税务总局 2027 年出口退税率文库（本工具不直接写死 0，请核实文库后再确定适用退税率）。',
    )
  }
  if (productCategory === 'bamboo_ecig_24') {
    warnings.push(
      '【消费税税目调整衔接（财政部 海关总署 税务总局公告2026年第31号 / 国家税务总局公告2026年第25号，2027-01-01 施行）】小汽车/摩托/游艇/贵重首饰及珠宝玉石消费税后移零售环节（已税其他贵重首饰及珠宝玉石过渡期至 2027-02-28，2027-03-01 起全面按新规缴纳），烟花爆竹及相应出口免/退消费税按新口径衔接；取消木制一次性筷子消费税税目（仅涉消费税，切勿与 2026 年第 29 号公告竹木制品取消增值税出口退税混淆，亦勿与财政部 税务总局公告2026年第25号非应税交易进项抵扣混淆）。',
    )
  }
  if (isFinishedPowerBank) {
    warnings.push('【成品充电宝/成套储能边界】按 2026 年第 20 号公告口径，成品充电宝与成套储能系统属用电充电/成套设备，不在电池消费税征税范围；但电芯、电池组、电池簇等列明电池品类属于应税范围。')
  } else if (consumptionTaxApplies) {
    if (nonStatutoryRateProvided) {
      warnings.push(
        `【非法定消费税率假设告警】2026 年第 20 号公告应税电池消费税法定档位为 4%（过渡期满足国标+CMA 减按 2%，特定列明技术免征），传入的 ${(requestedConsumptionTaxRate * 100).toFixed(2)}% 非电池法定税率档位；主口径已按法定 4.00% 兜底核算（${round2(domesticProductionConsumptionTax)} 元），您传入的自定义假设参考值 ${round2(customConsumptionTaxAssumptionRefCny)} 元已单列于 customConsumptionTaxAssumptionRefCny。`,
      )
    }
    if (cmaGateBlocked) {
      const blockDetail = datedRelief && (meetsNationalStandard === null || cmaScopeCovered === null)
        ? '国家标准或检测项目覆盖范围待确认'
        : meetsNationalStandard === false
        ? 'meetsNationalStandard=false（未符合国家标准）'
        : cmaScopeCovered === false
          ? 'cmaScopeCovered=false（CMA 资质附表未覆盖对应检测项目）'
          : `hasValidCmaReport=${hasValidCmaReport === false ? 'false' : '待核'}`
      warnings.push(
        `【国标与 CMA 检测报告硬门禁】检测到 ${blockDetail}，未同时确认符合国家标准且首次申报减免前取得有效 CMA 机构出具、资质附表覆盖对应项目的检测报告，主口径已按法定 4% 测算消费税 ${round2(domesticProductionConsumptionTax)} 元${conditionalCmaConsumptionTaxRef !== null ? `（备齐国标+CMA 后的 ${(requestedConsumptionTaxRate * 100).toFixed(2)}% 条件参考值为 ${round2(conditionalCmaConsumptionTaxRef)} 元，未备齐多缴风险差额 ${round2(cmaRiskExtraTax)} 元）` : ''}。生产或委托加工享受 2% 过渡期减征（锂电/镍氢/全钒等 2026-09-01 起、一般光伏电池 2027-04-01 起）或列明新技术免征，均须先备齐国标+CMA 报告！`,
      )
    }
    if (exportConsumptionTaxExempt) {
      warnings.push('【消费税出口退免照旧】2026 年第 2 号与第 29 号公告第三条均保留出口消费税退（免）税政策，与增值税出口退税取消分轨核算；外贸企业须凭合规消费税专用缴款书/增值税专票及单证备案办理。')
    } else {
      warnings.push(
        `【未适用出口消费税退（免）税】当前 exportConsumptionTaxExempt=false，本批新增未退免消费税成本 ${round2(unrefundedConsumptionTaxCost)} 元已直接扣减新口径毛利并纳入保毛利 FOB 核算；如实际符合 2026 年第 2 号/第 29 号公告第三条并备齐完税/备案凭证，方可切换开启退免。`,
      )
    }
  }

  let consumptionSummarySuffix = ''
  if (isFinishedPowerBank) {
    consumptionSummarySuffix = '；成品充电宝不征电池消费税'
  } else if (consumptionTaxApplies) {
    const cmaNote = cmaGateBlocked
      ? `（未确认国标+CMA，主口径按法定 4%${conditionalCmaConsumptionTaxRef !== null ? `；备齐后 ${(requestedConsumptionTaxRate * 100).toFixed(2)}% 条件参考 ${round2(conditionalCmaConsumptionTaxRef)} 元` : ''}）`
      : `（${(applicableConsumptionTaxRate * 100).toFixed(2)}%）`
    consumptionSummarySuffix = exportConsumptionTaxExempt
      ? `；消费税主口径 ${round2(domesticProductionConsumptionTax)} 元${cmaNote}，出口退免 ${round2(exportConsumptionTaxRefundable)} 元${unrefundedConsumptionTaxCost > 0 ? `，无 CMA 风险差额 ${round2(unrefundedConsumptionTaxCost)} 元计入新毛利` : ''}`
      : `；未退免消费税成本 ${round2(unrefundedConsumptionTaxCost)} 元${cmaNote}已扣减新毛利`
  }

  if (isSimulation) steps.unshift('【政策模拟，非实际业务结果】以下各步按模拟假设计算，不代表本批货物的实际退税和毛利。')
  return {
    scenario: `出口退税取消/下调与电池消费税双税毛利冲击测算${isSimulation ? '（政策模拟，非实际业务结果）' : ''}`,
    status: 'calculated',
    resultType: isSimulation ? 'policy_simulation' : 'actual_business',
    resultLabel: isSimulation ? '政策模拟，非实际业务结果' : `按你填写的出口日期 ${exportDateStr} 测算，以报关单为准`,
    pendingFields: [],
    newMode,
    purchaseGrossCny: round2(purchaseGrossCny),
    purchaseExclTaxCny: round2(purchaseExclTax),
    inputVatCny: round2(inputVat),
    exportFobCny: round2(exportFobCny),
    oldRebateRate: effOldRate,
    newRebateRate: effNewRate,
    oldRebateRateAssumed,
    assumedEffectiveFrom,
    beforeRebateChange,
    rebateEffectiveDate,
    oldVatRefund: round2(oldVatRefund),
    oldGrossProfit: round2(oldGrossProfit),
    oldGrossProfitBeforeConsumptionTax: round2(oldGrossProfitBeforeCt),
    newVatRefund: round2(newVatRefund),
    newVatPayable: round2(newVatPayable),
    newGrossProfit: round2(newGrossProfit),
    newGrossProfitBeforeConsumptionTax: round2(newGrossProfitBeforeCt),
    profitDelta: round2(profitDelta),
    requiredFobToKeepProfit: round2(requiredFobToKeepProfit),
    requiredFobToKeepPreConsumptionTaxProfit: round2(requiredFobToKeepPreCtProfit),
    fobRaiseNeeded: round2(fobRaiseNeeded),
    fobRaisePct: round2(fobRaisePct),
    fobRaiseToKeepPreConsumptionTaxProfit: round2(fobRaiseToKeepPreCtProfit),
    consumptionTaxApplies,
    exportConsumptionTaxExempt,
    oldConsumptionTaxExempt,
    purchasePriceIncludesConsumptionTax,
    purchaseIncludesConsumptionTax: purchasePriceIncludesConsumptionTax,
    hasValidCmaReport,
    meetsNationalStandard,
    cmaScopeCovered,
    cmaGateBlocked,
    nonStatutoryRateProvided,
    requestedConsumptionTaxRate: consumptionTaxApplies ? requestedConsumptionTaxRate : 0,
    applicableConsumptionTaxRate,
    customConsumptionTaxAssumptionRefCny: customConsumptionTaxAssumptionRefCny === null ? null : round2(customConsumptionTaxAssumptionRefCny),
    domesticConsumptionTaxRef: round2(domesticConsumptionTaxRef),
    domesticProductionConsumptionTaxCny: round2(domesticProductionConsumptionTax),
    purchaseEmbeddedConsumptionTaxCny: round2(purchaseEmbeddedConsumptionTax),
    exportConsumptionTaxRefundableCny: round2(exportConsumptionTaxRefundable),
    unrefundedConsumptionTaxCostCny: round2(unrefundedConsumptionTaxCost),
    conditionalCmaConsumptionTaxRef: conditionalCmaConsumptionTaxRef === null ? null : round2(conditionalCmaConsumptionTaxRef),
    cmaRiskExtraTax: round2(cmaRiskExtraTax),
    exportDate: exportDateStr || null,
    productCategory: productCategory || null,
    stageStatus,
    consumptionTaxBreakdown: {
      applies: consumptionTaxApplies,
      isFinishedPowerBank,
      exportConsumptionTaxExempt,
      oldConsumptionTaxExempt,
      purchasePriceIncludesConsumptionTax,
      hasValidCmaReport,
      meetsNationalStandard,
      cmaScopeCovered,
      cmaGateBlocked,
      transition2PctExpired,
      nonStatutoryRateProvided,
      requestedRate: consumptionTaxApplies ? requestedConsumptionTaxRate : 0,
      applicableRate: applicableConsumptionTaxRate,
      customConsumptionTaxAssumptionRefCny: customConsumptionTaxAssumptionRefCny === null ? null : round2(customConsumptionTaxAssumptionRefCny),
      domesticProductionTaxCny: round2(domesticProductionConsumptionTax),
      purchaseEmbeddedTaxCny: round2(purchaseEmbeddedConsumptionTax),
      exportRefundableOrExemptCny: round2(exportConsumptionTaxRefundable),
      unrefundedCostCny: round2(unrefundedConsumptionTaxCost),
      oldCostInProfitCny: round2(oldCtCostInProfit),
      newCostInProfitCny: round2(newCtCostInProfit),
      conditionalCmaReducedTaxRefCny: conditionalCmaConsumptionTaxRef === null ? null : round2(conditionalCmaConsumptionTaxRef),
      cmaRiskExtraTaxCny: round2(cmaRiskExtraTax),
    },
    taxPayable: round2(totalTaxPayable),
    summaryLine: `${isSimulation ? '【政策模拟，非实际业务结果】' : ''}${customStage ? "自定义模拟（与日期分期不一致）｜" : beforeRebateChange ? `退税调整尚未生效（${rebateEffectiveDate} 起）｜` : assumedEffectiveFrom ? `未填出口日期，假设 ${assumedEffectiveFrom} 起的调整已生效${oldRebateRateAssumed ? `（按默认假设退税率 ${round2(effOldRate * 100)}%→${round2(effNewRate * 100)}%）` : ''}｜` : oldRebateRateAssumed ? `按默认假设退税率 ${round2(effOldRate * 100)}%→${round2(effNewRate * 100)}%｜` : ""}毛利 ${round2(oldGrossProfit)} 元 → ${round2(newGrossProfit)} 元（变动 ${round2(profitDelta)} 元）；保原毛利须调价至 FOB ${round2(requiredFobToKeepProfit)} 元（+${round2(fobRaisePct)}%）${consumptionSummarySuffix}`,
    steps,
    warnings,
    policyRefs: [
      { ref: '财政部 税务总局公告2026年第2号', note: '取消光伏等 249 项出口退税，22 项电池 2026-04-01 起降至 6%、2027-01-01 取消；第三条保留消费税出口退（免）税' },
      { ref: '财政部 税务总局公告2026年第29号', note: '2027-04-01 起 67 项新能源汽车退税率 13%→9%，竹木与电子烟具 8543400010 取消退税；第三条保留消费税退（免）税' },
      { ref: '财政部 税务总局公告2026年第11号', note: '第七条：取消出口退（免）税的货物除列明例外原则上适用增值税征税政策' },
      { ref: '财政部 海关总署 税务总局公告2026年第20号', note: '应税电池消费税：无汞原电池、锂原电池、镍氢、锂离子蓄电池、全钒液流电池 2026-09-01 起过渡 2%、2027-09-01 起法定 4%；一般光伏电池 2027-04-01 起过渡 2%、2028-04-01 起法定 4%；减免均须国标+首次申报前有效 CMA 报告；成品充电宝及成套储能系统不在征税范围' },
      { ref: '国家税务总局公告2026年第24号', note: '2026-12-01 发、2027-01-01 施行：税款所属期 2027-01-01 起全国除自然人外统一启用新版《增值税及附加税费申报表》（合并一般/小规模表）；仅针对出口适用征税政策的货物，税款所属期 2027-01-01 以后办理增值税申报时须在电子税务局做用途确认（1 月申报 2026 年的税不适用）' },
      { ref: '国务院关税税则委员会公告2026年第7号 / 第8号', note: '2026-12-28 公布、2027-01-01 施行：新税号 8507.8010（自 8507.8090 拆出）、6910.1011/.1019/.1090（自 6910.1000 拆出）按原编码口径可能取消出口退税，待核 2027 年出口退税率文库，不直接写死 0' },
      { ref: '财政部 海关总署 税务总局公告2026年第31号 / 国家税务总局公告2026年第25号', note: '2027-01-01 施行（已税其他贵重首饰及珠宝玉石过渡期至 2027-02-28，2027-03-01 全面执行）：小汽车/摩托/游艇/贵重首饰及珠宝玉石消费税后移零售环节；取消木制一次性筷子消费税税目（勿与 2026#29 竹木制品取消增值税出口退税混淆）；烟花爆竹调整及相应出口免/退消费税衔接（注意勿与财政部 税务总局公告2026年第25号非应税交易进项抵扣混淆）' },
    ],
  }
}
