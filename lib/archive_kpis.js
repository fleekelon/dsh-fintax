// Single-source-of-truth archive KPI extractor, strict archive month check, and supported channel/demo registries.
// Pure ESM, zero Node.js dependencies — shared identically by dsh-fintax/index.js (Desktop) and fintax-portal (Browser).

import { toNumber2 } from './statement_shared.js'

export const DEMOS = new Set([
  'all', 'v7', 'v8', 'v9', 'chain', 'full', 'wallets',
  'amazon', 'tiktok', 'temu', 'aliexpress', 'shopee', 'shopify', 'paypal', 'stripe',
  'worldfirst', 'payoneer', 'airwallex',
])

export const PLATFORMS = new Set([
  'amazon', 'tiktok', 'temu', 'aliexpress', 'shopee', 'shopify', 'paypal', 'stripe',
  'shein', 'walmart', 'lazada',
  'worldfirst', 'payoneer', 'airwallex', 'lianlian', 'pingpong', 'sunrate',
  'bank_receipt', 'bank', 'cmb', 'boc', 'icbc', 'ccb', 'abc', 'bocom',
])

export const EU_ARCHIVE_SITES = new Set([
  'EU', 'EUROPE', 'DE', 'FR', 'IT', 'ES', 'NL', 'BE', 'PL', 'SE', 'IE', 'AT', 'PT',
  'FI', 'DK', 'CZ', 'RO', 'HU', 'GR', 'SK', 'BG', 'HR', 'LT', 'SI', 'LV', 'EE', 'CY', 'LU', 'MT',
])

export const US_ARCHIVE_SITES = new Set(['US', 'USA', 'NA'])

// 归档与年报共用同一个站点优先级。无地域信息时沿用年报的 USD / Walmart 兜底。
export function usSalesScope(sites) {
  const geo = sites.filter(s => s && s !== 'GLOBAL' && s !== 'DTC')
  const explicitNonUsOnly = geo.length > 0 && !geo.some(s => US_ARCHIVE_SITES.has(s))
  const includesRow = ({ site, platform, currency }) => {
    if (site && site !== 'GLOBAL' && site !== 'DTC') return US_ARCHIVE_SITES.has(site)
    return !explicitNonUsOnly && (platform === 'Walmart' || currency === 'USD')
  }
  return { explicitNonUsOnly, includesRow }
}

const ARCHIVE_MONTH_RE = /^(?:201[5-9]|20[2-9][0-9])-(?:0[1-9]|1[0-2])$/

export function getArchiveMonth(summaries = []) {
  const months = new Set((summaries || []).map((item) => item?.period))
  const [month] = months
  return months.size === 1 && typeof month === 'string' && ARCHIVE_MONTH_RE.test(month) ? month : undefined
}

export function buildArchiveKpis(rawSummaries, consolidated, parseOptions = {}) {
  const opts = parseOptions && typeof parseOptions === 'object' ? parseOptions : { declaredVatSalesCny: parseOptions }
  const declaredVatSalesCny = opts.declaredVatSalesCny
  const fxRates = opts.fxRates && typeof opts.fxRates === 'object' ? opts.fxRates : {}
  const c = consolidated
  const summaries = rawSummaries || []
  const counts = { P0: 0, P1: 0, P2: 0 }
  for (const summary of summaries) {
    for (const anomaly of summary.anomalies || []) {
      const severity = String(anomaly.severity || '').slice(0, 2)
      if (Object.hasOwn(counts, severity)) counts[severity]++
    }
  }
  const salesSummaries = summaries.filter((s) => s.role !== 'settlement_wallet' && s.role !== 'bank_receipt')
  const sites = [...new Set(salesSummaries.map((s) => s.site).filter((x) => typeof x === 'string' && /^(?:[A-Z]{2,3}|EUROPE|DTC|GLOBAL)$/.test(x)))]
  const currencies = [...new Set(salesSummaries.map((s) => s.currency).filter((x) => typeof x === 'string' && /^[A-Z]{3}$/.test(x)))]
  const foreignCurrencies = currencies.filter((ccy) => ccy !== 'CNY')
  const singleFx = Number.isFinite(Number(opts.fxRateToCny)) && Number(opts.fxRateToCny) > 0 && foreignCurrencies.length === 1
    ? Number(opts.fxRateToCny)
    : null
  const fxEur = Number(fxRates.EUR) > 0 ? Number(fxRates.EUR) : (foreignCurrencies[0] === 'EUR' && singleFx ? singleFx : 7.8)
  const fxUsd = Number(fxRates.USD) > 0 ? Number(fxRates.USD) : (foreignCurrencies[0] === 'USD' && singleFx ? singleFx : 7.2)

  const activeSalesRows = []
  ;(c.breakdown || []).forEach((b, idx) => {
    if (b.role !== 'sales_platform') return
    const rawS = summaries[idx]
    const rawOrderCnt = rawS
      ? (rawS.orderCount ?? rawS.positiveOrderCount ?? rawS.transactionCount)
      : (b.orderCount ?? b.transactionCount)
    const orderCount = Number.isSafeInteger(rawOrderCnt) && rawOrderCnt >= 0
      ? rawOrderCnt
      : (Number.isSafeInteger(b.orderCount) && b.orderCount >= 0 ? b.orderCount : null)
    const grossOrigNum = (typeof b.grossOrig === 'number' || (typeof b.grossOrig === 'string' && b.grossOrig.trim() !== '')) &&
      Number.isFinite(Number(b.grossOrig))
      ? Number(b.grossOrig)
      : (rawS && typeof rawS.taxReportingGrossRef === 'bigint' ? toNumber2(rawS.taxReportingGrossRef) : null)
    activeSalesRows.push({
      platform: b.platform,
      site: b.site || rawS?.site || null,
      currency: b.currency || rawS?.currency || null,
      grossCny: b.grossCny ?? 0,
      refundCny: b.refundCny ?? 0,
      netSalesCny: b.netSalesCny ?? 0,
      feesCny: b.feesCny ?? 0,
      payoutCny: b.payoutCny ?? 0,
      grossOrig: grossOrigNum,
      transactionCount: orderCount,
    })
  })

  const euRows = activeSalesRows.filter((r) => r.site && EU_ARCHIVE_SITES.has(r.site))
  const usScope = usSalesScope([...sites, ...activeSalesRows.map(r => r.site)])
  const usRows = activeSalesRows.filter(usScope.includesRow)

  let euOrigSum = 0; let euOrigCnt = 0; let euEstSum = 0; let euEstCnt = 0
  let euOrdSum = 0; let euOrdKnown = 0; let euOrdMissing = false
  for (const r of euRows) {
    if (r.currency === 'EUR' && r.grossOrig !== null) { euOrigSum += r.grossOrig; euOrigCnt++ }
    else if (r.grossCny > 0 && fxEur > 0) { euEstSum += r.grossCny / fxEur; euEstCnt++ }
    if (r.transactionCount !== null) { euOrdSum += r.transactionCount; euOrdKnown++ }
    else euOrdMissing = true
  }
  const euSalesEur = (euOrigCnt > 0 || euEstCnt > 0) ? Math.round((euOrigSum + euEstSum) * 100) / 100 : null
  const euOrderCount = euRows.length > 0 && euOrdKnown > 0 && !euOrdMissing ? euOrdSum : null

  let usOrigSum = 0; let usOrigCnt = 0; let usEstSum = 0; let usEstCnt = 0
  let usOrdSum = 0; let usOrdKnown = 0; let usOrdMissing = false
  for (const r of usRows) {
    if (r.currency === 'USD' && r.grossOrig !== null) { usOrigSum += r.grossOrig; usOrigCnt++ }
    else if (r.grossCny > 0 && fxUsd > 0) { usEstSum += r.grossCny / fxUsd; usEstCnt++ }
    if (r.transactionCount !== null) { usOrdSum += r.transactionCount; usOrdKnown++ }
    else usOrdMissing = true
  }
  const usSalesUsd = (usOrigCnt > 0 || usEstCnt > 0) ? Math.round((usOrigSum + usEstSum) * 100) / 100 : null
  const usTransactionCount = usRows.length > 0 && usOrdKnown > 0 && !usOrdMissing ? usOrdSum : null

  const totalOrigCnt = euOrigCnt + usOrigCnt
  const totalEstCnt = euEstCnt + usEstCnt
  const currencySource = (totalOrigCnt > 0 && totalEstCnt > 0)
    ? 'mixed_estimated'
    : (totalEstCnt > 0 ? 'estimated_from_cny' : (totalOrigCnt > 0 ? 'recorded_orig' : null))

  const fc = c.fundChain
  const s3 = fc?.stage3 || null
  const rawS3Status = s3?.stage3Status ?? fc?.stage3VerificationStatus ?? null
  const stage3Status = ['matched', 'partial', 'candidate_only', 'pending_bank_receipt'].includes(rawS3Status)
    ? rawS3Status
    : (rawS3Status ? 'pending_bank_receipt' : null)
  const stage3CorporateRepatriatedCny = fc && fc.walletCount > 0 ? fc.stage3CorporateRepatriatedCny : null
  const stage3ExpectedCny = s3?.stage2CorporateExpectedCny ?? stage3CorporateRepatriatedCny
  const stage3BankReceivedCny = fc?.bankReceivedCny ?? (s3 && s3.stats?.matchedCount > 0 ? s3.stage3MatchedCny : null)
  const stage3UnmatchedCny = s3
    ? (s3.inTransitUnmatchedCny ?? s3.fxGapOrInTransitCny ?? Math.max(0, Math.round(((stage3ExpectedCny ?? 0) - (stage3BankReceivedCny ?? 0)) * 100) / 100))
    : null
  const stage3CoverageComplete = Boolean(c.coverageComplete !== false)
  const stage3Verified = Boolean(
    stage3CoverageComplete &&
    stage3Status === 'matched' &&
    stage3BankReceivedCny !== null &&
    (stage3UnmatchedCny ?? 0) === 0,
  )

  return {
    platforms: [...new Set(summaries.filter((item) => item.role !== 'bank_receipt').map((item) => item.platform))],
    sheetCount: summaries.length,
    rowCount: summaries.reduce((total, item) => total + (item.rawRowCount || 0), 0),
    grossCny: c.totals.grossCny,
    refundCny: c.totals.refundCny,
    netSalesCny: c.totals.netSalesCny,
    feesCny: c.totals.feesCny,
    payoutCny: c.totals.payoutCny,
    stage2WalletInboundCny: fc && fc.walletCount > 0 ? fc.stage2WalletInboundCny : null,
    stage3CorporateRepatriatedCny,
    stage3ExpectedCny,
    stage3BankReceivedCny,
    stage3UnmatchedCny,
    stage3Status,
    stage3CoverageComplete,
    stage3Verified,
    currencySource,
    sites,
    currencies,
    euSalesEur,
    euOrderCount,
    usSalesUsd,
    usTransactionCount,
    platformBreakdown: activeSalesRows,
    p0Count: counts.P0,
    p1Count: counts.P1,
    p2Count: counts.P2,
    declaredVatSalesCny,
  }
}
