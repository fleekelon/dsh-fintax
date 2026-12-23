// Calm check-result list (deduplicated issues, verbatim engine detail, batch-confirmed FX only, reference guidance) & original-currency breakdown.

import { ADAPTERS, WALLET_ADAPTERS, BANK_ADAPTERS } from './constants.js'
import { Icon } from './components.js'

const LEVEL_META = {
  P0: { zh: '先处理 · P0', en: 'Action · P0', cls: 'p0', rank: 0 },
  P1: { zh: '尽快 · P1', en: 'Soon · P1', cls: 'p1', rank: 1 },
  P2: { zh: '留意 · P2', en: 'Note · P2', cls: '', rank: 2 },
}

// Match strictly on engine category (never guessing from prose detail). Unknown categories stay verbatim.
export function calmIssueCopy(category, channel, isZh = true) {
  const cat = String(category || '').trim()
  if (/提现至个人|个人私户/.test(cat)) {
    return {
      title: isZh ? '有结汇进了个人账户' : 'Withdrawal to personal account',
      guide: isZh
        ? '1. 核对个人卡收款流水并注明业务往来性质；2. 后续统一提现至企业对公账户；3. 如涉及利润分配或股东往来，提前与财务核对个税与协议。'
        : '1. Keep personal-account bank slips and business purpose records; 2. Route future payouts to a corporate bank account; 3. Verify IIT and agreements with your accountant if treated as dividend or loan.',
    }
  }
  if (/混有多个币种/.test(cat)) {
    return {
      title: cat,
      guide: isZh
        ? '1. 在原表按币种筛选，每个币种另存一份账单；2. 重新导入拆好的几份；3. 拆分前这份账单不出合计，也不参与人民币汇总。'
        : '1. Filter the source file by currency and save one file per currency; 2. Re-import the split files; 3. Until then this file shows no totals and is left out of the CNY summary.',
    }
  }
  if (/全托管|半托管|混表|混同/.test(cat)) {
    return {
      title: isZh ? '全托管与半托管混表' : 'Mixed managed & self-operated modes',
      guide: isZh
        ? '1. 从平台后台分别导出全托管供货单与半托管自营结算单；2. 按不同业务口径分开核算后再重新导入。'
        : '1. Export managed-supply and self-operated settlement files separately from the platform; 2. Reconcile each revenue model independently.',
    }
  }
  if (/坐支|非提现出账/.test(cat)) {
    return {
      title: isZh ? '用平台余额直接付了海外费用' : 'Direct ad/expense spend from balance',
      guide: isZh
        ? '1. 留存对应广告账单、服务发票及支付水单；2. 与财务核对收入与费用分别入账口径，避免直接净额冲减销售额。'
        : '1. Keep ad invoices, contracts, and payment receipts; 2. Confirm gross revenue vs expense booking with your accountant rather than netting.',
    }
  }
  if (/汇兑差额|汇差/.test(cat)) {
    return {
      title: isZh ? '结汇实收与牌价折算存在汇兑差额' : 'FX settlement rate difference',
      guide: isZh
        ? '对照结汇水单、牌价记录与银行扣费凭证，与财务核对汇兑差额及手续费的入账科目。'
        : 'Match settlement slips, quoted FX rates, and bank fee vouchers to confirm FX gain/loss and fee classification with your accountant.',
    }
  }
  if (/结汇在途|待补回单/.test(cat)) {
    return {
      title: isZh ? '有对公结汇还没匹配到银行回单' : 'Corporate payout awaiting bank receipt',
      guide: isZh
        ? '1. 查看次月初国内对公银行入账流水，确认是否跨月在途；2. 若有漏导的银行电子回单，导入补齐后即可自动核销。'
        : '1. Check early next-month corporate bank statements for in-transit settlement; 2. Import any missing bank receipts to reconcile automatically.',
    }
  }
  if (/参考级候选|银行回单人工确认/.test(cat)) {
    return {
      title: isZh ? '银行回单有笔记录待人工确认' : 'Candidate bank receipt needs review',
      guide: isZh
        ? '对照银行电子回单原文与结汇提现水单，人工核实是否属同一笔回款后再标为已处理。'
        : 'Compare the original bank receipt and wallet payout slip to confirm whether they match before marking done.',
    }
  }
  if (/VAT|Sales Tax|代收待缴/.test(cat)) {
    return {
      title: isZh ? '独立站代收境外税款待核对' : 'Collected foreign tax to reconcile',
      guide: isZh
        ? '核对境外税局申报表与缴款回单，与财务确认代收代缴税款的往来核算口径。'
        : 'Verify overseas tax filings and payment receipts to confirm collected tax accounting with your accountant.',
    }
  }
  if (/拒付|争议|Chargeback/.test(cat)) {
    return {
      title: isZh ? '通道发生争议扣款' : 'Dispute / chargeback deduction',
      guide: isZh
        ? '回到原账单定位对应订单号，补齐申诉或退货凭证后再标为已处理。'
        : 'Locate the order in the original statement and attach dispute or refund documentation before marking done.',
    }
  }
  if (/未结清|预授权|作废/.test(cat)) {
    return {
      title: isZh ? '已过滤未结清或作废订单' : 'Unsettled / void orders filtered',
      guide: isZh
        ? '常规过滤提醒，核实无需计入当期收入后即可标为已处理。'
        : 'Routine filter notice — confirm exclusion from current-period revenue and mark done.',
    }
  }
  return {
    title: cat || (isZh ? '账单事项待确认' : 'Item to review'),
    guide: isZh
      ? `回到 ${channel || '来源账单'} 原始明细核对对应单号与凭证，与财务确认后再标为已处理。`
      : `Verify the reference row and vouchers in ${channel || 'the source statement'} before marking done.`,
  }
}

export function buildUnifiedIssues(data, confirmedFxRates = null, isZh = true) {
  const list = []
  let hasPrivateItem = false
  const s3 = data?.consolidated?.fundChain?.stage3 || null
  const fc = data?.consolidated?.fundChain || null

  for (const [sIdx, s] of (data?.summaries || []).entries()) {
    const pName = s.platform || s.bankLabel || (isZh ? '跨境账单' : 'Statement')
    const ccy = s.currency || 'CNY'
    const scope = `${pName}（${s.site || 'CN'} · ${ccy}）`
    for (const [idx, a] of (s.anomalies || []).entries()) {
      const sev = ['P0', 'P1', 'P2'].includes(a.severity?.slice(0, 2)) ? a.severity.slice(0, 2) : 'P2'
      const cat = String(a.category || '')
      const isPriv = /提现至个人|个人私户/.test(cat)
      const isCnyDiff = /结汇实收与牌价折算存在汇兑差额/.test(cat)
      if (isPriv) hasPrivateItem = true
      const calm = calmIssueCopy(cat, pName, isZh)
      const numAmt = Number(String(a.amount || '').replace(/[^\d.-]/g, ''))
      let amtDisplay = a.amount && String(a.amount).trim() ? String(a.amount).trim() : '—'
      let origAmtNote = ''
      // Preserve engine detail verbatim so screen matches exported reports without weakening compliance severity.
      let desc = String(a.detail || '')
      let sortAmt = Number.isFinite(numAmt) ? Math.abs(numAmt) : 0

      if (isPriv && s3?.personalWithdrawCny > 0) {
        amtDisplay = `¥${Math.round(s3.personalWithdrawCny).toLocaleString()}`
        sortAmt = Number(s3.personalWithdrawCny) || sortAmt
        const fxNote = fc?.stage3PersonalWithdrawCny
          ? (isZh
            ? `（按实结牌价 ¥${Math.round(s3.personalWithdrawCny).toLocaleString()}，按本批汇率折合 ¥${Math.round(fc.stage3PersonalWithdrawCny).toLocaleString()}）`
            : ` (settled ¥${Math.round(s3.personalWithdrawCny).toLocaleString()}; batch FX ¥${Math.round(fc.stage3PersonalWithdrawCny).toLocaleString()})`)
          : ''
        desc = isZh
          ? `结汇通道存在提现至个人私户的流水${fxNote}，严禁计入对公回单核销。${desc}`
          : `Personal-account withdrawal detected${fxNote} — strictly excluded from corporate bank verification. ${desc}`
      } else if (isCnyDiff && Number.isFinite(numAmt)) {
        // lib/platforms_v9.js emits fxDiffCny directly in CNY.
        amtDisplay = `${numAmt < 0 ? '-' : ''}¥${Math.abs(numAmt).toLocaleString()}`
      } else if (Number.isFinite(numAmt) && amtDisplay !== '—' && !/^[-+]?[¥$€£]/.test(amtDisplay)) {
        if (ccy === 'CNY' || ccy === 'RMB') {
          amtDisplay = `${numAmt < 0 ? '-' : ''}¥${Math.abs(numAmt).toLocaleString()}`
        } else {
          const confirmedRate = confirmedFxRates && Number(confirmedFxRates[ccy]) > 0 ? Number(confirmedFxRates[ccy]) : null
          if (confirmedRate) {
            const cnyVal = Math.round(Math.abs(numAmt) * confirmedRate)
            amtDisplay = `${numAmt < 0 ? '-' : ''}¥${cnyVal.toLocaleString()}`
            sortAmt = cnyVal
            origAmtNote = `${ccy} ${numAmt.toLocaleString()}`
          } else {
            amtDisplay = `${ccy} ${numAmt.toLocaleString()}`
          }
        }
      }

      list.push({
        id: `sum-${sIdx}-${pName}-${idx}-${cat || idx}`,
        sev,
        title: calm.title,
        rawCategory: cat || calm.title,
        channel: pName,
        scope,
        desc,
        origAmtNote,
        guide: calm.guide,
        amountText: amtDisplay,
        sortAmt,
        rawDetail: a.detail || '',
      })
    }
  }

  // Merge non-duplicate bank receipt reconciliation alerts so users have one unified checklist.
  if (s3) {
    if (s3.personalWithdrawCny > 0 && !hasPrivateItem) {
      const calm = calmIssueCopy('个人私户提现', isZh ? '结汇通道' : 'Settlement Wallet', isZh)
      list.push({
        id: 's3-private',
        sev: 'P0',
        title: calm.title,
        rawCategory: '个人私户提现',
        channel: isZh ? '结汇通道' : 'Settlement Wallet',
        scope: isZh ? '结汇通道' : 'Settlement Wallet',
        desc: isZh
          ? `存在提现至个人私户的流水（折合 ¥${Math.round(s3.personalWithdrawCny).toLocaleString()}），严禁计入对公回单核销。`
          : `Personal-account withdrawal (¥${Math.round(s3.personalWithdrawCny).toLocaleString()}) — strictly excluded from corporate bank verification.`,
        origAmtNote: '',
        guide: calm.guide,
        amountText: `¥${Math.round(s3.personalWithdrawCny).toLocaleString()}`,
        sortAmt: Number(s3.personalWithdrawCny) || 0,
        rawDetail: '个人私户提现',
      })
    }
    if (s3.stage3Status !== 'pending_bank_receipt' && Number(s3.inTransitUnmatchedCny || 0) > 0) {
      const calm = calmIssueCopy('结汇在途或待补回单', isZh ? '结汇通道与对公银行' : 'Wallet & Corporate Bank', isZh)
      const count = s3.stats?.unmatchedTransferCount || ''
      list.push({
        id: 's3-intransit',
        sev: 'P1',
        title: count
          ? (isZh ? `有 ${count} 笔对公结汇还没匹配到银行回单` : `${count} corporate payouts awaiting bank receipt`)
          : calm.title,
        rawCategory: '结汇在途或待补回单',
        channel: isZh ? '结汇通道与对公银行' : 'Wallet & Bank',
        scope: isZh ? '结汇通道与对公银行' : 'Wallet & Bank',
        desc: isZh
          ? `企业户结汇转出后暂未找到对应国内银行入账回单（在途/未核销折合 ¥${Math.round(s3.inTransitUnmatchedCny).toLocaleString()}），请排查跨月在途或补导银行回单。`
          : `Corporate payout has no matched domestic bank receipt yet (¥${Math.round(s3.inTransitUnmatchedCny).toLocaleString()} unmatched). Check cross-month transit or import missing receipts.`,
        origAmtNote: '',
        guide: calm.guide,
        amountText: `¥${Math.round(s3.inTransitUnmatchedCny).toLocaleString()}`,
        sortAmt: Number(s3.inTransitUnmatchedCny) || 0,
        rawDetail: '结汇在途待补银行回单',
      })
    }
    for (const [idx, cm] of (s3.stage3CandidateMatches || []).entries()) {
      const calm = calmIssueCopy('参考级候选匹配', `${cm.walletPlatform} → ${cm.bankLabel || cm.bank}`, isZh)
      list.push({
        id: `s3-cand-${idx}`,
        sev: 'P2',
        title: isZh ? `${cm.bankLabel || cm.bank}有 1 笔回单待人工确认` : `1 candidate receipt at ${cm.bankLabel || cm.bank}`,
        rawCategory: '银行回单人工确认',
        channel: `${cm.walletPlatform} · ${cm.bankLabel || cm.bank}`,
        scope: `${cm.walletPlatform} · ${cm.bankLabel || cm.bank}`,
        desc: isZh
          ? `预期 ¥${Number(cm.expectedAmount || 0).toLocaleString()}，实收 ¥${Number(cm.receivedAmount || 0).toLocaleString()}（差额 ¥${Number(cm.diffAmount || 0).toLocaleString()}），${cm.matchBasis || '缺精确参考号，不计入法定核销'}。`
          : `Expected ¥${Number(cm.expectedAmount || 0).toLocaleString()}, received ¥${Number(cm.receivedAmount || 0).toLocaleString()} (diff ¥${Number(cm.diffAmount || 0).toLocaleString()}). Missing exact reference; excluded from statutory match.`,
        origAmtNote: '',
        guide: calm.guide,
        amountText: `¥${Number(cm.receivedAmount || 0).toLocaleString()}`,
        sortAmt: Math.abs(Number(cm.receivedAmount || 0)),
        rawDetail: cm.matchBasis || '参考级候选回单',
      })
    }
  }

  list.sort((a, b) => {
    const rDiff = (LEVEL_META[a.sev]?.rank ?? 9) - (LEVEL_META[b.sev]?.rank ?? 9)
    if (rDiff !== 0) return rDiff
    return (b.sortAmt || 0) - (a.sortAmt || 0)
  })
  return list
}

export function renderCheckResultCard({
  t, isZh = true, issues, resolvedSet, onToggleResolve, expandedGuideId, onToggleGuide,
  showDoneList, onToggleDoneList, page, onPageChange, pageSize = 5,
  sevFilter, onSeverityFilter, onAskSource, onCopyGuide, copiedKey, hasPartialCoverage,
  onEnterDone,
}) {
  const openAll = issues.filter((it) => !resolvedSet.has(it.id))
  const doneAll = issues.filter((it) => resolvedSet.has(it.id))
  const filteredOpen = sevFilter === 'ALL' ? openAll : openAll.filter((it) => it.sev === sevFilter)
  const totalPages = Math.max(1, Math.ceil(filteredOpen.length / pageSize))
  const safePage = Math.min(page, totalPages - 1)
  const visible = filteredOpen.slice(safePage * pageSize, (safePage + 1) * pageSize)
  const lvlText = (sev) => (isZh ? LEVEL_META[sev]?.zh : LEVEL_META[sev]?.en) || sev

  return h(
    'section',
    { className: 'ftx-card', 'aria-label': isZh ? '体检结果' : 'Check Results' },
    h(
      'div',
      { className: 'ftx-card-hd' },
      h('h2', null, isZh ? '体检结果' : 'Check Results'),
      h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? `已标记 ${doneAll.length} / ${issues.length}` : `${doneAll.length} / ${issues.length} marked`),
    ),
    openAll.length > 5 &&
      h(
        'div',
        { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
        ...['ALL', 'P0', 'P1', 'P2'].map((lv) => {
          const cnt = lv === 'ALL' ? openAll.length : openAll.filter((x) => x.sev === lv).length
          if (lv !== 'ALL' && cnt === 0) return null
          const lbl = lv === 'ALL' ? (isZh ? `全部待处理 (${cnt})` : `All open (${cnt})`) : `${lvlText(lv)} (${cnt})`
          return h('button', { key: lv, type: 'button', className: `ftx-btn-sm${sevFilter === lv ? ' on' : ''}`, onClick: () => onSeverityFilter(lv) }, lbl)
        }),
      ),
    issues.length === 0
      ? h('div', { style: { fontSize: 14, color: hasPartialCoverage ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)', padding: '8px 0' } }, hasPartialCoverage ? (isZh ? '部分文件未完整识别，补齐后再复核全部体检项。' : 'Some files were partially parsed — re-import to verify all checks.') : (isZh ? '本次导入的账单未发现需要额外处理的事项。' : 'No extra items to review in this batch.'))
      : openAll.length === 0
        ? h(
            'div',
            { className: 'ftx-tip', style: { background: 'var(--ftx-ok-bg)', borderColor: 'var(--ftx-ok-line)', color: 'var(--ftx-ok)', justifyContent: 'space-between' } },
            h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 } }, h(Icon, { kind: 'check', size: 16 }), isZh ? '事项已全部标记，处理凭证未经系统核验' : 'All items marked — evidence not verified by the system'),
            typeof onEnterDone === 'function' && h('button', { type: 'button', className: 'ftx-link', onClick: onEnterDone }, isZh ? '查看复核状态' : 'View review status', h(Icon, { kind: 'chevRight', size: 14 })),
          )
        : h(
            'div',
            { className: 'ftx-risk-list' },
            ...visible.map((item) => {
              const meta = LEVEL_META[item.sev] || LEVEL_META.P2
              const isOpenGuide = expandedGuideId === item.id
              const copyKey = `issue-${item.id}`
              const qaPrompt = `请检索我的 IMA 财税知识库，列出 ${item.channel}「${item.rawCategory}」的现行政策文号、应核对凭证与财务处理步骤。`
              return h(
                'div',
                { key: item.id, className: 'ftx-risk-row', title: item.rawDetail || item.desc },
                h('span', { className: `ftx-sev ${meta.cls}` }, lvlText(item.sev)),
                h(
                  'div',
                  null,
                  h('div', { style: { fontSize: 14, fontWeight: 600, color: 'var(--ftx-ink)' } }, item.title, h('span', { style: { fontSize: 13, fontWeight: 400, color: 'var(--ftx-weak)', marginLeft: 6, display: 'inline-block', whiteSpace: 'nowrap' } }, item.channel)),
                  h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)', marginTop: 2 } }, item.desc),
                  h(
                    'div',
                    { className: 'ftx-risk-ops' },
                    h('button', { type: 'button', className: 'ftx-link', onClick: () => onToggleGuide(item.id) }, isOpenGuide ? (isZh ? '收起参考做法' : 'Hide reference') : t.howToHandle),
                    typeof onAskSource === 'function' &&
                      h(
                        'button',
                        { type: 'button', className: 'ftx-link', onClick: () => onAskSource(`${item.channel} ${item.rawCategory}`) },
                        t.imaQuickBtn,
                        h('span', { className: 'ftx-badge net', style: { marginLeft: 3 } }, t.netTag),
                      ),
                    h('button', { type: 'button', className: 'ftx-link', onClick: () => onToggleResolve(item.id, true) }, t.markResolved),
                  ),
                ),
                h(
                  'div',
                  { className: 'ftx-risk-amt' },
                  h('div', null, item.amountText || '—'),
                  item.origAmtNote && h('div', { style: { fontSize: 11, fontWeight: 400, color: 'var(--ftx-weak)' } }, item.origAmtNote),
                ),
                isOpenGuide &&
                  h(
                    'div',
                    { className: 'ftx-guide' },
                    h('div', null, h('strong', null, isZh ? '参考做法（具体入账请以财务与法规为准）：' : 'Reference steps (verify with tax policy): '), item.guide),
                    h(
                      'div',
                      { style: { marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' } },
                      h('button', { type: 'button', className: 'ftx-link', onClick: () => onCopyGuide(copyKey, qaPrompt) }, copiedKey === copyKey ? t.copied : (isZh ? '复制提问去对话' : 'Copy question to chat')),
                      typeof onAskSource === 'function' &&
                        h('button', { type: 'button', className: 'ftx-link', onClick: () => onAskSource(`${item.channel} ${item.rawCategory}`) }, t.imaQuickBtn, h('span', { className: 'ftx-badge net', style: { marginLeft: 3 } }, t.netTag)),
                    ),
                  ),
              )
            }),
          ),
    filteredOpen.length > pageSize &&
      h(
        'div',
        { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: '1px solid var(--ftx-line-in)' } },
        h('button', { type: 'button', className: 'ftx-btn-sm', disabled: safePage === 0, onClick: () => onPageChange(safePage - 1) }, isZh ? '上一页' : 'Previous'),
        h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `${safePage + 1} / ${totalPages}${isZh ? ' 页' : ''}`),
        h('button', { type: 'button', className: 'ftx-btn-sm', disabled: safePage >= totalPages - 1, onClick: () => onPageChange(safePage + 1) }, isZh ? '下一页' : 'Next'),
      ),
    doneAll.length > 0 &&
      h(
        'div',
        { style: { paddingTop: 10, borderTop: '1px solid var(--ftx-line-in)', display: 'flex', flexDirection: 'column', gap: 6 } },
        h(
          'div',
          { style: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ftx-mut)', flexWrap: 'wrap' } },
          h('span', { style: { color: 'var(--ftx-ok)', display: 'inline-flex' } }, h(Icon, { kind: 'check', size: 15 })),
          h('span', null, isZh ? `已由你标记 ${doneAll.length} 件：${doneAll.map((i) => i.title).join('、')}` : `Marked by you (${doneAll.length}): ${doneAll.map((i) => i.title).join(', ')}`),
          h('button', { type: 'button', className: 'ftx-link', style: { marginLeft: 'auto' }, onClick: onToggleDoneList }, showDoneList ? (isZh ? '收起' : 'Collapse') : (isZh ? '展开' : 'Expand')),
        ),
        showDoneList &&
          doneAll.map((it) =>
            h(
              'div',
              { key: `done-${it.id}`, className: 'ftx-kv' },
              h('span', null, `${lvlText(it.sev)}，${it.title}（${it.amountText || '—'}）`),
              h('button', { type: 'button', className: 'ftx-link', onClick: () => onToggleResolve(it.id, false) }, t.undoResolve),
            ),
          ),
      ),
    h(
      'div',
      { style: { paddingTop: 10, borderTop: '1px solid var(--ftx-line-in)', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ftx-mut)' } },
      h('span', { className: 'ftx-badge net' }, t.netTag),
      h('span', null, isZh ? '只把关键词发给 IMA，账单不出本机' : 'Keywords only sent to IMA; statements never leave your device'),
    ),
  )
}

export function renderOriginReconcilePanel({ t, isZh = true, data, isWalletOnly, busy, inputsChanged, hasPartialCoverage, consTotals, onJumpBridge }) {
  if (!data?.summaries?.length) return null
  return h(
    'div',
    { style: { display: 'flex', flexDirection: 'column', gap: 12 } },
    h(
      'div',
      { style: { overflowX: 'auto' } },
      h(
        'table',
        { className: 'ftx-tbl' },
        h('thead', null, h('tr', null, h('th', null, isZh ? '通道与站点' : 'Channel & Site'), h('th', null, isZh ? '参考毛额 / 入账' : 'Gross / Inbound'), h('th', null, isZh ? '放款 / 转出 / 扣费' : 'Payout / Out / Fee'), h('th', null, isZh ? '核对结果' : 'Status'))),
        h(
          'tbody',
          null,
          ...data.summaries.map((s, idx) => {
            const isW = s.role === 'settlement_wallet' && s.walletMetrics
            const isB = s.role === 'bank_receipt'
            const isMixed = Boolean(s.mixedCurrencies?.length)
            const noTotal = isZh ? '混币种，未合计' : 'Mixed currencies — no total'
            const bankAmount = (totals) => Object.entries(totals || {}).map(([ccy, value]) => `${ccy} ${value}`).join('、')
            const bankCredit = bankAmount(s.bankReceiptMetrics?.creditTotalsByCurrency) || (s.totalCreditCny == null ? (isZh ? '待确认币种' : 'Currency unconfirmed') : `CNY ${s.totalCreditCny}`)
            const bankFee = bankAmount(s.bankReceiptMetrics?.feeTotalsByCurrency) || (s.totalBankFeeCny == null ? (isZh ? '待确认币种' : 'Currency unconfirmed') : `CNY ${s.totalBankFeeCny}`)
            const roleLabel = isB ? (isZh ? '银行回单' : 'Bank') : isW ? (isZh ? '结汇通道' : 'Wallet') : (isZh ? '销售平台' : 'Sales')
            return h(
              'tr',
              { key: idx },
              h(
                'td',
                null,
                h('strong', null, isB ? `${s.bankLabel || s.platform || (isZh ? '对公银行' : 'Corporate Bank')}` : `${s.platform}（${s.site || 'CN'}）`),
                h('span', { className: 'ftx-badge ref', style: { marginLeft: 6 } }, roleLabel),
                h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isB ? `${s.period}，${isZh ? '贷方' : 'Credits'} ${s.creditRowCount ?? 0}` : isMixed ? `${s.period}，${s.mixedCurrencies.join('、')}` : isW ? `${s.period}，${isZh ? '手续费' : 'Fees'} ${s.walletMetrics.walletFees}` : `${s.period}，${isZh ? '佣金' : 'Fees'} ${s.totalFees}`),
              ),
              h('td', null, isB ? bankCredit : isMixed ? noTotal : isW ? `${s.currency} ${s.walletMetrics.platformInbound}` : `${s.currency} ${s.taxReportingGrossRef}`),
              h(
                'td',
                null,
                isB ? `${isZh ? '扣费' : 'Fee'} ${bankFee}` : isMixed ? noTotal : isW ? s.walletMetrics.fxWithdrawToCorporate : s.payoutEvidenceCount === 0 ? (isZh ? '待补凭证' : 'Payout evidence missing') : s.actualPayout,
                !isMixed && isW && Number(s.walletMetrics.fxWithdrawToPersonal) > 0 && h('div', { style: { fontSize: 12, color: 'var(--ftx-p0-fg)', fontWeight: 600 } }, `${isZh ? '个人账户' : 'Personal'} ${s.walletMetrics.fxWithdrawToPersonal}`),
                !isMixed && !isW && !isB && Number(s.actualPayout) !== 0 && h('div', { title: t.payoutDiffHelp, style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `${t.payoutDiff} ${s.statementPayoutDiff}`),
              ),
              h(
                'td',
                null,
                isB
                  ? h('span', { style: { color: 'var(--ftx-ok)', fontWeight: 600 } }, isZh ? '回单已读' : 'Parsed')
                  : isMixed
                    ? h('span', { style: { color: 'var(--ftx-p1-fg)', fontWeight: 600 } }, isZh ? '未核对' : 'Not checked')
                  : isW && s.walletMetrics.netVerifiedRows === 0
                    ? h('span', { style: { color: 'var(--ftx-mut)' } }, isZh ? '无净额列' : 'No net col')
                    : h('span', { style: { color: s.horizontalBalanced ? 'var(--ftx-ok)' : 'var(--ftx-p1-fg)', fontWeight: 600 } }, s.horizontalBalanced ? (isZh ? '已核平' : 'Balanced') : `${isZh ? '差额' : 'Diff'} ${s.horizontalDiffTotal}`),
              ),
            )
          }),
        ),
      ),
    ),
    h(
      'div',
      { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 } },
      h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? `支持 ${ADAPTERS.length} 个销售平台、${WALLET_ADAPTERS.length} 个结汇通道与 ${BANK_ADAPTERS.length ? '国内对公银行回单' : '银行回单'}` : `Supports ${ADAPTERS.length} sales platforms, ${WALLET_ADAPTERS.length} wallets & bank receipts`),
      h(
        'button',
        { type: 'button', className: 'ftx-btn-sec', disabled: busy || inputsChanged || hasPartialCoverage || (!consTotals && !isWalletOnly), onClick: onJumpBridge },
        isZh ? '带入「确定性算税」做四层桥接' : 'Send to Tax Calculators',
      ),
    ),
  )
}
