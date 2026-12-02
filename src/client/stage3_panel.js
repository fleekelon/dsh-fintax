// Three-stage fund chain reconciliation (Platform Payout -> Settlement Channel -> Domestic Corporate Bank Receipt 5-key match).

import { money } from './api.js'

const BANK_MATCH_STATUS = {
  matched: { label: '5 键已全部核销', cls: 'ok' },
  partial: { label: '部分核销，存在在途待核', cls: 'p1' },
  candidate_only: { label: '仅有参考候选，待人工确认', cls: 'p1' },
  pending_bank_receipt: { label: '待导国内对公银行回单', cls: 'p0' },
}

function fmtMoneyDash(val) {
  if (val === null || val === undefined || Number.isNaN(Number(val))) return '—'
  return money(val)
}

export function renderStage3FundChainPanel({ fc }) {
  if (!fc) return null
  const s3 = fc.stage3 || null
  const hasStage3Evidence = Boolean(
    s3 && (
      (fc.bankReceiptCount || 0) > 0 ||
      (s3.stats?.matchedCount || 0) > 0 ||
      (s3.stats?.candidateCount || 0) > 0 ||
      (s3.stats?.totalReceipts || 0) > 0
    ),
  )
  const hasGapWarn = fc.hasSalesStatements && fc.stage1to2Status !== 'matched'
  const verifiedBankCny = hasStage3Evidence && ((s3.stats?.matchedCount || 0) > 0 || fc.bankReceivedCny != null)
    ? (s3.stage3MatchedCny != null ? s3.stage3MatchedCny : fc.bankReceivedCny)
    : (!hasStage3Evidence ? fc.bankReceivedCny : null)
  const bankPending = hasStage3Evidence
    ? (s3.stage3Status === 'pending_bank_receipt' || s3.stage3Status === 'candidate_only')
    : (fc.stage3VerificationStatus === 'pending_bank_receipt' || fc.bankReceivedCny == null)
  const s3Badge = hasStage3Evidence ? (BANK_MATCH_STATUS[s3.stage3Status] || BANK_MATCH_STATUS.pending_bank_receipt) : null

  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
    h(
      'div',
      { className: 'ftx-chain-grid' },
      h(
        'div',
        { className: 'ftx-chain-cell' },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '第一段：销售平台实际放款'),
        h('b', { className: 'ftx-num', style: { fontSize: 18 } }, fc.hasSalesStatements ? fmtMoneyDash(fc.stage1PlatformPayoutCny) : '—'),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, fc.hasSalesStatements ? `${fc.salesSheetCount} 份销售账单，${fc.stage1PayoutEvidenceCount ?? 0} 条放款凭证` : '合并导入销售账单后自动比对'),
      ),
      h(
        'div',
        { className: `ftx-chain-cell${hasGapWarn ? ' warn' : ''}` },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '第二段：结汇通道平台入账'),
        h('b', { className: 'ftx-num', style: { fontSize: 18 } }, fmtMoneyDash(fc.stage2WalletInboundCny)),
        h(
          'span',
          { className: 'ftx-num', style: { fontSize: 12, color: hasGapWarn ? 'var(--ftx-p1-fg)' : 'var(--ftx-mut)' } },
          fc.hasSalesStatements
            ? (fc.stage1to2GapCny == null
              ? `未匹配放款 ${fmtMoneyDash(fc.stage1UnmatchedPayoutCny)}，未匹配入账 ${fmtMoneyDash(fc.stage2UnmatchedInboundCny)}`
              : `一/二段差额 ${fmtMoneyDash(fc.stage1to2GapCny)}`)
            : `${fc.walletCount} 份结汇流水`,
        ),
        fc.stage2OtherInboundCny > 0 && h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `其他入账 ${fmtMoneyDash(fc.stage2OtherInboundCny)}`),
      ),
      h(
        'div',
        { className: `ftx-chain-cell${bankPending ? ' warn' : ' ok'}`, title: fc.stage3StatusNote || '' },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '第三段：转出企业户与银行实收'),
        h('b', { className: 'ftx-num', style: { fontSize: 18, color: bankPending ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)' } }, fmtMoneyDash(fc.stage3CorporateRepatriatedCny)),
        h('span', { className: 'ftx-num', style: { fontSize: 12, color: bankPending ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)', fontWeight: 600 } }, verifiedBankCny != null ? `法定 5 键银行实收 ${fmtMoneyDash(verifiedBankCny)}` : '银行实收 待补回单'),
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `转出企业户占比 ${fc.corporateRepatriationRatePct == null ? '—' : `${Number(fc.corporateRepatriationRatePct).toFixed(1)}%`}`),
      ),
      h(
        'div',
        { className: `ftx-chain-cell${fc.stage3PersonalWithdrawCny > 0 ? ' danger' : (fc.stage3UnverifiedWithdrawCny || 0) > 0 || (fc.directSpendCny || 0) > 0 ? ' warn' : ''}` },
        h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '个人账户 / 待核 / 余额直付'),
        h('b', { className: 'ftx-num', style: { fontSize: 16, color: fc.stage3PersonalWithdrawCny > 0 ? 'var(--ftx-p0-fg)' : 'var(--ftx-ink)' } }, `${fmtMoneyDash(fc.stage3PersonalWithdrawCny)} / ${fmtMoneyDash(fc.stage3UnverifiedWithdrawCny)} / ${fmtMoneyDash(fc.directSpendCny)}`),
        h('span', { className: 'ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `结汇通道手续费 ${fmtMoneyDash(fc.walletFeesCny)}`),
      ),
    ),
    hasStage3Evidence &&
      h(
        'div',
        { className: 'ftx-stage3-panel' },
        h(
          'div',
          { className: 'ftx-card-hd' },
          h('h3', null, '国内对公银行回单核销明细（法定 5 键核对口径）'),
          s3Badge && h('span', { className: `ftx-sev ${s3Badge.cls}` }, s3Badge.label),
        ),
        h(
          'div',
          { className: 'ftx-chain-grid' },
          h(
            'div',
            { className: 'ftx-chain-cell ok' },
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '法定 5 键已核销实收 CNY'),
            h('b', { className: 'ftx-num', style: { fontSize: 17, color: 'var(--ftx-ok)' } }, fmtMoneyDash(s3.stage3MatchedCny)),
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `已核销 ${s3.matchedMatches?.length ?? s3.stats?.matchedCount ?? 0} 笔，应回流 ${fmtMoneyDash(s3.stage2CorporateExpectedCny)}`),
          ),
          h(
            'div',
            { className: 'ftx-chain-cell' },
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '银行扣费 CNY'),
            h('b', { className: 'ftx-num', style: { fontSize: 17 } }, fmtMoneyDash(s3.bankFeeCny)),
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '入账回单手续费及实收短差'),
          ),
          h(
            'div',
            { className: `ftx-chain-cell${Number(s3.fxGapOrInTransitCny || 0) !== 0 ? ' warn' : ''}` },
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, '汇差与在途金额 CNY'),
            h('b', { className: 'ftx-num', style: { fontSize: 17, color: Number(s3.fxGapOrInTransitCny || 0) !== 0 ? 'var(--ftx-p1-fg)' : 'var(--ftx-ink)' } }, fmtMoneyDash(s3.fxGapOrInTransitCny)),
            h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `在途未核销 ${fmtMoneyDash(s3.inTransitUnmatchedCny)}，结汇汇差 ${fmtMoneyDash(s3.fxSpreadCny)}`),
          ),
        ),
        Array.isArray(s3.matchedMatches) && s3.matchedMatches.length > 0 &&
          h(
            'div',
            { style: { overflowX: 'auto' } },
            h(
              'table',
              { className: 'ftx-tbl' },
              h('thead', null, h('tr', null, h('th', null, '结汇通道与对公银行'), h('th', null, '账期与尾号'), h('th', null, '预期实收'), h('th', null, '银行实收'), h('th', null, '银行扣费与汇差'))),
              h(
                'tbody',
                null,
                ...s3.matchedMatches.map((m, idx) =>
                  h(
                    'tr',
                    { key: `s3m-${idx}` },
                    h('td', null, h('strong', null, `${m.walletPlatform} → ${m.bankLabel || m.bank}`)),
                    h('td', null, `${m.period}${m.accountSuffix ? ` · 尾号 ${m.accountSuffix}` : ''}`),
                    h('td', null, `${m.currency} ${Number(m.expectedAmount || 0).toLocaleString()}`),
                    h('td', { style: { color: 'var(--ftx-ok)', fontWeight: 600 } }, `${m.currency} ${Number(m.receivedAmount || 0).toLocaleString()}`),
                    h('td', null, `扣费 ${Number(m.bankFee || 0).toLocaleString()} / 汇差 ${Number(m.fxDiff || 0).toLocaleString()}`),
                  ),
                ),
              ),
            ),
          ),
        Array.isArray(s3.stage3CandidateMatches) && s3.stage3CandidateMatches.length > 0 &&
          h(
            'div',
            { className: 'ftx-stage3-cand', 'data-testid': 'stage3-candidates' },
            h('div', { style: { fontSize: 13, fontWeight: 600, color: 'var(--ftx-p1-fg)' } }, `参考级待确认回单（不计入法定 5 键已核销，共 ${s3.stage3CandidateMatches.length} 组）`),
            ...s3.stage3CandidateMatches.map((cm, idx) =>
              h(
                'div',
                { key: `s3c-${idx}`, className: 'ftx-num ftx-hist-text', title: cm.matchBasis || '', style: { fontSize: 12, color: 'var(--ftx-ink)', padding: '6px 10px', border: '1px solid var(--ftx-line)', borderRadius: 8, background: 'var(--ftx-card)' } },
                `${cm.walletPlatform} → ${cm.bankLabel || cm.bank}（${cm.period}）${cm.currency} 预期 ${Number(cm.expectedAmount || 0).toLocaleString()} / 实收 ${Number(cm.receivedAmount || 0).toLocaleString()}，差额 ${Number(cm.diffAmount || 0).toLocaleString()}（${cm.matchBasis || '缺精确参考号'}）`,
              ),
            ),
          ),
      ),
    h('div', { className: 'ftx-hist-text ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `结汇通道期间净流 ${fmtMoneyDash(fc.signedNetFlowCny)}，期初余额 ${fmtMoneyDash(fc.openingBalanceCny)}，期末余额 ${fmtMoneyDash(fc.closingBalanceCny)}，境外留存 ${fmtMoneyDash(fc.retainedOffshoreCny)}`),
    (fc.matchedCorporateReturnCny > 0 || fc.unmatchedReturnCny > 0) &&
      h('div', { className: 'ftx-hist-text ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `企业户毛转出 ${fmtMoneyDash(fc.grossCorporateWithdrawCny)}，已匹配退汇 ${fmtMoneyDash(fc.matchedCorporateReturnCny)}，待核退汇 ${fmtMoneyDash(fc.unmatchedReturnCny)}`),
    fc.candidateMatches && fc.candidateMatches.length > 0 &&
      h(
        'div',
        { className: 'ftx-tip', style: { flexDirection: 'column', alignItems: 'flex-start', gap: 6 } },
        h('div', { style: { fontSize: 13, fontWeight: 600, color: 'var(--ftx-ink)' } }, `一/二段参考级候选配对（共 ${fc.candidateMatches.length} 组，供人工核对参考）`),
        h(
          'div',
          { style: { display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 12, color: 'var(--ftx-mut)' } },
          ...fc.candidateMatches.map((m, i) =>
            h(
              'span',
              { key: `${m.platform}-${m.currency}-${i}`, className: 'ftx-num', title: m.matchBasis || '', style: { padding: '2px 8px', border: '1px solid var(--ftx-line)', borderRadius: 8, background: 'var(--ftx-card)' } },
              `${m.platform}（${m.period}）${m.currency} ${Number(m.payoutAmount).toLocaleString()} → ${Number(m.inboundAmount).toLocaleString()}，差额 ${Number(m.diffAmount).toLocaleString()}`,
            ),
          ),
        ),
      ),
    fc.byCurrency && fc.byCurrency.length > 0 &&
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: 8, fontSize: 12, color: 'var(--ftx-mut)' } },
        ...fc.byCurrency.map((c) =>
          h(
            'span',
            { key: c.currency, className: 'ftx-num', style: { padding: '3px 9px', border: '1px solid var(--ftx-line)', borderRadius: 8, background: 'var(--ftx-card-sub)' } },
            fc.hasSalesStatements
              ? `${c.currency} 放款 ${c.platformPayout?.toLocaleString() ?? '—'} → 入账 ${c.walletInbound?.toLocaleString() ?? '—'} → 转出企业户 ${c.corporateWithdraw?.toLocaleString() ?? '—'}`
              : `${c.currency} 入账 ${c.walletInbound?.toLocaleString() ?? '—'} → 转出企业户 ${c.corporateWithdraw?.toLocaleString() ?? '—'}`,
          ),
        ),
      ),
  )
}
