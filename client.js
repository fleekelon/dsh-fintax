/**
 * AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY.
 * Generated from `src/client/*` via `node scripts/build-client.mjs` (zero-dependency deterministic build).
 * Modules (15): constants.js, i18n.js, styles.js, api.js, components.js, calc_specs_base.js, calc_specs.js, ima_drawer.js, stage3_panel.js, audit_tables.js, tab_audit.js, tab_calc.js, tab_annual.js, settings.js, main.js
 * Source SHA-256 (prefix): f4d1e8f3f2826151
 *
 * dsh-fintax v0.9.5 — 桌面端独立财税工作台 + 图形化设置页（免构建 ModuleLoader 单文件产物）。
 * 设计语言：方案 C 安心工作台（浅/深双色原生宿主融合、单一无衬线字体、12/8/999 圆角与确定/估算/参考三级口径标）。
 * 挂载槽位：sidebar.panellist + main、settings.section.icon、settings.section。
 */
window.__ModuleLoader__.load({
  id: 'dsh-fintax',
  factory(require) {
    const React = require('react')
    const { createElement: h, useState, useEffect, useCallback, useMemo, useRef } = React

    // ── module: src/client/constants.js ──
    // Shared constants, channel whitelists, and diagnostic maps for dsh-fintax client.

    const NS = 'settings.fintax'
    const PANEL_ID = 'dsh-fintax'
    const CLIENT_VERSION = '0.9.5'
    const inject = ['slots', 'locale']

    const DEMO_FX = {
      USD: 7.18, EUR: 7.82, GBP: 9.15, AUD: 4.72, CAD: 5.18, JPY: 0.047,
      SGD: 5.36, MYR: 1.62, THB: 0.21, VND: 0.00028, PHP: 0.125, IDR: 0.00046,
      BRL: 1.26, MXN: 0.36, TWD: 0.22, HKD: 0.92, RMB: 1, CNY: 1,
    }

    // 11 sales platforms + 6 settlement wallets = 17 channels, plus Stage 3 domestic corporate bank receipts.
    const ADAPTERS = [
      'PayPal', 'AliExpress', 'Shopee', 'Amazon', 'TikTok Shop', 'Temu',
      'Shopify', 'Stripe', 'SHEIN', 'Walmart', 'Lazada',
    ]

    const WALLET_ADAPTERS = [
      'WorldFirst', 'Payoneer', 'Airwallex', 'LianLian', 'PingPong', 'SUNRATE',
    ]

    const BANK_ADAPTERS = [
      'CMB', 'BOC', 'ICBC', 'CCB', 'ABC', 'BOCOM', 'GENERIC_BANK',
      '招商银行', '中国银行', '工商银行', '建设银行', '农业银行', '交通银行', '国内对公银行',
    ]

    const MAX_UPLOAD_FILES = 24
    const MAX_UPLOAD_BYTES = 20 * 1024 * 1024
    const ANOMALY_PAGE_SIZE = 12
    const IMA_SNIPPET_MAX_LEN = 160

    const DIAGNOSTIC_LABELS = new Map([
      ['STATEMENT_UNKNOWN_FORMAT', '未识别表头'],
      ['STATEMENT_CANDIDATE_CONFLICT', '候选格式冲突'],
      ['STATEMENT_EMPTY', '无可解析明细'],
      ['STATEMENT_AMOUNT_INVALID', '金额格式待核'],
      ['STATEMENT_LIMIT', '超过解析上限'],
      ['STATEMENT_INVALID_ARCHIVE', '压缩包或工作簿无效'],
      ['STATEMENT_NESTED_ARCHIVE', '压缩包内含不支持的文件'],
      ['STATEMENT_INVALID_FILE', '账单文件无效'],
    ])

    // ── module: src/client/i18n.js ──
    // Bilingual dictionary (zh/en) aligned with Scheme C (Calm Workbench), safe HTML escaping, and host locale subscription.

    const COPY = {
      zh: {
        fourLayers: '依次核对平台报送、财务会计、增值税与出口、企业所得税口径；资金桥接单独核对实际与理论放款。',
        payoutDiff: '放款差额（实际 − 理论）',
        payoutDiffHelp: '正值表示实放较多，负值表示实放较少。',
        salesGap: '申报对比差额（调整后参考额 − 已申报额）',
        salesGapHelp: '正值表示参考额较高，负值表示已申报额较高。',
        assessedGauge: '本年度情景',
        assessedGaugeHelp: '按 4% 核定情景算 · 按主体年度核验',
        unverified: '待核实',
        nav: '财税工作台',
        title: '财税工作台',
        subtitle: 'dsh-fintax',
        tabRadar: '账单体检',
        tabCalc: '确定性算税',
        tabAnnual: '年度汇总与归档',
        tabSettings: '知识库与设置',
        localPill: '本地离线',
        imaConnected: 'IMA 已连接',
        imaUnset: 'IMA 未配置',
        statusReadyFile: 'IMA 已连接',
        statusReadyEnv: 'IMA 已连接（环境变量）',
        statusReadyMixed: 'IMA 已连接（混合凭证）',
        statusMissing: 'IMA 未配置（离线功能可用）',
        defaultKbBound: '已绑定 ',
        defaultKbNone: '未绑定默认库',
        dropTitle: '把本月的账单拖进来',
        dropSub: '支持 11 个销售平台、6 个结汇通道和国内对公银行回单，ZIP 压缩包也可以直接拖入',
        pickFiles: '核对我的账单',
        runSample: '用示例试试',
        parsing: '正在读取账单…',
        recalcBtn: '重算',
        confirmFxBtn: '确认汇率并重算',
        saveFxDefault: '保存为默认汇率',
        resetFxDefault: '清除保存的汇率',
        exportMenu: '导出核对单',
        exportHtml: '老板版核对单',
        exportMd: 'Markdown 报告',
        exportCsv: '财务明细 CSV',
        exportTrendHtml: '12 个月趋势月报',
        declaredLabel: '当期已申报增值税 / 出口销售额（元）',
        platformAuto: '自动识别（17 通道与银行回单）',
        howToHandle: '怎么处理',
        imaQuickBtn: '查出处',
        netTag: '联网',
        markResolved: '标为已处理',
        undoResolve: '撤销',
        imaDrawerTitle: '查法规出处',
        imaDrawerSub: '只把关键词发给 IMA，账单不出本机；单条摘要不超过 160 字。',
        imaDrawerPlaceholder: '输入关键词（例如 欧盟2欧、FIOR、拆单、810号令）',
        imaDrawerSearch: '检索出处',
        imaDrawerSearching: '检索中…',
        imaDrawerUnconfigured: '尚未配置腾讯 IMA 只读凭证。配置后可在工作台内就地核对政策出处与目录位置。',
        imaDrawerGoSettings: '前往知识库与设置',
        imaDrawerEmpty: '未找到匹配摘要，可尝试缩短或更换法规关键词。',
        imaDrawerCopyAsk: '复制提问去对话',
        imaDrawerAskInChat: '去对话追问',
        imaDrawerClose: '关闭',
        annualTitle: '自然年 Q1–Q4 汇总与全球三地报送自检',
        annualExportHtml: '导出年度老板版核对单',
        annualExportMd: '导出年度 Markdown',
        annualRefresh: '刷新年度数据',
        annualAllEntities: '全部主体（自动防串账）',
        annualReassignTitle: '待认领与历史归档主体重分配',
        annualReassignBtn: '认领 / 重分配',
        annualBackupTitle: '归档 JSON 安全备份与恢复',
        annualBackupExport: '导出备份 (.json)',
        annualBackupImport: '导入备份文件',
        updateAvailable: '有新版本',
        credTitle: '1. 腾讯 IMA 只读凭证',
        credDesc: '前往 https://ima.qq.com/agent-interface 获取 Client ID 与 API Key。凭证输入框遮蔽内容，只用于请求官方 ima.qq.com，原始账单绝不上传。',
        cidLabel: 'Client ID',
        keyLabel: 'API Key',
        savedPlaceholder: '已配置（留空保持原值）',
        emptyCidPlaceholder: '粘贴 IMA Client ID',
        emptyKeyPlaceholder: '粘贴 IMA API Key',
        saveBtn: '保存凭证',
        savingBtn: '保存中…',
        testBtn: '测试连接并刷新知识库',
        testingBtn: '拉取中…',
        clearBtn: '清除本地凭证',
        kbTitle: '2. 默认优先检索知识库',
        kbDesc: '绑定默认财税库后，对话工具与「查出处」将优先检索该库。',
        kbManualPlaceholder: '或直接输入知识库 ID（例如 ima_kb_xxx）',
        kbSaveManual: '绑定 ID',
        kbClearDefault: '取消默认',
        kbSetDefault: '设为默认',
        kbCurrentBadge: '当前默认',
        kbEmptyHint: '点击上方「测试连接并刷新知识库」后可直接点选。',
        copied: '已复制',
        savedOk: '凭证已安全保存至 ~/.config/ima/',
        clearedOk: '本地凭证已清除',
        kbBoundOk: '默认知识库已更新',
      },
      en: {
        fourLayers: 'Reconcile platform reporting, accounting, VAT/exports, and corporate income tax separately from actual vs expected payouts.',
        payoutDiff: 'Payout difference (actual − expected)',
        payoutDiffHelp: 'Positive means paid above expected; negative means paid below expected.',
        salesGap: 'Filing difference (adjusted reference − filed sales)',
        salesGapHelp: 'Positive means the reference is higher; negative means filed sales are higher.',
        assessedGauge: 'Annual scenario',
        assessedGaugeHelp: '4% assessed estimate · per-entity annual check',
        unverified: 'Unverified',
        nav: 'FinTax Workbench',
        title: 'FinTax Workbench',
        subtitle: 'dsh-fintax',
        tabRadar: 'Statement Check',
        tabCalc: 'Tax Calculators',
        tabAnnual: 'Annual & Archives',
        tabSettings: 'Knowledge & Settings',
        localPill: 'Local Offline',
        imaConnected: 'IMA Connected',
        imaUnset: 'IMA Unset',
        statusReadyFile: 'IMA Connected',
        statusReadyEnv: 'IMA Connected (Env)',
        statusReadyMixed: 'IMA Connected (Mixed)',
        statusMissing: 'IMA Unset (offline ready)',
        defaultKbBound: 'Bound: ',
        defaultKbNone: 'No default KB',
        dropTitle: 'Drop this month’s statements here',
        dropSub: 'Supports 11 sales platforms, 6 settlement channels, and corporate bank receipts (.zip supported)',
        pickFiles: 'Check my statements',
        runSample: 'Try sample data',
        parsing: 'Reading files…',
        recalcBtn: 'Recalculate',
        confirmFxBtn: 'Confirm FX & recalculate',
        saveFxDefault: 'Save default FX',
        resetFxDefault: 'Clear saved FX',
        exportMenu: 'Export report',
        exportHtml: 'Executive Report (HTML)',
        exportMd: 'Markdown Report',
        exportCsv: 'Finance Details (CSV)',
        exportTrendHtml: '12-Month Trend Report',
        declaredLabel: 'Filed VAT / Export Sales (CNY)',
        platformAuto: 'Auto-detect (17 channels & bank receipts)',
        howToHandle: 'How to handle',
        imaQuickBtn: 'Check source',
        netTag: 'Online',
        markResolved: 'Mark done',
        undoResolve: 'Undo',
        imaDrawerTitle: 'Policy Citations',
        imaDrawerSub: 'Keywords only are sent to IMA; statements never leave your device. Snippets <= 160 chars.',
        imaDrawerPlaceholder: 'Search policy keywords (e.g. EU EUR 2, FIOR, 9810, DAC7)',
        imaDrawerSearch: 'Search',
        imaDrawerSearching: 'Searching…',
        imaDrawerUnconfigured: 'Tencent IMA credentials are not configured yet. Configure them in Settings to verify citations.',
        imaDrawerGoSettings: 'Open Knowledge & Settings',
        imaDrawerEmpty: 'No matching snippets found. Try shorter keywords.',
        imaDrawerCopyAsk: 'Copy prompt',
        imaDrawerAskInChat: 'Ask in chat',
        imaDrawerClose: 'Close',
        annualTitle: 'Annual Q1–Q4 Summary & 3-Jurisdiction Check',
        annualExportHtml: 'Export Annual Report',
        annualExportMd: 'Export Annual Markdown',
        annualRefresh: 'Refresh',
        annualAllEntities: 'All Entities (Safeguard)',
        annualReassignTitle: 'Unclaimed & Archive Reassignment',
        annualReassignBtn: 'Claim / Reassign',
        annualBackupTitle: 'Archive JSON Backup & Restore',
        annualBackupExport: 'Export Backup (.json)',
        annualBackupImport: 'Import Backup JSON',
        updateAvailable: 'Update available',
        credTitle: '1. Tencent IMA Read-Only Credentials',
        credDesc: 'Get Client ID & API Key at https://ima.qq.com/agent-interface. Masked input, sent only to ima.qq.com; raw statements stay local.',
        cidLabel: 'Client ID',
        keyLabel: 'API Key',
        savedPlaceholder: 'Configured (leave blank to keep)',
        emptyCidPlaceholder: 'Paste IMA Client ID',
        emptyKeyPlaceholder: 'Paste IMA API Key',
        saveBtn: 'Save credentials',
        savingBtn: 'Saving…',
        testBtn: 'Test & refresh KBs',
        testingBtn: 'Loading…',
        clearBtn: 'Clear local credentials',
        kbTitle: '2. Default Knowledge Base',
        kbDesc: 'Pin your primary tax KB so citation lookup queries it first.',
        kbManualPlaceholder: 'Or paste KB ID (e.g. ima_kb_xxx)',
        kbSaveManual: 'Bind ID',
        kbClearDefault: 'Clear default',
        kbSetDefault: 'Set default',
        kbCurrentBadge: 'Default',
        kbEmptyHint: 'Click "Test & refresh KBs" above to select from your IMA account.',
        copied: 'Copied',
        savedOk: 'Credentials saved to ~/.config/ima/',
        clearedOk: 'Local IMA credentials cleared',
        kbBoundOk: 'Default knowledge base updated',
      },
    }

    function escHtml(value) {
      return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
    }

    function normalizeLang(raw) {
      return String(raw || 'zh').toLowerCase().startsWith('en') ? 'en' : 'zh'
    }

    function getLang(ctx) {
      try {
        const snapshot = typeof ctx?.locale?.getLocale === 'function' ? ctx.locale.getLocale() : ctx?.locale?.getSnapshot?.()
        const raw = snapshot?.active ?? ctx?.locale?.locale ?? document?.documentElement?.lang ?? navigator?.language ?? 'zh'
        return String(raw).toLowerCase().startsWith('zh') ? 'zh' : 'en'
      } catch {
        return 'zh'
      }
    }

    function subscribeLang(ctx, onChange) {
      const cleanups = []
      const emit = (maybeLang) => {
        try {
          const next = typeof maybeLang === 'string'
            ? normalizeLang(maybeLang)
            : typeof maybeLang?.active === 'string'
              ? normalizeLang(maybeLang.active)
              : getLang(ctx)
          onChange(next)
        } catch { /* ignore */ }
      }
      try {
        const loc = ctx?.locale
        if (typeof loc?.onLanguageChange === 'function') {
          const off = loc.onLanguageChange(emit)
          if (typeof off === 'function') cleanups.push(off)
        } else if (typeof loc?.onChange === 'function') {
          const off = loc.onChange(emit)
          if (typeof off === 'function') cleanups.push(off)
        } else if (typeof loc?.subscribe === 'function') {
          const off = loc.subscribe(emit)
          if (typeof off === 'function') cleanups.push(off)
        }
      } catch { /* ignore */ }
      try {
        if (typeof MutationObserver === 'function' && typeof document !== 'undefined' && document.documentElement) {
          const obs = new MutationObserver(() => emit(document.documentElement.lang))
          obs.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
          cleanups.push(() => obs.disconnect())
        }
      } catch { /* ignore */ }
      return () => {
        for (const fn of cleanups) {
          try { fn() } catch { /* ignore */ }
        }
      }
    }

    // ── module: src/client/styles.js ──
    // Scheme C (Calm Workbench) stylesheet: native DSH light/dark skins, single system font, 12/8/999 radii, container queries.

    const FTX_CSS = `
          .ftx-host-wrap, .ftx-root {
            --ftx-font: "Segoe UI", "Microsoft YaHei UI", "PingFang SC", system-ui, sans-serif;
            --ftx-bg: #F7F7F8;
            --ftx-card: #FFFFFF;
            --ftx-card-sub: #FAFAFB;
            --ftx-line: #E6E7EA;
            --ftx-line-in: #F0F1F3;
            --ftx-btn-line: #DCDDE1;
            --ftx-drop-line: #C5C8CE;
            --ftx-ink: #1F2329;
            --ftx-mut: #575D66;
            --ftx-weak: #5D636C;
            --ftx-pri-bg: #1F2329;
            --ftx-pri-fg: #FFFFFF;
            --ftx-pri-hover: #333942;
            --ftx-sec-bg: #FFFFFF;
            --ftx-sec-hover: #F4F5F7;
            --ftx-dis-bg: #E6E8EC;
            --ftx-dis-fg: #525866;
            --ftx-dis-line: #D8DCE3;
            --ftx-p0-bg: #FDECEC;
            --ftx-p0-fg: #B82329;
            --ftx-p0-line: #F5CACA;
            --ftx-p1-bg: #FFF4E0;
            --ftx-p1-fg: #8C5100;
            --ftx-p1-bar: #D98200;
            --ftx-p1-line: #F2D8A6;
            --ftx-p2-bg: #F1F2F4;
            --ftx-p2-fg: #575D66;
            --ftx-ok: #1E7241;
            --ftx-ok-bar: #2FA35B;
            --ftx-ok-bg: #EAF6EE;
            --ftx-ok-line: #BFE5CC;
            --ftx-ok-cell-bg: #1F7A45;
            --ftx-ok-cell-fg: #FFFFFF;
            --ftx-info-bg: #EEF3FD;
            --ftx-info-fg: #2650A4;
            --ftx-info-line: #CADAF8;
            --ftx-track: #EAECEF;
            --ftx-focus: #2650A4;
            --ftx-shadow-pop: 0 8px 24px rgba(17, 24, 39, 0.10);
            --ftx-r-card: 12px;
            --ftx-r-ctrl: 8px;
            --ftx-r-pill: 999px;
            font-family: var(--ftx-font);
            font-size: 14px;
            line-height: 1.6;
            background: var(--ftx-bg);
            color: var(--ftx-ink);
            -webkit-font-smoothing: antialiased;
          }
          body.dark .ftx-host-wrap, body.dark .ftx-root, .dark .ftx-host-wrap, .dark .ftx-root, [data-theme="dark"] .ftx-host-wrap, [data-theme="dark"] .ftx-root, body[data-ds-dark-theme] .ftx-host-wrap, body[data-ds-dark-theme] .ftx-root, [data-ds-dark-theme] .ftx-host-wrap, [data-ds-dark-theme] .ftx-root {
            --ftx-bg: #161718;
            --ftx-card: #1E1F21;
            --ftx-card-sub: #242629;
            --ftx-line: #2E3033;
            --ftx-line-in: #282A2D;
            --ftx-btn-line: #3C3F44;
            --ftx-drop-line: #484C52;
            --ftx-ink: #E8E9EB;
            --ftx-mut: #B2B7BF;
            --ftx-weak: #9CA2AA;
            --ftx-pri-bg: #E8E9EB;
            --ftx-pri-fg: #161718;
            --ftx-pri-hover: #FFFFFF;
            --ftx-sec-bg: #242629;
            --ftx-sec-hover: #2E3033;
            --ftx-dis-bg: #2A2D33;
            --ftx-dis-fg: #A1A7B3;
            --ftx-dis-line: #383B42;
            --ftx-p0-bg: #3A1D20;
            --ftx-p0-fg: #FF9499;
            --ftx-p0-line: #5D2E33;
            --ftx-p1-bg: #362914;
            --ftx-p1-fg: #F5BC62;
            --ftx-p1-bar: #E3961F;
            --ftx-p1-line: #57411E;
            --ftx-p2-bg: #2A2C30;
            --ftx-p2-fg: #B8BDC5;
            --ftx-ok: #5FD18C;
            --ftx-ok-bar: #3BB36B;
            --ftx-ok-bg: #193124;
            --ftx-ok-line: #28523B;
            --ftx-ok-cell-bg: #45C276;
            --ftx-ok-cell-fg: #0D1F15;
            --ftx-info-bg: #1B2842;
            --ftx-info-fg: #8BB4FF;
            --ftx-info-line: #2E4570;
            --ftx-track: #2D3035;
            --ftx-focus: #8BB4FF;
            --ftx-shadow-pop: 0 10px 28px rgba(0, 0, 0, 0.45);
          }
          .ftx-root *, .ftx-root *::before, .ftx-root *::after { box-sizing: border-box; }
          .ftx-host-wrap { width: 100%; max-width: 100%; min-width: 0; min-height: 100%; box-sizing: border-box; overflow-x: hidden; background: var(--ftx-bg); }
          .ftx-root { width: 100%; max-width: 100%; min-width: 0; box-sizing: border-box; overflow-x: hidden; container-type: inline-size; container-name: ftx; position: relative; }
          .ftx-root button, .ftx-root input, .ftx-root select { font-family: inherit; }
          .ftx-root button:focus-visible, .ftx-root input:focus-visible, .ftx-root select:focus-visible, .ftx-root summary:focus-visible { outline: 2px solid var(--ftx-focus); outline-offset: 2px; }
          .ftx-num { font-variant-numeric: tabular-nums; font-feature-settings: "tnum" 1; }
          .ftx-nowrap { white-space: nowrap; display: inline-block; }
          .ftx-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px 12px; min-width: 0; }
          .ftx-h1 { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; font-size: 20px; font-weight: 700; letter-spacing: -0.015em; margin: 0; line-height: 1.35; min-width: 0; color: var(--ftx-ink); }
          .ftx-h1 span { font-size: 12px; color: var(--ftx-weak); font-weight: 500; font-variant-numeric: tabular-nums; }
          .ftx-pill { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 0; border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-pill); padding: 4px 11px; font-size: 12px; font-weight: 500; color: var(--ftx-mut); background: var(--ftx-card); }
          .ftx-pill-txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
          .ftx-dot { width: 7px; height: 7px; border-radius: var(--ftx-r-pill); flex-shrink: 0; background: var(--ftx-ok-bar); display: inline-block; }
          .ftx-tabs { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 22px; border-bottom: 1px solid var(--ftx-line); min-width: 0; }
          .ftx-tab { position: relative; padding: 8px 0 10px; font-size: 14px; font-weight: 500; color: var(--ftx-mut); background: transparent; border: none; cursor: pointer; transition: color 0.16s ease-out; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
          .ftx-tab:hover { color: var(--ftx-ink); }
          .ftx-tab.is-active { color: var(--ftx-ink); font-weight: 600; }
          .ftx-tab.is-active::after { content: ""; position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; background: var(--ftx-ink); }
          .ftx-tab-dot { width: 6px; height: 6px; border-radius: var(--ftx-r-pill); background: var(--ftx-info-fg); display: inline-block; }
          .ftx-scope { display: flex; align-items: flex-start; gap: 8px; flex-wrap: wrap; min-width: 0; }
          .ftx-scope-fields { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; flex: 1; min-width: 200px; }
          .ftx-chip { display: inline-flex; align-items: center; gap: 5px; height: 34px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-line); background: var(--ftx-card); color: var(--ftx-ink); font-size: 13px; cursor: pointer; max-width: 100%; transition: border-color 0.16s ease-out, background-color 0.16s ease-out; }
          .ftx-chip:hover { border-color: var(--ftx-btn-line); background: var(--ftx-sec-hover); }
          .ftx-chip small { font-size: 12px; color: var(--ftx-weak); flex-shrink: 0; }
          .ftx-chip > span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px; }
          .ftx-scope-ops { display: inline-flex; align-items: center; gap: 8px; margin-left: auto; position: relative; flex-wrap: wrap; }
          .ftx-btn-pri, .ftx-btn-sec { height: 36px; padding: 0 14px; border-radius: var(--ftx-r-ctrl); font-size: 14px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; white-space: nowrap; transition: background-color 0.16s ease-out, border-color 0.16s ease-out, opacity 0.16s ease-out; }
          .ftx-btn-pri { border: 1px solid var(--ftx-pri-bg); background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); font-weight: 600; }
          .ftx-btn-pri:hover:not(:disabled) { background: var(--ftx-pri-hover); }
          .ftx-btn-sec { border: 1px solid var(--ftx-btn-line); background: var(--ftx-sec-bg); color: var(--ftx-ink); font-weight: 500; }
          .ftx-btn-sec:hover:not(:disabled) { background: var(--ftx-sec-hover); }
          .ftx-btn-pri:disabled, .ftx-btn-sec:disabled { background: var(--ftx-dis-bg); border-color: var(--ftx-dis-line); color: var(--ftx-dis-fg); cursor: not-allowed; }
          .ftx-btn-sm { height: 30px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-btn-line); background: var(--ftx-sec-bg); color: var(--ftx-ink); font-size: 13px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 5px; transition: background-color 0.16s ease-out; }
          .ftx-btn-sm:hover:not(:disabled) { background: var(--ftx-sec-hover); }
          .ftx-btn-sm:disabled { background: var(--ftx-dis-bg); border-color: var(--ftx-dis-line); color: var(--ftx-dis-fg); cursor: not-allowed; }
          .ftx-btn-sm.on { background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); border-color: var(--ftx-pri-bg); font-weight: 600; }
          .ftx-link { border: none; background: transparent; padding: 0; color: var(--ftx-ink); font-size: 13px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; text-decoration-color: var(--ftx-btn-line); cursor: pointer; display: inline-flex; align-items: center; gap: 3px; }
          .ftx-link:hover { text-decoration-color: var(--ftx-ink); }
          .ftx-card, .ftx-panel { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 16px; display: flex; flex-direction: column; gap: 12px; min-width: 0; }
          .ftx-card-hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
          .ftx-card-hd h2, .ftx-card-hd h3 { margin: 0; font-size: 15px; font-weight: 600; color: var(--ftx-ink); line-height: 1.4; }
          .ftx-hero { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; flex-direction: row; }
          .ftx-hero-ico { width: 34px; height: 34px; border-radius: var(--ftx-r-pill); flex: none; display: grid; place-items: center; background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); }
          .ftx-hero-ico.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
          .ftx-hero-ico.info { background: var(--ftx-info-bg); color: var(--ftx-info-fg); }
          .ftx-hero-copy { flex: 1; min-width: 200px; }
          .ftx-hero-title { margin: 0; font-size: 16px; font-weight: 700; line-height: 1.4; color: var(--ftx-ink); }
          .ftx-hero-sub { margin: 2px 0 0; font-size: 13px; color: var(--ftx-mut); }
          .ftx-hero-prog { width: 172px; flex: none; }
          .ftx-prog-track { height: 6px; border-radius: var(--ftx-r-pill); background: var(--ftx-track); overflow: hidden; }
          .ftx-prog-fill { height: 100%; border-radius: var(--ftx-r-pill); background: var(--ftx-ok-bar); transition: width 0.35s ease-out; }
          .ftx-notice { border: 1px solid var(--ftx-p1-line); background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); border-radius: var(--ftx-r-card); padding: 12px 16px; display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
          .ftx-notice-row { display: flex; align-items: flex-start; gap: 10px; flex-wrap: wrap; }
          .ftx-kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
          .ftx-kpi { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
          .ftx-kpi-lbl { font-size: 13px; color: var(--ftx-mut); }
          .ftx-kpi-val { font-size: 22px; font-weight: 700; line-height: 1.25; letter-spacing: -0.015em; font-variant-numeric: tabular-nums; display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; }
          .ftx-kpi-pct { font-size: 13px; font-weight: 500; color: var(--ftx-mut); }
          .ftx-kpi-foot { margin-top: auto; padding-top: 4px; display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
          .ftx-badge { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: var(--ftx-r-pill); font-size: 12px; font-weight: 600; line-height: 1.4; white-space: nowrap; }
          .ftx-badge.sure { background: var(--ftx-p2-bg); color: var(--ftx-ink); }
          .ftx-badge.est { background: var(--ftx-info-bg); color: var(--ftx-info-fg); }
          .ftx-badge.ref { background: var(--ftx-card); color: var(--ftx-mut); border: 1px solid var(--ftx-btn-line); }
          .ftx-badge.net { background: var(--ftx-info-bg); color: var(--ftx-info-fg); padding: 1px 7px; }
          .ftx-badge.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
          .ftx-sev { display: inline-flex; align-items: center; justify-content: center; padding: 2px 9px; border-radius: var(--ftx-r-pill); font-size: 12px; font-weight: 600; line-height: 1.45; white-space: nowrap; background: var(--ftx-p2-bg); color: var(--ftx-p2-fg); }
          .ftx-sev.p0 { background: var(--ftx-p0-bg); color: var(--ftx-p0-fg); }
          .ftx-sev.p1 { background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); }
          .ftx-sev.ok { background: var(--ftx-ok-bg); color: var(--ftx-ok); }
          .ftx-two { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 12px; align-items: start; }
          .ftx-risk-list { display: flex; flex-direction: column; min-width: 0; }
          .ftx-risk-row { display: grid; grid-template-columns: 88px minmax(0, 1fr) auto; gap: 8px 12px; padding: 12px 0; border-top: 1px solid var(--ftx-line-in); align-items: start; }
          .ftx-risk-row > .ftx-sev { width: 100%; justify-content: center; }
          .ftx-risk-row > div { min-width: 0; overflow-wrap: anywhere; }
          .ftx-risk-ops { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-top: 6px; }
          .ftx-risk-amt { font-size: 14px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
          .ftx-guide { grid-column: 1 / -1; margin-top: 4px; padding: 10px 12px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-card-sub); border: 1px solid var(--ftx-line-in); font-size: 13px; color: var(--ftx-mut); }
          .ftx-thr-block + .ftx-thr-block { margin-top: 14px; padding-top: 14px; border-top: 1px solid var(--ftx-line-in); }
          .ftx-thr-top { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 13px; color: var(--ftx-mut); }
          .ftx-thr-big { font-size: 20px; font-weight: 700; margin-top: 4px; line-height: 1.3; font-variant-numeric: tabular-nums; }
          .ftx-thr-big span { font-size: 13px; font-weight: 400; color: var(--ftx-mut); }
          .ftx-thr-track { position: relative; height: 8px; border-radius: var(--ftx-r-pill); background: var(--ftx-track); margin: 8px 0 6px; }
          .ftx-thr-fill { position: absolute; left: 0; top: 0; bottom: 0; border-radius: var(--ftx-r-pill); transition: width 0.35s ease-out; }
          .ftx-thr-mark { position: absolute; top: -3px; bottom: -3px; width: 2px; background: var(--ftx-weak); }
          .ftx-m-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 5px; margin-top: 8px; }
          .ftx-m-cell { text-align: center; font-size: 12px; line-height: 24px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-ok-bg); color: var(--ftx-ok); font-weight: 600; font-variant-numeric: tabular-nums; }
          .ftx-m-cell.miss { background: var(--ftx-p1-bg); color: var(--ftx-p1-fg); border: 1px dashed var(--ftx-p1-line); line-height: 22px; }
          .ftx-m-cell.wait { background: var(--ftx-track); color: var(--ftx-weak); font-weight: 500; }
          .ftx-fold { background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); overflow: hidden; }
          .ftx-fold-btn { width: 100%; border: none; background: transparent; padding: 13px 16px; display: flex; align-items: center; gap: 10px; text-align: left; cursor: pointer; font-size: 15px; font-weight: 600; color: var(--ftx-ink); }
          .ftx-fold-btn:hover { background: var(--ftx-sec-hover); }
          .ftx-fold-meta { margin-left: auto; font-size: 13px; font-weight: 400; color: var(--ftx-mut); text-align: right; }
          .ftx-fold-body { padding: 12px 16px 16px; border-top: 1px solid var(--ftx-line-in); display: flex; flex-direction: column; gap: 12px; }
          .ftx-chain-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 10px; }
          .ftx-chain-cell { padding: 12px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-line); background: var(--ftx-card-sub); display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere; }
          .ftx-chain-cell.ok { border-color: var(--ftx-ok-line); background: var(--ftx-ok-bg); }
          .ftx-chain-cell.danger { border-color: var(--ftx-p0-line); background: var(--ftx-p0-bg); }
          .ftx-chain-cell.warn { border-color: var(--ftx-p1-line); background: var(--ftx-p1-bg); }
          .ftx-stage3-panel { border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; background: var(--ftx-card); display: flex; flex-direction: column; gap: 12px; }
          .ftx-stage3-cand { border: 1px solid var(--ftx-p1-line); border-radius: var(--ftx-r-ctrl); padding: 10px 12px; background: var(--ftx-p1-bg); display: flex; flex-direction: column; gap: 6px; }
          .ftx-tbl { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
          .ftx-tbl th { font-size: 12px; color: var(--ftx-mut); padding: 8px; font-weight: 600; border-bottom: 1px solid var(--ftx-line); text-align: right; white-space: nowrap; }
          .ftx-tbl th:first-child, .ftx-tbl td:first-child { text-align: left; padding-left: 0; }
          .ftx-tbl td { padding: 9px 8px; border-bottom: 1px solid var(--ftx-line-in); text-align: right; white-space: nowrap; vertical-align: middle; }
          .ftx-tbl td:last-child, .ftx-tbl th:last-child { padding-right: 0; }
          .ftx-tbl tr:last-child td { border-bottom: none; }
          .ftx-drop { margin-top: 12px; border: 1px dashed var(--ftx-drop-line); border-radius: var(--ftx-r-card); background: var(--ftx-card-sub); padding: 24px 18px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; transition: border-color 0.16s ease-out, background-color 0.16s ease-out; }
          .ftx-drop.is-drag { border-color: var(--ftx-ink); background: var(--ftx-sec-hover); }
          .ftx-tip { padding: 10px 14px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-card-sub); border: 1px solid var(--ftx-line-in); display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ftx-ink); flex-wrap: wrap; }
          .ftx-chk-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px 16px; font-size: 13px; color: var(--ftx-mut); }
          .ftx-chk-list span { display: inline-flex; align-items: center; gap: 7px; }
          .ftx-chk-list i { width: 5px; height: 5px; border-radius: var(--ftx-r-pill); background: var(--ftx-weak); flex: none; display: inline-block; }
          .ftx-done { text-align: center; padding: 28px 20px; align-items: center; gap: 10px; }
          .ftx-done-circle { width: 52px; height: 52px; border-radius: var(--ftx-r-pill); background: var(--ftx-ok-bg); color: var(--ftx-ok); display: grid; place-items: center; }
          .ftx-done-circle path { stroke-dasharray: 40; stroke-dashoffset: 0; animation: ftxCheck 0.36s ease-out; }
          @keyframes ftxCheck { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
          .ftx-yr { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 5px; width: 100%; max-width: 420px; margin-top: 6px; }
          .ftx-yr-cell { font-size: 12px; line-height: 26px; border-radius: var(--ftx-r-ctrl); background: var(--ftx-ok-cell-bg); color: var(--ftx-ok-cell-fg); font-weight: 600; font-variant-numeric: tabular-nums; transition: transform 0.28s ease-out; }
          .ftx-yr-cell.wait { background: var(--ftx-track); color: var(--ftx-weak); }
          .ftx-yr-cell.lit { box-shadow: 0 0 0 2px var(--ftx-ok-line); transform: scale(1.05); }
          .ftx-input { height: 34px; padding: 0 10px; border-radius: var(--ftx-r-ctrl); border: 1px solid var(--ftx-btn-line); background: var(--ftx-card); color: var(--ftx-ink); font-size: 13px; font-variant-numeric: tabular-nums; outline: none; max-width: 100%; min-width: 0; }
          .ftx-input:focus { border-color: var(--ftx-focus); }
          .ftx-menu { position: absolute; top: calc(100% + 6px); right: 0; z-index: 40; min-width: 228px; background: var(--ftx-card); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); box-shadow: var(--ftx-shadow-pop); padding: 6px; display: flex; flex-direction: column; gap: 2px; }
          .ftx-menu-item { border: none; background: transparent; text-align: left; padding: 8px 10px; border-radius: var(--ftx-r-ctrl); font-size: 13px; color: var(--ftx-ink); cursor: pointer; display: flex; justify-content: space-between; align-items: center; }
          .ftx-menu-item:hover:not(:disabled) { background: var(--ftx-sec-hover); }
          .ftx-menu-item:disabled { opacity: 0.48; cursor: not-allowed; }
          .ftx-menu-chk { padding: 8px 10px; border-top: 1px solid var(--ftx-line-in); margin-top: 4px; font-size: 12px; color: var(--ftx-mut); display: flex; align-items: center; gap: 7px; cursor: pointer; }
          .ftx-nav-btn { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 6px; text-align: left; padding: 8px 10px; border: none; border-radius: var(--ftx-r-ctrl); background: transparent; color: var(--ftx-ink); font-size: 13px; font-weight: 500; cursor: pointer; transition: background-color 0.14s ease-out; }
          .ftx-nav-btn:hover { background: var(--ftx-sec-hover); }
          .ftx-nav-btn.is-active { background: var(--ftx-pri-bg); color: var(--ftx-pri-fg); font-weight: 600; }
          .ftx-calc-compare { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 185px), 1fr)); gap: 10px; }
          .ftx-juris-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 12px; }
          .ftx-juris-card { background: var(--ftx-card-sub); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
          .ftx-juris-card.danger { border-color: var(--ftx-p0-line); background: var(--ftx-p0-bg); }
          .ftx-juris-card.ok { border-color: var(--ftx-ok-line); }
          .ftx-lower { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 12px; width: 100%; }
          .ftx-hist-text { min-width: 0; overflow-wrap: anywhere; }
          .ftx-drawer-backdrop { position: fixed; inset: 0; background: rgba(17, 24, 39, 0.30); z-index: 9998; display: flex; justify-content: flex-end; }
          .ftx-drawer { width: min(100%, 420px); height: 100%; background: var(--ftx-card); color: var(--ftx-ink); border-left: 1px solid var(--ftx-line); box-shadow: var(--ftx-shadow-pop); padding: 20px; display: flex; flex-direction: column; gap: 12px; overflow-y: auto; z-index: 9999; }
          .ftx-drawer-hit { background: var(--ftx-card-sub); border: 1px solid var(--ftx-line); border-radius: var(--ftx-r-card); padding: 12px 14px; display: flex; flex-direction: column; gap: 6px; }
          .ftx-kv { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--ftx-line-in); font-size: 13px; }
          .ftx-kv > span:first-child { color: var(--ftx-mut); flex-shrink: 0; }
          .ftx-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; font-size: 12px; color: var(--ftx-mut); padding-top: 2px; }
          @container ftx (max-width: 920px) { .ftx-reimport-btn { display: none; } .ftx-chip { padding: 0 8px; } .ftx-chip > span { max-width: 128px; } }
          @container ftx (max-width: 760px) { .ftx-kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
          @container ftx (max-width: 560px) { .ftx-two { grid-template-columns: 1fr; } .ftx-chk-list { grid-template-columns: 1fr; } .ftx-risk-row { grid-template-columns: 80px minmax(0, 1fr) auto; } }
          @media (prefers-reduced-motion: reduce) { .ftx-root *, .ftx-root *::before, .ftx-root *::after { animation: none !important; transition: none !important; } }
        `

    function retainStyles() {
      if (typeof document === 'undefined') return
      const id = 'dsh-fintax-styles'
      let el = document.getElementById(id)
      if (!el) {
        el = document.createElement('style')
        el.id = id
        el.textContent = FTX_CSS
        document.head.appendChild(el)
      }
      el.dataset.ftxUsers = String(Number(el.dataset.ftxUsers || 0) + 1)
      return () => {
        const remaining = Number(el.dataset.ftxUsers) - 1
        if (remaining <= 0) el.remove()
        else el.dataset.ftxUsers = String(remaining)
      }
    }

    // ── module: src/client/api.js ──
    // API transport, request deduplication hook, file encoders, and passive dsh-market Update API v1 probe.

    function useLatestRequest() {
      const state = useRef({ version: 0, controller: null })
      const invalidate = useCallback(() => {
        state.current.version++
        state.current.controller?.abort()
        state.current.controller = null
      }, [])
      useEffect(() => invalidate, [invalidate])
      const start = useCallback(() => {
        invalidate()
        const version = state.current.version
        const controller = new AbortController()
        state.current.controller = controller
        return {
          signal: controller.signal,
          isCurrent: () => state.current.version === version,
        }
      }, [invalidate])
      return [start, invalidate]
    }

    const API_BASE = (() => {
      try { return new URL('api/fintax', document.baseURI).pathname } catch { return '/api/fintax' }
    })()

    // 仅保存在客户端工作台闭包内存中的 128-bit 会话随机标识与服务端 HMAC 会话断言（严禁写入 localStorage / Cookie）
    const CLIENT_SESSION_ID = (() => {
      try {
        const bytes = new Uint8Array(16)
        if (typeof globalThis !== 'undefined' && globalThis.crypto && typeof globalThis.crypto.getRandomValues === 'function') {
          globalThis.crypto.getRandomValues(bytes)
          return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
        }
      } catch { /* fallback for non-WebCrypto VM test sandboxes */ }
      let hex = ''
      for (let i = 0; i < 4; i++) {
        const chunk = ((Math.random() * 0xffffffff) >>> 0) ^ (((Date.now() + i * 0x9e3779b9) & 0xffffffff) >>> 0)
        hex += (chunk >>> 0).toString(16).padStart(8, '0')
      }
      return hex
    })()
    let sessionAssertion = ''
    let localApiTransport = null

    function setLocalApiTransport(fn) {
      localApiTransport = typeof fn === 'function' ? fn : null
    }

    async function callApi(path, options = {}) {
      const { timeout = 25000, signal, ...rest } = options
      if (localApiTransport) {
        signal?.throwIfAborted()
        return await localApiTransport(path, { timeout, signal, ...rest })
      }
      const ctrl = new AbortController()
      const abort = () => ctrl.abort()
      signal?.throwIfAborted()
      signal?.addEventListener('abort', abort, { once: true })
      const timer = setTimeout(() => ctrl.abort(), timeout)
      try {
        const res = await fetch(`${API_BASE}${path}`, {
          ...rest,
          headers: {
            'content-type': 'application/json',
            'x-fintax-client-session': CLIENT_SESSION_ID,
            ...(sessionAssertion ? { 'x-fintax-session-assertion': sessionAssertion } : {}),
            ...(rest.headers || {}),
          },
          redirect: 'error',
          signal: ctrl.signal,
        })
        try {
          const nextAssertion = res?.headers?.get?.('x-fintax-session-assertion')
          if (typeof nextAssertion === 'string' && nextAssertion.trim()) {
            sessionAssertion = nextAssertion.trim()
          }
        } catch { /* ignore mock Response without headers */ }
        const txt = await res.text()
        let json = {}
        try { json = txt ? JSON.parse(txt) : {} } catch { throw new Error(`服务响应格式无效（HTTP ${res.status}）`) }
        if (!res.ok) {
          const apiErr = new Error(json?.message || json?.error || `HTTP ${res.status}`)
          apiErr.status = res.status
          apiErr.data = json
          throw apiErr
        }
        return json
      } finally {
        clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
      }
    }

    // 账单内容指纹（53 位散列，非加密用途）：只用于区分两批账单，本地存储中不含账单明细。
    function contentFingerprint(files) {
      let a = 0xdeadbeef
      let b = 0x41c6ce57
      for (const { dataBase64 } of files) {
        for (let i = 0; i <= dataBase64.length; i++) {
          const c = i < dataBase64.length ? dataBase64.charCodeAt(i) : 10 // 以换行分隔文件
          a = Math.imul(a ^ c, 2654435761)
          b = Math.imul(b ^ c, 1597334677)
        }
      }
      a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
      b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
      return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
    }

    function fileToBase64(file, signal) {
      return new Promise((resolve, reject) => {
        signal.throwIfAborted()
        const reader = new FileReader()
        const abort = () => reader.abort()
        signal.addEventListener('abort', abort, { once: true })
        reader.onloadend = () => signal.removeEventListener('abort', abort)
        reader.onload = () => {
          const raw = String(reader.result || '')
          const idx = raw.indexOf(',')
          resolve(idx >= 0 ? raw.slice(idx + 1) : raw)
        }
        reader.onabort = () => reject(signal.reason || new Error('读取已取消'))
        reader.onerror = () => reject(new Error('读取账单文件失败'))
        reader.readAsDataURL(file)
      })
    }

    function readTextFile(file, signal) {
      return new Promise((resolve, reject) => {
        if (typeof file?.text === 'function') {
          file.text().then(resolve, reject)
          return
        }
        if (signal?.aborted) {
          reject(signal.reason || new Error('读取已取消'))
          return
        }
        const reader = new FileReader()
        const abort = () => reader.abort()
        signal?.addEventListener('abort', abort, { once: true })
        reader.onloadend = () => signal?.removeEventListener('abort', abort)
        reader.onload = () => resolve(String(reader.result || ''))
        reader.onabort = () => reject(signal?.reason || new Error('读取已取消'))
        reader.onerror = () => reject(new Error('读取备份文件失败'))
        if (typeof reader.readAsText === 'function') reader.readAsText(file)
        else reader.readAsDataURL(file)
      })
    }

    function numericFxRates(draft) {
      const rates = {}
      for (const [currency, value] of Object.entries(draft || {})) {
        const raw = String(value).trim()
        const amount = Number(raw)
        if (raw && Number.isFinite(amount) && amount > 0) rates[currency] = raw
      }
      return rates
    }

    function money(value) {
      return value == null ? '—' : `¥${Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}`
    }

    function getNextFilingDeadline(preferredDate) {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const parseIso = (str) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || '').trim())
        if (!m) return null
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
        return Number.isNaN(d.getTime()) ? null : d
      }
      let target = parseIso(preferredDate)
      if (!target || target < today) {
        const thisJan31 = new Date(now.getFullYear(), 0, 31)
        target = today <= thisJan31 ? thisJan31 : new Date(now.getFullYear() + 1, 0, 31)
      }
      const y = target.getFullYear()
      const mo = String(target.getMonth() + 1).padStart(2, '0')
      const dy = String(target.getDate()).padStart(2, '0')
      const daysLeft = Math.max(0, Math.round((target - today) / 86400000))
      return { dateStr: `${y}-${mo}-${dy}`, daysLeft }
    }

    function downloadText(content, filename, mime) {
      if (typeof Blob === 'undefined' || typeof URL?.createObjectURL !== 'function' || typeof document === 'undefined') return
      const blob = new Blob([content], { type: mime })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body?.appendChild?.(a)
      a.click?.()
      document.body?.removeChild?.(a)
      setTimeout(() => URL.revokeObjectURL(url), 1500)
    }

    function compareSemver(a, b) {
      const pa = String(a || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
      const pb = String(b || '').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0)
      for (let i = 0; i < 3; i++) {
        if ((pa[i] || 0) > (pb[i] || 0)) return 1
        if ((pa[i] || 0) < (pb[i] || 0)) return -1
      }
      return 0
    }

    const SEMVER_RE = /^v?\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

    /**
     * Passive, read-only probe against dsh-market Update API v1.
     * Validates explicit protocol fields (capabilities object, non-empty version/apiVersion, or catalog list)
     * so an empty `{}` or non-market JSON response is never misclassified as supported/up-to-date.
     */
    async function probeMarketUpdate(currentVersion, signal) {
      if (localApiTransport) return null
      const ctrl = new AbortController()
      const abort = () => ctrl.abort()
      if (signal?.aborted) return null
      signal?.addEventListener('abort', abort, { once: true })
      const timer = setTimeout(() => ctrl.abort(), 3500)
      try {
        let url = '/dsh-market/api/v1/capabilities'
        try { url = new URL('/dsh-market/api/v1/capabilities', document.baseURI).pathname } catch { /* fallback */ }
        const res = await fetch(url, { method: 'GET', redirect: 'error', signal: ctrl.signal })
        if (!res.ok) return null
        const data = await res.json()
        if (!data || typeof data !== 'object' || Array.isArray(data)) return null
        const hasCapabilitiesObj = Boolean(data.capabilities && typeof data.capabilities === 'object' && !Array.isArray(data.capabilities))
        const hasProtocolVersion = (typeof data.version === 'string' && data.version.trim().length > 0) ||
          (typeof data.apiVersion === 'string' && data.apiVersion.trim().length > 0)
        const hasCatalog = Array.isArray(data.plugins) || Array.isArray(data.updates) ||
          Boolean(data.packages && typeof data.packages === 'object' && !Array.isArray(data.packages))
        if (!hasCapabilitiesObj && !hasProtocolVersion && !hasCatalog) return null
        const plugins = Array.isArray(data.plugins) ? data.plugins : Array.isArray(data.updates) ? data.updates : []
        const match = plugins.find((p) => p?.id === 'dsh-fintax' || p?.name === 'dsh-fintax') || data.packages?.['dsh-fintax'] || null
        const rawLatest = match?.latestVersion || match?.version || (typeof data.latestVersion === 'string' ? data.latestVersion : null)
        const latestVersion = typeof rawLatest === 'string' && SEMVER_RE.test(rawLatest.trim()) ? rawLatest.trim().replace(/^v/i, '') : null
        const hasUpdate = Boolean(latestVersion && compareSemver(latestVersion, currentVersion) > 0)
        return {
          supported: true,
          latestVersion,
          versionChecked: Boolean(latestVersion),
          hasUpdate,
          notes: typeof match?.summary === 'string' ? match.summary : (typeof match?.releaseNotes === 'string' ? match.releaseNotes : ''),
        }
      } catch {
        return null
      } finally {
        clearTimeout(timer)
        signal?.removeEventListener('abort', abort)
      }
    }

    // ── module: src/client/components.js ──
    // Reusable vector icons (16px, stroke 1.75), confidence badges, threshold meter, drawers, and fail-closed CoverageDetails.


    function FinTaxMark({ size = 16 }) {
      return h(
        'svg',
        { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round' },
        h('rect', { x: 3.5, y: 4, width: 17, height: 16, rx: 2 }),
        h('path', { d: 'm6.8 14 3.7-3.5 3 2 4-5M7 17h10' }),
      )
    }

    function Icon({ kind, size = 16 }) {
      const p = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }, 'aria-hidden': 'true' }
      if (kind === 'book') return h('svg', p, h('path', { d: 'M3.5 4.5c3.4-1.1 6.1-.4 8.5 1.3 2.6-1.7 5-2.3 8.5-1.3v14c-2.9-.8-5.7-.5-8.5 1.4-2.8-1.9-5.6-2.2-8.5-1.4zM12 6v14' }))
      if (kind === 'upload') return h('svg', p, h('path', { d: 'M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3' }))
      if (kind === 'download') return h('svg', p, h('path', { d: 'M12 4v11m-4.5-4.5L12 15l4.5-4.5M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2' }))
      if (kind === 'arrow') return h('svg', p, h('path', { d: 'M4 12h16m-6-6 6 6-6 6' }))
      if (kind === 'chevDown') return h('svg', p, h('path', { d: 'M6 9l6 6 6-6' }))
      if (kind === 'chevRight') return h('svg', p, h('path', { d: 'M9 6l6 6-6 6' }))
      if (kind === 'edit') return h('svg', p, h('path', { d: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z' }))
      if (kind === 'alert') return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 8v4M12 16h.01' }))
      if (kind === 'globe') return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18' }))
      if (kind === 'refresh') return h('svg', p, h('path', { d: 'M20 11a8 8 0 1 0-2 5.3M20 4v7h-7' }))
      if (kind === 'check') return h('svg', p, h('path', { d: 'm5 12.5 4.5 4.5L19 7.5' }))
      if (kind === 'search') return h('svg', p, h('circle', { cx: 11, cy: 11, r: 7 }), h('path', { d: 'm20 20-3.8-3.8' }))
      if (kind === 'calendar') return h('svg', p, h('rect', { x: 3.5, y: 5, width: 17, height: 15, rx: 2 }), h('path', { d: 'M8 3v4m8-4v4M3.5 10h17' }))
      if (kind === 'close') return h('svg', p, h('path', { d: 'M6 6l12 12M18 6 6 18' }))
      return h('svg', p, h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'M12 8v4l2.5 2' }))
    }

    function ConfidenceBadge({ kind, isZh = true }) {
      const dotProps = { width: 8, height: 8, viewBox: '0 0 8 8', 'aria-hidden': 'true', style: { flexShrink: 0 } }
      if (kind === 'sure') {
        return h('span', { className: 'ftx-badge sure' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.4, fill: 'currentColor' })), isZh ? '确定' : 'Verified')
      }
      if (kind === 'est') {
        return h('span', { className: 'ftx-badge est' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1.2 }), h('path', { d: 'M4 0.9a3.1 3.1 0 0 0 0 6.2z', fill: 'currentColor' })), isZh ? '估算' : 'Estimated')
      }
      return h('span', { className: 'ftx-badge ref' }, h('svg', dotProps, h('circle', { cx: 4, cy: 4, r: 3.1, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 })), isZh ? '参考' : 'Reference')
    }

    function ThresholdMeter({ label, badgeKind, mainText, subText, pct, warnPct = 80, noteText, isWarn = false, isZh = true }) {
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0))
      const barColor = isWarn || clamped >= warnPct ? 'var(--ftx-p1-bar)' : badgeKind === 'est' ? 'var(--ftx-ink)' : 'var(--ftx-ok-bar)'
      return h(
        'div',
        { className: 'ftx-thr-block' },
        h('div', { className: 'ftx-thr-top' }, h('span', null, label), h(ConfidenceBadge, { kind: badgeKind, isZh })),
        h('div', { className: 'ftx-thr-big' }, mainText, subText && h('span', null, subText)),
        h(
          'div',
          { className: 'ftx-thr-track', role: 'progressbar', 'aria-valuenow': pct == null ? undefined : Math.round(clamped), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': `${label} ${pct == null ? mainText : `${clamped.toFixed(1)}%`}` },
          h('div', { className: 'ftx-thr-fill', style: { width: clamped > 0 ? `${Math.max(clamped, 1.5)}%` : '0%', background: barColor } }),
          warnPct > 0 && warnPct < 100 && h('div', { className: 'ftx-thr-mark', style: { left: `${warnPct}%` } }),
        ),
        noteText && h('div', { style: { fontSize: 13, color: isWarn || clamped >= warnPct ? 'var(--ftx-p1-fg)' : 'var(--ftx-mut)', fontWeight: isWarn || clamped >= warnPct ? 600 : 400 } }, noteText),
      )
    }

    function SideDrawer({ open, title, onClose, closeLabel = '关闭', children }) {
      useEffect(() => {
        if (!open || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return undefined
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener?.('keydown', onKey)
      }, [open, onClose])
      if (!open) return null
      return h(
        'div',
        { className: 'ftx-drawer-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, onClick: (e) => { if (e.target === e.currentTarget) onClose() } },
        h(
          'aside',
          { className: 'ftx-drawer' },
          h(
            'div',
            { className: 'ftx-card-hd', style: { borderBottom: '1px solid var(--ftx-line-in)', paddingBottom: 10 } },
            h('h3', { style: { fontSize: 16, fontWeight: 700 } }, title),
            h('button', { type: 'button', className: 'ftx-btn-sm', onClick: onClose, 'aria-label': closeLabel }, h(Icon, { kind: 'close', size: 14 }), closeLabel),
          ),
          children,
        ),
      )
    }

    function CoverageDetails({ coverage }) {
      const index = (value) => Number.isSafeInteger(value) && value > 0
      const lines = []
      for (const file of coverage?.files || []) {
        if (file.status === 'parsed' || !index(file.fileIndex)) continue
        const diagnostics = file.diagnostics?.length ? file.diagnostics : [{ code: file.code }]
        for (const detail of diagnostics) {
          const location = [
            `第 ${file.fileIndex} 份账单`,
            index(detail.entryIndex) && `ZIP 条目 ${detail.entryIndex}`,
            index(detail.sheetIndex) && `工作表 ${detail.sheetIndex}`,
          ].filter(Boolean).join(' / ')
          const candidates = (detail.candidates || []).filter(
            (name) => ADAPTERS.includes(name) || WALLET_ADAPTERS.includes(name) || BANK_ADAPTERS.includes(name),
          )
          const rows = (detail.candidateRows || []).map((row) => (typeof row === 'number' ? row : row?.row)).filter(index)
          const label = DIAGNOSTIC_LABELS.get(detail.code) || '解析待核'
          lines.push(`${location} · ${label}${candidates.length ? `（${candidates.join('、')}）` : ''}${rows.length ? ` · 待核行 ${rows.join('、')}` : ''}`)
        }
      }
      if (!lines.length) return null
      return h(
        'details',
        { className: 'ftx-hist-text', style: { fontSize: 13, color: 'var(--ftx-p1-fg)' } },
        h('summary', { style: { cursor: 'pointer', fontWeight: 600 } }, `详情（${lines.length} 处未完整识别位置）`),
        h(
          'ul',
          { style: { margin: '6px 0 0', paddingInlineStart: 20, maxHeight: 160, overflowY: 'auto' } },
          ...lines.map((line, i) => h('li', { key: i }, line)),
        ),
      )
    }

    // ── module: src/client/calc_specs_base.js ──
    // Core 11 deterministic tax calculator scenario specs (baseline).

    const BASE_CALC_SCENARIOS = [
      {
        code: 'platform_tax_reconcile', group: 'audit', zh: '平台报送四层口径桥接', en: '4-Layer Platform Tax Bridge',
        imaKeywords: ['810号令', '四层口径', '平台报送', '总额法'],
        fields: [
          { key: 'reportedGrossRevenue', label: '平台报送总额或账单参考毛额（元）', def: '6000000' },
          { key: 'reportedGrossSource', label: '报送金额来源', type: 'select', def: 'platform', options: [{ value: 'platform', label: '平台实际报送数据' }, { value: 'statement_reference', label: '根据账单推算的参考额' }] },
          { key: 'refunds', label: '当期客户退款（元）', def: '450000' },
          { key: 'accountingRevenue', label: '会计确认收入（元，可选）', def: '' },
          { key: 'declaredVatSales', label: '增值税与出口已申报销售额（元，可选）', def: '4200000' },
          { key: 'citTaxableIncome', label: '企业所得税应纳税所得额（元，可选）', def: '' },
          { key: 'marketplaceWithheldTax', label: '商城代扣境外流转税（元）', def: '350000' },
          { key: 'cutoffAndFxDiff', label: '跨期与汇率折算差（正调减/负调增）', def: '400000' },
          { key: 'platformFees', label: '平台佣金与履约费（元）', def: '600000' },
          { key: 'actualPayout', label: '平台放款净额（元，可选）', def: '' },
        ],
        advancedFields: [
          { key: 'subsidies', label: '平台出资补贴/赔付（元）', def: '0' },
          { key: 'refundReversal', label: '客户退款冲回（元）', def: '0' },
          { key: 'platformFeeRebate', label: '平台手续费返还（元）', def: '0' },
          { key: 'subsidyReversal', label: '平台补贴/赔付冲回（元）', def: '0' },
          { key: 'subsidiesIncludedInGross', label: '上述毛额已含本次填写的补贴', type: 'bool', def: false },
          { key: 'withheldTaxIncludedInGross', label: '上述毛额已含本次填写的境外代扣税', type: 'confirmation', def: '' },
          { key: 'selfRemitTaxNet', label: '非代扣待自申报税净额（元）', def: '0' },
          { key: 'reserveChange', label: '准备金净变动（+冻结/-释放）', def: '0' },
          { key: 'principalRole', label: '会计主体责任角色', type: 'select', def: 'principal', options: [{ value: 'principal', label: '主要责任人（总额法）' }, { value: 'agent', label: '代理人（净额法）' }] },
        ],
      },
      {
        code: 'vat_taxpayer_threshold', group: 'audit', zh: '500 万一般纳税人临界拐点', en: '5M General Taxpayer Cliff',
        desc: '核对年应征增值税销售额、一般纳税人登记与小规模月／季起征点，并试算进项抵扣的临界成本。',
        imaKeywords: ['一般纳税人', '500万', '小规模起征点', '增值税法'],
        fields: [
          { key: 'rolling12mTaxableSales', label: '近12个月累计应税销售额（元）', def: '4400000' },
          { key: 'projectedAnnualGrossSales', label: '预计未来年含税营收（元）', def: '4800000' },
          { key: 'deductibleCostRatio', label: '可获专票含税成本占比（如 0.70）', def: '0.70' },
          { key: 'hasExportRebateDemand', label: '是否有专票出口退税需求', type: 'bool', def: true },
          { key: 'taxPeriod', label: '小规模纳税期限（可选）', type: 'select', def: '', options: [{ value: '', label: '请选择计税期间' }, { value: 'month', label: '按月（起征点 10 万元）' }, { value: 'quarter', label: '按季（起征点 30 万元）' }] },
          { key: 'periodTaxableSales', label: '当月／当季不含税销售额（元）', def: '' },
        ],
        advancedFields: [
          { key: 'inputVatRate', label: '取得进项专票税率（默认 0.13）', def: '0.13' },
          { key: 'generalOutputRate', label: '一般纳税人销项税率（默认 0.13）', def: '0.13' },
          { key: 'smallScaleRate', label: '小规模征收率（默认 0.01）', def: '0.01' },
          { key: 'periodWaivedSales', label: '放弃起征点免税的不含税销售额（元）', def: '0' },
        ],
      },
      {
        code: 'cbec_assessed_cit', group: 'audit', zh: '综试区 4% 核定与小型微利', en: 'CBEC Assessed CIT & Small-Profit Relief',
        desc: '4% 核定适用于经主管税务机关鉴定的综试区零售出口。小型微利按同一主体的年度应纳税所得额、人数、资产和行业核验，5% 实际税负政策至 2027-12-31。',
        imaKeywords: ['综试区', '4%核定', '小型微利', '300万'],
        fields: [
          { key: 'revenue', label: '该主体本纳税年度可准确核算的收入总额（元）', def: '' },
          { key: 'assessedQualificationConfirmed', label: '主管税务机关已鉴定适用综试区零售出口核定', type: 'confirmation', def: '' },
          { key: 'taxableIncomeRate', label: '核定应税所得率（默认 0.04）', def: '0.04' },
          { key: 'taxYear', label: '纳税年度', type: 'select', def: '2026', options: [{ value: '2026', label: '2026 年度（小微 5% 优惠有效）' }, { value: '2027', label: '2027 年度（小微 5% 优惠末年，至 2027-12-31）' }, { value: '2028', label: '2028 年度（须核对政策续期）' }] },
          { key: 'annualTaxableIncome', label: '主体年度应纳税所得额（元，≤300 万）', def: '' },
          { key: 'annualAverageEmployees', label: '全年季度平均从业人数（≤300）', def: '' },
          { key: 'annualAverageAssets', label: '全年季度平均资产总额（元，≤5,000 万）', def: '' },
          { key: 'nonRestrictedIndustry', label: '从事国家非限制和禁止行业', type: 'confirmation', def: '' },
        ],
        advancedFields: [
          { key: 'citRate', label: '法定企业所得税率（默认 0.25）', def: '0.25' },
          { key: 'marginalTaxableIncomeRate', label: '新增收入适用边际所得率（可选，默认沿用核定所得率）', def: '' },
          { key: 'assumeMarginalRateSameAsAssessed', label: '允许沿用核定所得率推算 300 万临界收入空间', type: 'bool', def: true },
          { key: 'smallLowProfit', label: '已按同一主体确认全部小型微利条件（可选）', type: 'confirmation', def: '' },
        ],
      },
      {
        code: 'export_invoice_breakeven', group: 'export', zh: '供应商开票加点毛利临界', en: 'Invoice Markup Breakeven g*',
        desc: '对比加税点拿专票走免退税 vs 综试区合规无票免税，算出盈亏临界点 g* 与税后净利。',
        imaKeywords: ['开票加点', '无票免税', '免退税'],
        fields: [
          { key: 'barePurchaseAmount', label: '无票裸采成本（元）', def: '1000000' },
          { key: 'supplierMarkupRate', label: '供应商开票加点率（如 0.08）', def: '0.08' },
          { key: 'vatRate', label: '专票增值税率（如 0.13）', def: '0.13' },
          { key: 'rebateRate', label: '出口退税率（如 0.13 或 0.09）', def: '0.13' },
          { key: 'exportRevenue', label: '预计出口营收（元，可选）', def: '1500000' },
        ],
        advancedFields: [
          { key: 'otherDeductibleExpenses', label: '其他有票可扣成本费用（元）', def: '0' },
          { key: 'invoicedCitRate', label: '查账征收所得税率（默认 0.05）', def: '0.05' },
          { key: 'noInvoiceRevenueCitRate', label: '无票核定综合所得税率（默认 0.002）', def: '0.002' },
        ],
      },
      {
        code: 'cbec_return_duty_exempt', group: 'export', zh: '2026 第16号退运免税测算', en: '2026 #16 Return Duty Exemption',
        desc: '核验 2026–2027 年申报的跨境电商出口批次，按原状非食品、滞销或退货、六个月期限和出口退税证明判断专项资格。',
        imaKeywords: ['退运免税', '2026年第16号', '9610', '9810'],
        fields: [
          { key: 'customsCode', label: '原出口海关监管代码', type: 'select', def: '', options: [
            { value: '', label: '请选择监管代码' },
            { value: '9610', label: '9610（跨境直邮出口）' }, { value: '9710', label: '9710（跨境B2B直接出口）' },
            { value: '9810', label: '9810（跨境出口海外仓）' }, { value: '1210', label: '1210（特殊监管区域出口）' },
            { value: '0110', label: '0110（一般贸易）' }, { value: '1039', label: '1039（市场采购）' },
          ] },
          { key: 'exportValueCny', label: '退运商品原出口货值（元）', def: '300000' },
          { key: 'exportDate', label: '原出口申报日期', type: 'date', def: '' },
          { key: 'returnDate', label: '退运进境日期', type: 'date', def: '' },
          { key: 'zoneExitDate', label: '1210 出区离境日期', type: 'date', def: '', customsCode: '1210' },
          { key: 'returnedOutsideZone', label: '1210 退回境内区外', type: 'confirmation', def: '', customsCode: '1210' },
          { key: 'returnReason', label: '退运原因', type: 'select', def: '', options: [{ value: '', label: '请选择退运原因' }, { value: 'unsold', label: '滞销' }, { value: 'customer_return', label: '退货' }, { value: 'other', label: '其他' }] },
          { key: 'inOriginalCondition', label: '是否原状退运进境', type: 'confirmation', def: '' },
          { key: 'isFood', label: '是否为食品类商品', type: 'confirmation', def: '' },
          { key: 'refundedExportTax', label: '原出口已退税额（元，未退填 0）', def: '' },
          { key: 'exportRefundRepaid', label: '已退出口税款已缴回', type: 'confirmation', def: '' },
          { key: 'hasTaxCertificate', label: '已取得《出口货物已补税/未退税证明》', type: 'confirmation', def: '' },
        ],
        advancedFields: [
          { key: 'departureDate', label: '实际出口离境日期（与申报日不同时填写，1210 除外）', type: 'date', def: '', excludeCustomsCode: '1210' },
          { key: 'tariffRate', label: '测算用进口关税率（默认 0.10）', def: '0.10' },
          { key: 'importVatRate', label: '测算用进口增值税率（默认 0.13）', def: '0.13' },
          { key: 'consumptionTaxRate', label: '进口消费税率（默认 0）', def: '0' },
        ],
      },
      {
        code: 'export_rebate_manufacturer', group: 'export', zh: '生产企业“免、抵、退”税', en: 'Manufacturer Exempt-Credit-Refund',
        desc: '工贸一体/工厂卖家出口自产货物五步法精算：应退税额、免抵税额（含城建附加税预警）与留抵结转。',
        imaKeywords: ['免抵退', '生产企业出口退税'],
        fields: [
          { key: 'exportFobCny', label: '当期出口离岸价 FOB（元）', def: '2000000' },
          { key: 'totalInputVat', label: '当期全部可抵扣进项税（元）', def: '220000' },
          { key: 'vatRate', label: '出口适用征税率（如 0.13）', def: '0.13' },
          { key: 'rebateRate', label: '商品出口退税率（如 0.13）', def: '0.13' },
          { key: 'domesticOutputVat', label: '当期内销销项税额（元）', def: '40000' },
        ],
        advancedFields: [
          { key: 'dutyFreeMaterialsCny', label: '海关核销免税购进料件价（元）', def: '0' },
          { key: 'priorCreditCarryover', label: '上期期末留抵税额（元）', def: '0' },
        ],
      },
      {
        code: 'export_rebate_cancel_impact', group: 'export', zh: '退税取消与电池消费税双税冲击', en: 'Rebate Cancellation & Battery Excise Impact',
        desc: '对比保留原退税 vs 取消退税适用 2026#11 第七条视同内销征税（含 2026#20 电池消费税 2%→4% CMA 门禁、成品充电宝豁免及保毛利需涨价测算）。',
        imaKeywords: ['退税取消', '电池消费税', '2026年第11号', 'CMA'],
        fields: [
          { key: 'purchaseGrossCny', label: '含税采购金额（元，如 113）', def: '113' },
          { key: 'exportFobCny', label: '出口离岸价 FOB（元，如 135.60）', def: '135.60' },
          { key: 'exportDate', label: '报关单出口日期（必填，不填则待确认）', type: 'date', def: '' },
          { key: 'productCategory', label: '2026#2/#29/#20 适用分期品类（可选）', type: 'select', def: '', options: [{ value: '', label: '不限 / 默认通用' }, { value: 'battery_22', label: '22 项电池（2027-01-01 退税归零 / 2027-09-01 起 4%）' }, { value: 'nev_67', label: '67 项新能源汽车（2027-04-01 起 13%→9%）' }, { value: 'bamboo_ecig_24', label: '24 项竹木与电子烟具 8543400010（2027-04-01 取消）' }, { value: 'pv_general', label: '常规光伏电池（2027-04-01 起 2%，2028-04-01 起 4%）' }] },
          { key: 'policySimulation', label: '按政策模拟（没有实际出口日期时用，结果不是实际业务结果）', type: 'bool', def: false },
          { key: 'oldRebateRate', label: '原出口退税率（留空按品类默认：电池 0.06 / 光伏 0.09 / 新能源车 0.13）', def: '' },
          { key: 'newRebateRate', label: '调整后退税率（留空按出口日期分期）', def: '' },
          { key: 'isConsumptionTaxItem', label: '属 2026#20 列明应税电池/光伏电池', type: 'bool', def: false },
          { key: 'isFinishedPowerBank', label: '为成品充电宝（用电充电系统，不在电池消费税范围）', type: 'bool', def: false },
        ],
        advancedFields: [
          { key: 'vatRate', label: '增值税税率（默认 0.13）', def: '0.13' },
          { key: 'cancelAppliesDeemedDomesticVat', label: '退税归零按 2026#11 第七条视同内销征税', type: 'bool', def: true },
          { key: 'consumptionTaxRate', label: '消费税率（备齐国标+CMA过渡 0.02 / 法定 0.04）', def: '0.02' },
          { key: 'hasValidCmaReport', label: '首次申报减免前已备齐有效 CMA 附表覆盖报告', type: 'confirmation', def: '' },
          { key: 'meetsNationalStandard', label: '符合强制性国家标准要求（2026#20 减免前提）', type: 'confirmation', def: '' },
          { key: 'cmaScopeCovered', label: 'CMA 检测报告附表完整覆盖申报电池型号', type: 'confirmation', def: '' },
          { key: 'exportConsumptionTaxExempt', label: '调整后出口消费税退（免）税适用（2026#2/#29第三条）', type: 'bool', def: true },
          { key: 'oldConsumptionTaxExempt', label: '原口径下出口消费税退（免）税适用', type: 'bool', def: true },
          { key: 'purchasePriceIncludesConsumptionTax', label: '采购价已含生产环节消费税（外贸购进退消费税口径）', type: 'bool', def: false },
          { key: 'otherCostsCny', label: '其他物流/报关/佣金成本（元）', def: '0' },
        ],
      },
      {
        code: 'export_rebate', group: 'export', zh: '外贸企业出口免退税', en: 'Trading Export VAT Rebate',
        desc: '按专票不含税额与征退税率孰低规则精算应退税额及征退税率差转成本。',
        imaKeywords: ['外贸企业出口退税', '免退税'],
        fields: [
          { key: 'purchaseAmount', label: '进项专票不含税金额（元）', def: '500000' },
          { key: 'vatRate', label: '专票适用征税率（如 0.13）', def: '0.13' },
          { key: 'rebateRate', label: '商品出口退税率（如 0.09）', def: '0.09' },
        ],
      },
      {
        code: 'annual_bonus_iit', group: 'general', zh: '年终奖双轨比选与 6 盲区', en: 'Annual Bonus Dual-Track IIT',
        desc: '支持「单独计税 vs 并入综合所得」双向最优比选（留空综合所得则仅算单独计税），同步检测 6 档多发 1 元倒挂陷阱。',
        imaKeywords: ['年终奖', '单独计税', '个人所得税'],
        fields: [
          { key: 'bonus', label: '全年一次性奖金总额（元）', def: '36001' },
          { key: 'annualComprehensiveTaxableIncome', label: '不含奖金年综合所得应纳税所得额（元，可填负值/留空）', def: '' },
          { key: 'annualSalary', label: '或填年税前工资薪金（元，自动扣 6 万及下方项）', def: '' },
        ],
        advancedFields: [
          { key: 'basicDeduction', label: '年度基本减除费用（默认 60000）', def: '60000' },
          { key: 'socialInsurance', label: '全年三险一金个人缴纳（元）', def: '0' },
          { key: 'specialAdditionalDeduction', label: '全年专项附加扣除（元）', def: '0' },
          { key: 'otherDeductions', label: '其他依法扣除（元）', def: '0' },
        ],
      },
      {
        code: 'cross_border_import', group: 'general', zh: '跨境零售进口综合税', en: 'Cross-Border Retail Import Tax',
        desc: '限额内 0 关税 + 70% 折算与消费税组成计税价格反算，含单次 5000 / 年度 26000 预警。',
        imaKeywords: ['跨境零售进口', '综合税', '1210'],
        fields: [
          { key: 'price', label: '单笔完税价格（元）', def: '1200' },
          { key: 'vatRate', label: '增值税率（默认 0.13）', def: '0.13' },
          { key: 'consumptionTaxRate', label: '消费税率（如高档护肤品 0.15）', def: '0.15' },
          { key: 'annualUsed', label: '本年已用个人额度（元）', def: '0' },
        ],
        advancedFields: [
          { key: 'discount', label: '综合税折算比例（默认 0.70）', def: '0.7' },
          { key: 'singleLimit', label: '单次交易限值（默认 5000）', def: '5000' },
          { key: 'annualLimit', label: '年度个人限值（默认 26000）', def: '26000' },
        ],
      },
      {
        code: 'vat', group: 'general', zh: '增值税价税分离', en: 'VAT Split',
        desc: '对齐 2026《增值税法》口径的含税/不含税双向精确换算。',
        imaKeywords: ['增值税法', '价税分离'],
        fields: [
          { key: 'amount', label: '合同金额（元）', def: '1130000' },
          { key: 'rate', label: '适用税率（如 0.13 / 0.06 / 0.01）', def: '0.13' },
          { key: 'inclusive', label: '金额是否含税', type: 'bool', def: true },
        ],
      },
    ]

    // ── module: src/client/calc_specs.js ──
    // v0.9.0 new cross-border tariff & mixed procurement split specs (3 engines -> 14 total).


    const V9_CALC_SCENARIOS = [
      {
        code: 'eu_low_value_parcel',
        group: 'crossborder',
        isNew: true,
        currency: 'EUR',
        zh: '欧盟低值包裹 €3+€2 与 PID 反推售价',
        en: 'EU Low-Value Parcel (€3+€2 & PID Pricing)',
        desc: '按欧委会指引及欧盟公报 Reg (EU) 2026/2108 & 2026/2152 测算欧盟 ≤€150 低值包裹 €3/项临时关税（自 2026-07-01 适用）+ €2/项退货不退处理费（自 2026-11-01 适用，IOSS 均不代收；超 €150 B2C 远程销售改走常规从价关税但 €2 处理费仍照常适用），支持 PID 含税抽佣向上取分反推售价（含 €150 复核阻断）及「同篮混装直邮 vs 同篮按项拆包 vs 单税则 SKU 归并 vs 欧盟海外仓」对比。',
        enDesc: 'Models EU <=EUR 150 parcel EUR 3 per-item temporary duty (from 2026-07-01) + EUR 2 per-item non-refundable handling fee (from 2026-11-01, Reg (EU) 2026/2108 & 2026/2152, excluded from IOSS; B2C distance sales over EUR 150 switch to regular ad valorem duty while the EUR 2 handling fee still applies), cent-ceiled PID reverse pricing with EUR 150 re-check, and physical split vs single-HS bundle vs EU warehouse comparison.',
        fields: [
          { key: 'sellingPriceEur', label: '商品含税零售价（EUR）', enLabel: 'VAT-Inclusive Selling Price (EUR)', def: '35.7' },
          { key: 'vatRate', label: '目标国 VAT 税率（如德 0.19 / 法 0.20）', enLabel: 'EU VAT Rate (e.g. 0.19)', def: '0.19' },
          { key: 'hsLineCount', label: '包裹内不同申报项/税则项数（1~20）', enLabel: 'Distinct Declared / HS Items (1-20)', def: '2' },
          { key: 'purchaseCostEur', label: '采购成本（EUR）', enLabel: 'Purchase Cost (EUR)', def: '7' },
          { key: 'directShippingEur', label: '国际直邮运费（EUR）', enLabel: 'Direct Parcel Shipping (EUR)', def: '4' },
          { key: 'commissionRate', label: '平台抽佣率（如 0.15）', enLabel: 'Platform Commission Rate', def: '0.15' },
          { key: 'returnRate', label: '退货率（如 0.08，体现 €2×项数 退货不退）', enLabel: 'Return Rate (e.g. 0.08)', def: '0.08' },
          { key: 'targetMarginRate', label: '目标净利率（可选，用于反推最低含税售价）', enLabel: 'Target Net Margin Rate (optional)', def: '0.15' },
        ],
        advancedFields: [
          { key: 'commissionOnVatInclusive', label: '平台按含税零售价基数抽佣（PID）', enLabel: 'Commission on VAT-Inclusive Price', type: 'bool', def: true },
          { key: 'marginBasis', label: '净利率与反推售价口径', enLabel: 'Margin Basis', type: 'select', def: 'vat_inclusive', options: [{ value: 'vat_inclusive', label: '含税有效销售额口径' }, { value: 'ex_vat', label: '不含税有效净营收口径' }] },
          { key: 'separateShippingInPriceEur', label: '售价内单独列明且不计入内在价值的运费（EUR，可选）', enLabel: 'Separately Stated Shipping in Price (EUR)', def: '' },
          { key: 'otherVariableCostEur', label: '其他变动成本/包材广告（EUR）', enLabel: 'Other Variable Cost (EUR)', def: '0' },
          { key: 'splitParcelShippingEur', label: '同购物篮按项拆包每小包直邮运费（EUR，默认同直邮运费）', enLabel: 'Split Parcel Shipping Per Parcel (EUR)', def: '' },
          { key: 'returnGoodsRecoveryRate', label: '直邮退货商品残值回收率（0~1）', enLabel: 'Direct Return Goods Recovery Rate', def: '0' },
          { key: 'euWarehouseReturnRecoveryRate', label: '欧盟海外仓退货商品回收率（0~1，默认同直邮）', enLabel: 'EU Warehouse Return Recovery Rate', def: '' },
          { key: 'euWarehouseFirstLegEur', label: '欧盟海外仓单件头程运费（EUR，可选）', enLabel: 'EU Warehouse First-Leg Freight (EUR)', def: '' },
          { key: 'euWarehouseDutyRate', label: '欧盟海外仓一般贸易关税率（默认 0.04）', enLabel: 'EU Warehouse MFN Duty Rate', def: '0.04' },
          { key: 'euWarehouseLocalDeliveryEur', label: '欧盟海外仓本地尾程派送费（EUR，可选）', enLabel: 'EU Warehouse Local Delivery (EUR)', def: '' },
          { key: 'euWarehouseStorageEur', label: '欧盟海外仓月均仓储费（EUR）', enLabel: 'EU Warehouse Monthly Storage (EUR)', def: '0' },
          { key: 'monthlyOrders', label: '月订单量（用于放大月度利差，可选）', enLabel: 'Monthly Orders (optional)', def: '1000' },
        ],
        imaKeywords: ['欧盟2欧', '150欧元', 'IOSS', 'PID', 'VAT'],
      },
      {
        code: 'us_t86_vs_9810_ddp',
        group: 'crossborder',
        isNew: true,
        currency: 'USD',
        zh: '美线 Type 11 vs 9810 DDP 与 IEEPA/FIOR',
        en: 'US Type 11 vs 9810 DDP & IEEPA/FIOR',
        desc: '对比美线 T86 暂停后 Type 11 直邮 vs 9810 海外仓 DDP 单件毛利（可选加 2026-07-24 起的美国 12.5% 附加税；含 2027-01-15 Amazon US FBA 涨价 $0.19 敏感度），严格校验 IEEPA/CAPE 退税窗口（CIT 26-01088 Slip Op. 26-156）与 ACE ACH Hold，并附 2027-01-05 FIOR (91 FR 69977) + CSMS #70738275 分阶段清关红线（未报身份 01-05 起拒单；资格核验未过 05-05 23:59 前警告、05-06 起拒单；01-31 23:59 前申请获 certified 豁免至 2028-07-05，2028-07-06 起未 validated 须用 CTPAT-validated 报关行；TFR 最迟 01-05 发布以正式文本为准）。',
        enDesc: 'Compares US Type 11 direct mail vs 9810 overseas warehouse DDP unit margins (optional 12.5% Section 301 forced-labor duty from 2026-07-24; with 2027-01-15 FBA +$0.19 hike sensitivity), strict IEEPA/CAPE refund gating (CIT 26-01088 Slip Op. 26-156), ACE ACH Hold alerts, and 2027-01-05 FIOR (91 FR 69977) + CSMS #70738275 phased enforcement (missing IOR status rejected from 01-05; failed CTPAT validation warned through 05-05 23:59 and rejected from 05-06; apply by 01-31 23:59 and get certified for VEP through 2028-07-05, CTPAT-validated broker required from 2028-07-06; TFR expected by 01-05 controls when published).',
        fields: [
          { key: 'sellingPriceUsd', label: '商品售价（USD）', enLabel: 'Selling Price (USD)', def: '39.99' },
          { key: 'purchaseCostUsd', label: '采购成本（USD）', enLabel: 'Purchase Cost (USD)', def: '8' },
          { key: 'declaredValueUsd', label: '申报完税价 / FOB 价（USD）', enLabel: 'Declared Customs / FOB Value (USD)', def: '10' },
          { key: 'tariffRate', label: '适用总关税率（如 0.45 = 45%）', enLabel: 'Total Tariff Rate (decimal)', def: '0.45' },
          { key: 'forcedLabor301', label: '上面的税率含不含美国 12.5% 附加税（2026-07-24 起）', enLabel: 'Does the rate include the 12.5% Section 301 duty (from 2026-07-24)?', type: 'select', def: '', options: [{ value: '', label: '还没确认（只提醒，不加）', enLabel: 'Not confirmed (reminder only)' }, { value: 'included', label: '已经含了', enLabel: 'Already included' }, { value: 'add', label: '没含，帮我加上', enLabel: 'Not included, add it' }, { value: 'exempt', label: '查过豁免，不用加', enLabel: 'Checked: exempt' }] },
          { key: 'type11ShippingUsd', label: 'Type 11 直邮国际运费（USD）', enLabel: 'Type 11 Direct Shipping (USD)', def: '9.5' },
          { key: 'type11ClearanceFeeUsd', label: 'Type 11 单票清关/MPF 杂费（USD）', enLabel: 'Type 11 Clearance & MPF Fee (USD)', def: '3.5' },
          { key: 'ddpFirstLegUsd', label: '9810 头程海运分摊（USD）', enLabel: '9810 Ocean First-Leg (USD)', def: '2.2' },
          { key: 'localDeliveryUsd', label: '海外仓/FBA 本土派送费（USD）', enLabel: 'US Local / FBA Delivery (USD)', def: '5.4' },
          { key: 'monthlyStorageUsd', label: '海外仓/FBA 月均仓储费（USD）', enLabel: 'Monthly Storage Fee (USD)', def: '0.35' },
          { key: 'commissionRate', label: '平台佣金率（默认 0.15）', enLabel: 'Platform Commission Rate', def: '0.15' },
        ],
        advancedFields: [
          { key: 'monthlyVolume', label: '月销量（件，默认 1000）', enLabel: 'Monthly Volume (units)', def: '2000' },
          { key: 'ddpClearanceAmortizedUsd', label: '9810 清关/MPF/HMF 分摊（USD）', enLabel: '9810 Clearance Amortized (USD)', def: '0.3' },
          { key: 'apply2027FbaHike', label: '2027-01-15 FBA 费用敏感度', enLabel: '2027-01-15 FBA Delta Mode', type: 'select', def: '',
            options: [{ value: '', label: '按入境日自动试算', enLabel: 'Auto by Entry Date' }, { value: 'true', label: '明确计入', enLabel: 'Include' }, { value: 'false', label: '明确不计入', enLabel: 'Exclude' }] },
          { key: 'fba2027DeltaUsd', label: '2027 FBA 单件涨价幅度（默认 $0.19 全盘平均假设，可覆盖）', enLabel: '2027 FBA Unit Fee Delta (USD)', def: '0.19' },
          { key: 'ieepaPaidUsd', label: '已缴拟申报 CAPE 退税金额（USD，可选）', enLabel: 'Paid Tariff for CAPE Estimate (USD)', def: '' },
          { key: 'tariffProgram', label: '关税项目（须显式选择，仅 IEEPA 适用 CAPE）', enLabel: 'Tariff Program (explicit)', type: 'select', def: '', options: [{ value: '', label: '请选择实缴税种（未选不放行）' }, { value: 'IEEPA', label: 'IEEPA（适用窗口内 CAPE 退税）' }, { value: 'Section301', label: 'Section 301（不适用 CAPE）' }, { value: 'Section232', label: 'Section 232（不适用 CAPE）' }, { value: 'Section122', label: 'Section 122（不适用 CAPE）' }] },
          { key: 'entryDate', label: '单票独立入境/缴税日（YYYY-MM-DD，可选）', enLabel: 'Single Entry Date (optional)', type: 'date', def: '' },
          { key: 'entryPeriodStart', label: '缴税开始日期（YYYY-MM-DD，须与结束日配对）', enLabel: 'Entry Period Start', type: 'date', def: '' },
          { key: 'entryPeriodEnd', label: '缴税结束日期（YYYY-MM-DD，须与开始日配对）', enLabel: 'Entry Period End', type: 'date', def: '' },
          { key: 'aceAchBound', label: '已在 CBP ACE Portal 绑定 ACH 账户', enLabel: 'ACE ACH Account Bound', type: 'confirmation', def: '' },
          { key: 'fiorCtpatCompliant', label: '已满足本土 IOR 或当前阶段 CTPAT 清关资质要求', enLabel: 'Meets U.S. IOR or Applicable CTPAT Stage Requirement', type: 'confirmation', def: '' },
        ],
        imaKeywords: ['FIOR', 'CTPAT', 'IEEPA', '美国关税', '境外进口商', 'T86', '9810'],
      },
      {
        code: 'fba_mixed_procurement_split',
        group: 'export',
        isNew: true,
        currency: 'CNY',
        zh: '50 万 FBA 有票+无票混合采购拆单',
        en: 'FBA Mixed Procurement Split (0110 + 9810/9610)',
        desc: '测算有票专票与无票采购混合发 FBA 时「硬混一票退税被拒/全额视同内销」vs「有票 0110 退税 + 无票合规拆单」vs「加点补票全走 0110」净收益对比与操作边界。',
        enDesc: 'Compares mixed single-entry deemed-domestic-VAT risk vs compliant split (0110 rebate + 9810/9610/1039/agency) vs supplier-markup full-invoiced 0110.',
        fields: [
          { key: 'totalExportCny', label: '总出货额 / 出口 FOB 金额（元）', enLabel: 'Total Export Value (CNY)', def: '500000' },
          { key: 'invoicedPurchaseGrossCny', label: '有票专票采购批次含税金额（元）', enLabel: 'Invoiced Purchase Gross (CNY)', def: '339000' },
          { key: 'noInvoicePurchaseCny', label: '无票采购批次裸采金额（元）', enLabel: 'Non-Invoiced Bare Purchase (CNY)', def: '100000' },
          { key: 'invoicedVatRate', label: '有票进项专票税率（默认 0.13）', enLabel: 'Input VAT Rate', def: '0.13' },
          { key: 'invoicedRebateRate', label: '有票商品出口退税率（默认 0.13）', enLabel: 'Export Rebate Rate', def: '0.13' },
          { key: 'supplierInvoiceMarkupRate', label: '无票供应商加点开专票报价（如 0.08）', enLabel: 'Supplier Invoice Markup Rate', def: '0.08' },
          { key: 'splitNoInvoiceMode', label: '无票批次合规拆单模式', enLabel: 'Non-Invoiced Split Mode', type: 'select', def: '9810', options: [{ value: '9810', label: '9810 海外仓无票免税' }, { value: '9610', label: '9610 直邮无票免税' }, { value: '1039', label: '1039 市场采购无票免税' }, { value: 'agent_export', label: '合规委托代理出口' }] },
        ],
        advancedFields: [
          { key: 'invoicedPurchaseInclusive', label: '有票采购金额已含进项增值税', enLabel: 'Invoiced Purchase VAT-Inclusive', type: 'bool', def: true },
          { key: 'mixedSingleDeclarationCostCny', label: '硬混一票报关杂费（元）', enLabel: 'Mixed Single Declaration Cost (CNY)', def: '1500' },
          { key: 'split0110CostCny', label: '0110 一般贸易独立报关费（元）', enLabel: '0110 Declaration Cost (CNY)', def: '1500' },
          { key: 'splitNoInvoiceCostCny', label: '无票拆单/代理出口增量费用（元）', enLabel: 'Non-Invoiced Split Cost (CNY)', def: '2500' },
          { key: 'surtaxRate', label: '城建税及附加比例（默认 0.12）', enLabel: 'Surtax Rate on VAT', def: '0.12' },
        ],
        imaKeywords: ['拆单', '无票免税', '出口退税', '9810', '0110', '代理出口'],
      },
    ]

    const CALC_SCENARIOS = [
      ...BASE_CALC_SCENARIOS.filter((s) => s.group === 'audit'),
      ...V9_CALC_SCENARIOS.filter((s) => s.group === 'crossborder'),
      ...V9_CALC_SCENARIOS.filter((s) => s.group === 'export'),
      ...BASE_CALC_SCENARIOS.filter((s) => s.group === 'export'),
      ...BASE_CALC_SCENARIOS.filter((s) => s.group === 'general'),
    ]

    function buildInitialValues(sc) {
      const obj = {}
      for (const f of [...(sc.fields || []), ...(sc.advancedFields || [])]) obj[f.key] = f.def
      return obj
    }

    function fieldApplies(field, values) {
      return (!field.customsCode || field.customsCode === values.customsCode) &&
        (!field.excludeCustomsCode || field.excludeCustomsCode !== values.customsCode)
    }

    // ── module: src/client/ima_drawer.js ──
    // In-workbench IMA Citation Drawer (Scheme C: keywords only, read-only snippet moat <=160 chars, tag-stripped plain text).


    function toWellFormedText(raw) {
      const s = String(raw ?? '')
      let out = ''
      for (let i = 0; i < s.length; i++) {
        const code = s.charCodeAt(i)
        if (code >= 0xd800 && code <= 0xdbff) {
          const next = i + 1 < s.length ? s.charCodeAt(i + 1) : 0
          if (next >= 0xdc00 && next <= 0xdfff) {
            out += s[i] + s[i + 1]
            i++
          }
        } else if (code < 0xdc00 || code > 0xdfff) {
          out += s[i]
        }
      }
      return out
    }

    function sliceUtf16CodePointSafe(raw, maxLen) {
      const clean = toWellFormedText(raw)
      if (maxLen <= 0) return ''
      if (clean.length <= maxLen) return clean
      let end = maxLen
      const lastCode = clean.charCodeAt(end - 1)
      if (lastCode >= 0xd800 && lastCode <= 0xdbff) end--
      return clean.slice(0, end)
    }

    function clampImaSnippet(raw, maxLen = IMA_SNIPPET_MAX_LEN) {
      const plain = toWellFormedText(raw).replace(/\s+/g, ' ').trim()
      if (plain.length <= maxLen) return plain
      return `${sliceUtf16CodePointSafe(plain, Math.max(0, maxLen - 1))}…`
    }

    function sanitizeImaDisplayText(raw) {
      return toWellFormedText(raw)
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<!DOCTYPE[^>]*>/gi, ' ')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/?[a-z][a-z0-9:-]*(?:(?:\s+[^<>]*?)?\/?|\/)>/gi, '')
        .replace(/(?:https?:\/\/|ftp:\/\/|mailto:|www\.)\S+/gi, '')
        .replace(/(?<!:)\/\/[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+(?:[/:?#][^\s"'<>)]*)?/gi, '')
        .replace(/[\p{Cc}\p{Cf}]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
    }

    function ImaQuickDrawer({ open, initialQuery, status, t, isZh, onClose, onGoSettings, onCopyText, copiedKey, onSendToChat }) {
      const [query, setQuery] = useState('')
      const [busy, setBusy] = useState(false)
      const [err, setErr] = useState('')
      const [payload, setPayload] = useState(null)
      const [startSearch, invalidateSearch] = useLatestRequest()

      const runSearch = useCallback(async (rawQuery) => {
        const q = String(rawQuery ?? '').trim()
        if (!q) return
        const req = startSearch()
        setBusy(true)
        setErr('')
        try {
          const res = await callApi('/ima-quick', {
            method: 'POST',
            signal: req.signal,
            body: JSON.stringify({ query: q, kbId: status?.defaultKbId || undefined, limit: 6, lang: isZh ? 'zh' : 'en' }),
          })
          if (req.isCurrent()) setPayload(res)
        } catch (e) {
          if (req.isCurrent()) setErr(e.message || (isZh ? '查询出处失败，请稍后重试' : 'Citation search failed'))
        } finally {
          if (req.isCurrent()) setBusy(false)
        }
      }, [startSearch, status?.defaultKbId, isZh])

      useEffect(() => {
        if (!open) {
          invalidateSearch()
          return
        }
        const q = String(initialQuery || '').trim()
        setQuery(q)
        setErr('')
        if (q) runSearch(q)
        else setPayload(null)
      }, [open, initialQuery, runSearch, invalidateSearch])

      useEffect(() => {
        if (!open || typeof document === 'undefined' || typeof document.addEventListener !== 'function') return undefined
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        document.addEventListener('keydown', onKey)
        return () => document.removeEventListener?.('keydown', onKey)
      }, [open, onClose])

      if (!open) return null

      const hits = Array.isArray(payload?.hits) ? payload.hits.slice(0, 8) : []
      const unconfigured = payload?.configured === false || (!payload && status && !status.configured && !status.loading)
      const quickChips = isZh
        ? ['欧盟2欧', 'FIOR', '2027', '9610试点', '810号令', 'DAC7']
        : ['EU EUR 2', 'FIOR', '2027', 'DAC7', '9810', 'IOSS']

      const buildFollowUpPrompt = (hit) => {
        const safeTitle = sliceUtf16CodePointSafe(hit?.title || query || '', 80)
        const safeFolder = sliceUtf16CodePointSafe(hit?.folderPath || '', 80)
        const safeQuery = sliceUtf16CodePointSafe(query || '', 120)
        return isZh
          ? `请结合我的 IMA 财税知识库出处《${safeTitle}》${safeFolder ? `（目录：${safeFolder}）` : ''}，针对「${safeQuery}」给出适用边界、现行文号与操作核对清单。`
          : `Using IMA tax citation "${safeTitle}"${safeFolder ? ` (${safeFolder})` : ''}, explain applicable rules, thresholds, and compliance steps for "${safeQuery}".`
      }

      return h(
        'div',
        { className: 'ftx-drawer-backdrop', role: 'dialog', 'aria-modal': 'true', 'aria-label': t.imaDrawerTitle, onClick: (e) => { if (e.target === e.currentTarget) onClose() } },
        h(
          'aside',
          { className: 'ftx-drawer' },
          h(
            'div',
            { className: 'ftx-card-hd', style: { borderBottom: '1px solid var(--ftx-line-in)', paddingBottom: 10 } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 8 } }, h(Icon, { kind: 'book', size: 16 }), h('h3', { style: { fontSize: 16, fontWeight: 700 } }, t.imaDrawerTitle)),
            h('button', { type: 'button', className: 'ftx-btn-sm', onClick: onClose, 'aria-label': t.imaDrawerClose }, h(Icon, { kind: 'close', size: 14 }), t.imaDrawerClose),
          ),
          h('div', { className: 'ftx-tip', style: { background: 'var(--ftx-info-bg)', borderColor: 'var(--ftx-info-line)', color: 'var(--ftx-info-fg)' } }, h(Icon, { kind: 'globe', size: 15 }), h('span', null, isZh ? '只发关键词，不发账单' : 'Keywords only; statements stay local')),
          h(
            'div',
            { style: { display: 'flex', gap: 8 } },
            h('input', {
              type: 'text',
              className: 'ftx-input',
              style: { flex: 1 },
              value: query,
              placeholder: t.imaDrawerPlaceholder,
              onChange: (e) => setQuery(e.target.value),
              onKeyDown: (e) => { if (e.key === 'Enter') runSearch(query) },
            }),
            h('button', { type: 'button', className: 'ftx-btn-pri', style: { height: 34, padding: '0 12px' }, disabled: busy || !query.trim(), onClick: () => runSearch(query) }, busy ? t.imaDrawerSearching : t.imaDrawerSearch),
          ),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
            ...quickChips.map((chip) =>
              h('button', { key: chip, type: 'button', className: 'ftx-btn-sm', onClick: () => { setQuery(chip); runSearch(chip) } }, chip),
            ),
          ),
          err && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, err))),
          unconfigured
            ? h(
                'div',
                { className: 'ftx-card', style: { gap: 10 } },
                h('div', { style: { fontSize: 14, color: 'var(--ftx-ink)' } }, payload?.message || t.imaDrawerUnconfigured),
                h('button', { type: 'button', className: 'ftx-btn-pri', onClick: () => { onClose(); onGoSettings() } }, t.imaDrawerGoSettings),
              )
            : busy
              ? h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)', padding: '10px 2px' } }, t.imaDrawerSearching)
              : payload && hits.length === 0
                ? h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)', padding: '10px 2px' } }, sanitizeImaDisplayText(payload.message) || t.imaDrawerEmpty)
                : h(
                    'div',
                    { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
                    payload?.usedFallback && Array.isArray(payload.fallbackTerms) && payload.fallbackTerms.length > 0 &&
                      h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `已自动缩短关键词：${payload.fallbackTerms.join('、')}`),
                    ...hits.map((hit, idx) => {
                      const titleText = sanitizeImaDisplayText(hit.title) || (isZh ? '未命名文档' : 'Untitled')
                      const folderText = sanitizeImaDisplayText(hit.folderPath || '')
                      const snippetText = clampImaSnippet(sanitizeImaDisplayText(hit.snippet), IMA_SNIPPET_MAX_LEN)
                      const copyKey = `ima-drawer-${idx}`
                      const prompt = buildFollowUpPrompt({ title: titleText, folderPath: folderText })
                      return h(
                        'article',
                        { key: `ima-hit-${idx}`, className: 'ftx-drawer-hit' },
                        h('div', { style: { fontWeight: 600, fontSize: 14, lineHeight: 1.45 } }, titleText),
                        folderText && h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, folderText),
                        h('div', { className: 'ftx-drawer-snippet', style: { fontSize: 13, lineHeight: 1.6, color: 'var(--ftx-ink)' } }, snippetText),
                        h(
                          'div',
                          { style: { display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4, alignItems: 'center' } },
                          h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => onCopyText(copyKey, prompt) }, copiedKey === copyKey ? t.copied : t.imaDrawerCopyAsk),
                          typeof onSendToChat === 'function' &&
                            h(
                              'button',
                              { type: 'button', className: 'ftx-btn-sm on', onClick: () => { onSendToChat(prompt); onClose() } },
                              t.imaDrawerAskInChat,
                              h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, t.netTag),
                            ),
                        ),
                      )
                    }),
                  ),
          payload?.disclaimer &&
            h('div', { style: { marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--ftx-line-in)', fontSize: 12, color: 'var(--ftx-mut)' } }, sanitizeImaDisplayText(payload.disclaimer)),
        ),
      )
    }

    // ── module: src/client/stage3_panel.js ──
    // Three-stage fund chain reconciliation (Platform Payout -> Settlement Channel -> Domestic Corporate Bank Receipt 5-key match).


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

    function renderStage3FundChainPanel({ fc }) {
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

    // ── module: src/client/audit_tables.js ──
    // Calm check-result list (deduplicated issues, verbatim engine detail, batch-confirmed FX only, reference guidance) & original-currency breakdown.


    const LEVEL_META = {
      P0: { zh: '先处理 · P0', en: 'Action · P0', cls: 'p0', rank: 0 },
      P1: { zh: '尽快 · P1', en: 'Soon · P1', cls: 'p1', rank: 1 },
      P2: { zh: '留意 · P2', en: 'Note · P2', cls: '', rank: 2 },
    }

    // Match strictly on engine category (never guessing from prose detail). Unknown categories stay verbatim.
    function calmIssueCopy(category, channel, isZh = true) {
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

    function buildUnifiedIssues(data, confirmedFxRates = null, isZh = true) {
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

    function renderCheckResultCard({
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

    function renderOriginReconcilePanel({ t, isZh = true, data, isWalletOnly, busy, inputsChanged, hasPartialCoverage, consTotals, onJumpBridge }) {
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

    // ── module: src/client/tab_audit.js ──
    // Tab 1: Calm Statement Check Workbench (Scheme C: 12 rules, 6 states, source drawer, check-off progress, threshold meters).


    const RESOLVED_STORE_KEY = 'dsh_fintax_resolved_issues_v1'
    const NET_CONSENT_KEY = 'dsh_fintax_net_consent_v1'

    function safeReadJson(key, fallback) {
      try {
        if (typeof localStorage === 'undefined') return fallback
        const raw = localStorage.getItem(key)
        return raw ? JSON.parse(raw) : fallback
      } catch {
        return fallback
      }
    }

    function safeWriteJson(key, value) {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(value))
      } catch { /* ignore restricted storage */ }
    }

    function fmtWan(cny, isZh = true) {
      const n = Number(cny)
      if (!Number.isFinite(n)) return '—'
      if (isZh) {
        if (Math.abs(n) >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')} 万`
        return `¥${Math.round(n).toLocaleString()}`
      }
      return `¥${Math.round(n).toLocaleString()}`
    }

    function fmtSecLabel(elapsed, isZh = true) {
      const val = Number(elapsed)
      if (!Number.isFinite(val) || val <= 0) return isZh ? '不到 1 秒核完' : 'Done in <1s'
      const sec = val / 1000
      if (isZh) return sec < 1 ? '不到 1 秒核完' : `用时 ${Math.round(sec)} 秒`
      return sec < 1 ? 'Done in <1s' : `Done in ${Math.round(sec)}s`
    }

    function collectFailedFileNames(rawMsg, uploadedNames = [], coverage = null) {
      const names = []
      const failedFromCov = (coverage?.files || []).filter((f) => f.status !== 'parsed')
      for (const f of failedFromCov) {
        const idx = Number(f.fileIndex)
        const hit = Number.isSafeInteger(idx) && idx > 0 ? uploadedNames[idx - 1] : ''
        if (hit && !names.includes(hit)) names.push(hit)
      }
      if (!names.length) {
        const matches = String(rawMsg || '').match(/([A-Za-z0-9_\-\u4e00-\u9fa5.]+\.(?:csv|tsv|txt|xlsx|xlsm|zip))/gi) || []
        for (const m of matches) {
          if (!names.includes(m)) names.push(m)
        }
      }
      if (!names.length && uploadedNames.length > 0 && uploadedNames.length <= 5) {
        for (const n of uploadedNames) {
          if (n && !names.includes(n)) names.push(n)
        }
      }
      return names
    }

    // 空文件和重复文件不是格式问题，单独说明原因，避免让人去重新导出模板。
    function describeSkippedFiles(uploadedNames = [], coverage = null, isZh = true) {
      const skipped = (coverage?.files || []).filter((f) => f.code === 'EMPTY_FILE' || f.code === 'DUPLICATE_FILE')
      const nameOf = (idx) => uploadedNames[Number(idx) - 1] || (isZh ? `第 ${idx} 份` : `file ${idx}`)
      return skipped.map((f) => f.code === 'EMPTY_FILE'
        ? (isZh ? `「${nameOf(f.fileIndex)}」是空文件。` : `"${nameOf(f.fileIndex)}" is empty.`)
        : (isZh
          ? `「${nameOf(f.fileIndex)}」和「${nameOf(f.duplicateOf)}」内容完全相同，只计入一次。`
          : `"${nameOf(f.fileIndex)}" is identical to "${nameOf(f.duplicateOf)}" and was counted once.`)).join('')
    }

    function friendlyParseError(rawMsg, uploadedNames = [], coverage = null, isZh = true) {
      const msg = String(rawMsg || '')
      const failedFiles = (coverage?.files || []).filter((f) => f.status !== 'parsed')
      if (failedFiles.length && failedFiles.every((f) => f.code === 'EMPTY_FILE')) {
        return describeSkippedFiles(uploadedNames, coverage, isZh) + (isZh ? '请重新导出账单后再导入。' : ' Export the statement again and re-import.')
      }
      const failedNames = collectFailedFileNames(msg, uploadedNames, coverage)
      const isFmtErr = /表头|未识别|无法识别|格式|模板|空/.test(msg)
      if (isFmtErr || !msg) {
        if (failedNames.length > 1) {
          return isZh
            ? `以下 ${failedNames.length} 份文件没认出来（${failedNames.join('、')}），可能是旧模板。请从平台后台重新导出 CSV 再拖进来。`
            : `${failedNames.length} files were not recognized (${failedNames.join(', ')}). Re-export raw CSV from your platform and drop again.`
        }
        const lead = failedNames.length === 1 ? (isZh ? `「${failedNames[0]}」` : `"${failedNames[0]}" `) : (isZh ? '这份文件' : 'This file ')
        return isZh
          ? `${lead}没认出来，可能是旧模板。从平台后台重新导出 CSV，再拖进来。`
          : `${lead}was not recognized. Re-export the raw CSV from your platform and drop it again.`
      }
      if (failedNames.length && !failedNames.some((n) => msg.includes(n))) {
        return `${failedNames.join('、')}：${msg}`
      }
      return msg
    }

    function StatementRadarTab({ active = true, localResetNonce = 0, t, isZh = true, status, refreshStatus, onCopyText, copiedKey, onJumpToCalc, onOpenIma, onJumpToAnnual, onBatchChanged }) {
      const [dragging, setDragging] = useState(false)
      const [platform, setPlatform] = useState('auto')
      const [source, setSource] = useState(null)
      const [lastUploadedNames, setLastUploadedNames] = useState([])
      const [reportPayload, setReportPayload] = useState(null)
      const [cacheToken, setCacheToken] = useState(null)
      const [fxMap, setFxMap] = useState({})
      const fxEditVersion = useRef(0)
      const fxSaveLock = useRef(false)
      const [startFxSave] = useLatestRequest()
      const [fxSaving, setFxSaving] = useState(false)
      const [fxSaveMsg, setFxSaveMsg] = useState('')
      const [declaredCny, setDeclaredCny] = useState('')
      const [busy, setBusy] = useState(false)
      const [parseProgress, setParseProgress] = useState(null)
      const [err, setErr] = useState('')
      const [showErrDetail, setShowErrDetail] = useState(false)
      const [failedCoverage, setFailedCoverage] = useState(null)
      const [data, setData] = useState(null)
      const [startParse, invalidateParse] = useLatestRequest()
      const [startReportExport, invalidateReportExport] = useLatestRequest()
      const [reportExporting, setReportExporting] = useState(false)
      const [inputsChanged, setInputsChanged] = useState(false)
      const [sevFilter, setSevFilter] = useState('ALL')
      const [anomalyPage, setAnomalyPage] = useState(0)
      const [expandedGuideId, setExpandedGuideId] = useState(null)
      const [showDoneList, setShowDoneList] = useState(false)
      const [resolvedStore, setResolvedStore] = useState(() => safeReadJson(RESOLVED_STORE_KEY, {}))
      const [netConsent, setNetConsent] = useState(() => Boolean(safeReadJson(NET_CONSENT_KEY, false)))
      const [pendingNetQuery, setPendingNetQuery] = useState('')
      const [viewMode, setViewMode] = useState('auto') // auto | working | done
      const [activeDrawer, setActiveDrawer] = useState(null) // null | 'entity' | 'month' | 'fx' | 'files' | 'archive' | 'history' | 'net-consent' | 'source:xxx'
      const [exportMenuOpen, setExportMenuOpen] = useState(false)
      const [folds, setFolds] = useState({ more: false, chain: false, origin: false, declare: false })
      const [histState, setHistState] = useState({ history: [], rolling12m: null })
      const [historyRevision, setHistoryRevision] = useState(0)
      const [historyPage, setHistoryPage] = useState(0)
      const [pendingDeleteId, setPendingDeleteId] = useState('')
      const [historyError, setHistoryError] = useState('')
      const [startHistory, invalidateHistory] = useLatestRequest()
      const [startHistoryDelete] = useLatestRequest()
      const [startTrend, invalidateTrend] = useLatestRequest()
      const [startSnapshot, invalidateSnapshot] = useLatestRequest()
      const [snapSaving, setSnapSaving] = useState(false)
      const snapshotSaveLock = useRef(false)
      const [activeEntityFilter, setActiveEntityFilter] = useState('')
      const [snapEntity, setSnapEntity] = useState('')
      const [snapEntityKey, setSnapEntityKey] = useState('')
      const [snapDistinctNewEntity, setSnapDistinctNewEntity] = useState(false)
      const [snapKeyRenamed, setSnapKeyRenamed] = useState(false)
      const [snapKeyOwner, setSnapKeyOwner] = useState('')
      const [snapStore, setSnapStore] = useState('')
      const [snapVatType, setSnapVatType] = useState('unknown')
      const [snapCitMode, setSnapCitMode] = useState('unknown')
      const [snapZeroSales, setSnapZeroSales] = useState(false)
      const [snapConflict, setSnapConflict] = useState(null)
      const [snapLabel, setSnapLabel] = useState('')
      const [snapMonth, setSnapMonth] = useState('')
      const [snapMsg, setSnapMsg] = useState('')
      const [justArchivedMonth, setJustArchivedMonth] = useState('')
      const [includeAppendix, setIncludeAppendix] = useState(false)
      const fileInputRef = useRef(null)

      // 换一批账单就可能换了一家公司：上一家的主体、编码、纳税身份和已申报额都不能带过来。
      const resetBatchOwner = () => {
        setDeclaredCny('')
        setSnapEntity(''); setSnapEntityKey(''); setSnapDistinctNewEntity(false); setSnapKeyRenamed(false); setSnapKeyOwner('')
        setSnapVatType('unknown'); setSnapCitMode('unknown')
      }

      useEffect(() => {
        if (!localResetNonce) return
        invalidateParse(); invalidateReportExport(); invalidateSnapshot(); invalidateHistory(); invalidateTrend()
        setSource(null); setReportPayload(null); setCacheToken(null); setData(null)
        setBusy(false); setParseProgress(null); setReportExporting(false); setSnapSaving(false)
        setErr(''); setShowErrDetail(false); setFailedCoverage(null); setInputsChanged(false)
        setFxMap({}); fxEditVersion.current = 0; setFxSaveMsg(''); setDeclaredCny('')
        setSnapConflict(null); setSnapMsg(''); setSnapMonth(''); setSnapLabel(''); setJustArchivedMonth('')
        setActiveEntityFilter(''); setHistState({ history: [], rolling12m: null })
        setViewMode('auto'); setActiveDrawer(null); setExportMenuOpen(false)
        resetBatchOwner(); setSnapStore(''); setSnapZeroSales(false); setLastUploadedNames([])
        setResolvedStore({}); setNetConsent(false); setPendingNetQuery('')
        setHistoryRevision((prev) => prev + 1)
      }, [localResetNonce, invalidateParse, invalidateReportExport, invalidateSnapshot, invalidateHistory, invalidateTrend])

      useEffect(() => {
        if (fxEditVersion.current !== 0 || !status?.customFxRates) return
        setFxMap(numericFxRates(status.customFxRates))
      }, [status?.customFxRates])

      const refreshHistory = useCallback(() => {
        invalidateHistory()
        setHistoryRevision((previous) => previous + 1)
      }, [invalidateHistory])

      useEffect(() => {
        if (!active) return
        const request = startHistory()
        const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
        setHistoryError('')
        callApi(`/history${qs}`, { signal: request.signal }).then((res) => {
          if (!request.isCurrent()) return
          setHistState({ entity: activeEntityFilter, history: res.history || [], rolling12m: res.rolling12m || null })
        }).catch((e) => {
          if (request.isCurrent()) setHistoryError(`读取归档失败：${e.message}`)
        })
      }, [active, activeEntityFilter, historyRevision, startHistory])

      const selectEntity = (entity) => {
        invalidateHistory(); invalidateTrend(); setActiveEntityFilter(entity); setHistoryPage(0)
      }

      const markInputsChanged = () => {
        invalidateParse(); invalidateReportExport(); invalidateSnapshot()
        setReportExporting(false); setSnapSaving(false); setBusy(false); setParseProgress(null)
        setCacheToken(null)
        setInputsChanged(Boolean(source || data))
        setSnapConflict(null); setSnapMsg('')
      }

      const beginParse = (progressObj = null) => {
        invalidateReportExport(); setReportExporting(false)
        invalidateSnapshot(); setSnapSaving(false)
        setData(null); setReportPayload(null); setCacheToken(null)
        setBusy(true); setParseProgress(progressObj); setErr(''); setShowErrDetail(false); setFailedCoverage(null)
        setSnapMsg(''); setSnapConflict(null); setInputsChanged(false); setViewMode('auto'); setExportMenuOpen(false)
        return startParse()
      }

      const runParse = async (batch, options = {}) => {
        const { request = beginParse(), declared = declaredCny, isNew = false, confirmFx = false } = options
        try {
          const fxRates = numericFxRates(batch.demo ? { ...DEMO_FX, ...fxMap } : fxMap)
          const declNum = declared !== '' && Number.isFinite(Number(declared)) ? Number(declared) : undefined
          const payload = {
            platform, fxRates, fxConfirmed: Boolean(batch.demo) || confirmFx, declaredVatSalesCny: declNum,
            ...(batch.demo ? { demo: batch.demo } : { files: batch.files }),
          }
          const res = await callApi('/parse', {
            method: 'POST', body: JSON.stringify({ ...payload, reportFormat: 'data' }),
            timeout: 45000, signal: request.signal,
          })
          if (!request.isCurrent()) return
          setData(res)
          setReportPayload(payload)
          setCacheToken(typeof res?.cacheToken === 'string' && res.cacheToken ? res.cacheToken : null)
          setSevFilter('ALL'); setAnomalyPage(0); setExpandedGuideId(null)
          setFolds((prev) => ({ ...prev, chain: false, origin: false, declare: false }))
          if (!isNew) return
          const summaries = res.summaries || []
          const plats = [...new Set(summaries.map((s) => s.platform).filter(Boolean))]
          const sales = summaries.filter((s) => s.role !== 'settlement_wallet' && s.role !== 'bank_receipt')
          const salesPlats = [...new Set(sales.map((s) => s.platform).filter(Boolean))]
          const periods = new Set((sales.length ? sales : summaries).map((s) => s.period))
          const period = periods.values().next().value
          const firstPeriod = periods.size === 1 && /^\d{4}-(?:0[1-9]|1[0-2])$/.test(period) ? period : ''
          setSnapMonth(res.archiveMonth || firstPeriod)
          setSnapStore((salesPlats.length ? salesPlats : plats).join('+'))
          setSnapLabel(`${firstPeriod} ${plats.join('+')} 月结核对`.trim())
          setSnapZeroSales(false)
        } catch (e) {
          if (request.isCurrent()) {
            if (isNew) setSource(null)
            setErr(e.message || '无法识别文件表头')
            setFailedCoverage(e.data?.coverage || null)
          }
        } finally {
          if (request.isCurrent()) { setBusy(false); setParseProgress(null) }
        }
      }

      const handlePersistFxRates = async (reset) => {
        if (fxSaveLock.current) return
        const request = startFxSave()
        const draftVersion = ++fxEditVersion.current
        fxSaveLock.current = true; setFxSaving(true); setFxSaveMsg('')
        try {
          const res = await callApi('/settings', {
            method: 'POST', signal: request.signal,
            body: JSON.stringify({ customFxRates: reset ? null : numericFxRates(fxMap) }),
          })
          if (!request.isCurrent()) return
          refreshStatus(res)
          if (fxEditVersion.current !== draftVersion) { setFxSaveMsg('已更新默认汇率，保留当前未保存输入'); return }
          if (reset) { markInputsChanged(); setFxMap({}) }
          setFxSaveMsg(reset ? '已清除保存的汇率' : '已保存为默认汇率')
        } catch (e) {
          if (request.isCurrent()) setFxSaveMsg(`保存失败：${e.message}`)
        } finally {
          fxSaveLock.current = false
          if (request.isCurrent()) setFxSaving(false)
        }
      }

      const handleExportTrendReport = async () => {
        const request = startTrend()
        setExportMenuOpen(false)
        try {
          const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
          const res = await callApi(`/history/report${qs}`, { signal: request.signal })
          if (request.isCurrent() && res?.reportHtml) downloadText(res.reportHtml, '跨境财税12个月趋势月报.html', 'text/html;charset=utf-8')
        } catch (e) {
          if (request.isCurrent()) setErr(`导出趋势月报失败：${e.message}`)
        }
      }

      const handleFiles = async (fileList) => {
        const arr = Array.from(fileList || [])
        if (!arr.length) return
        setLastUploadedNames(arr.map((f) => f.name).filter(Boolean))
        const request = beginParse({ idx: 1, total: arr.length, name: arr[0].name })
        setSource(null)
        resetBatchOwner()
        onBatchChanged?.()
        if (activeEntityFilter) selectEntity('')
        if (arr.length > MAX_UPLOAD_FILES || arr.reduce((sum, file) => sum + file.size, 0) > MAX_UPLOAD_BYTES) {
          setErr(`本次选择 ${arr.length} 份账单，超过单批 24 份或 20 MiB 上限。尚未读取任何文件，请分批选择。`)
          setBusy(false); setParseProgress(null); return
        }
        try {
          const encoded = []
          for (let i = 0; i < arr.length; i++) {
            const f = arr[i]
            setParseProgress({ idx: i + 1, total: arr.length, name: f.name })
            encoded.push({ name: f.name, dataBase64: await fileToBase64(f, request.signal) })
          }
          if (!request.isCurrent()) return
          const batch = { files: encoded, fingerprint: contentFingerprint(encoded) }
          setSource(batch)
          await runParse(batch, { request, declared: '', isNew: true })
        } catch (e) {
          if (request.isCurrent()) { setErr(e.message); setBusy(false); setParseProgress(null) }
        }
      }

      const handleDemo = async (modeKey = 'v9') => {
        setLastUploadedNames([])
        const batch = { demo: modeKey }
        setSource(batch)
        resetBatchOwner()
        onBatchChanged?.()
        const presetDeclared = modeKey === 'v7' ? '330000' : modeKey === 'v9' ? '400000' : '580000'
        setDeclaredCny(presetDeclared)
        const request = beginParse(modeKey === 'v9' ? { idx: 1, total: 7, name: 'Amazon_US_2026-11.csv' } : null)
        await runParse(batch, { request, declared: presetDeclared, isNew: true, confirmFx: true })
      }

      const handleExportReport = async (format) => {
        if (!canExport || reportExporting) return
        setExportMenuOpen(false)
        const request = startReportExport()
        const fields = { html: 'reportHtml', csv: 'anomaliesCsv', md: 'reportMd' }
        const names = { html: '跨境月结核对单.html', csv: '财务明细核对清单.csv', md: '跨境月结核对单.md' }
        const mime = { html: 'text/html', csv: 'text/csv', md: 'text/markdown' }
        // 同月的两家公司会导出同名文件，填了主体就写进文件名；示例单独标明。
        const owner = source?.demo ? (isZh ? '示例' : 'demo') : snapEntity.trim().replace(/[\\/:*?"<>|\p{Cc}\p{Cf}]/gu, '').slice(0, 40).trim()
        const withOwner = (name) => (owner ? name.replace(/(\.[a-z]+)$/i, `-${owner}$1`) : name)
        setReportExporting(true)
        try {
          if (cacheToken) {
            try {
              const cachedRes = await callApi('/parse/export', {
                method: 'POST', timeout: 30000, signal: request.signal,
                body: JSON.stringify({ cacheToken, format, includeResourceAppendix: includeAppendix }),
              })
              if (!request.isCurrent()) return
              if (typeof cachedRes?.content === 'string') {
                downloadText(cachedRes.content, withOwner(cachedRes.filename || names[format]), cachedRes.mimeType || `${mime[format]};charset=utf-8`)
                return
              }
            } catch (cacheErr) {
              if (!request.isCurrent()) return
              if (cacheErr?.status === 404 || cacheErr?.data?.error === 'CACHE_EXPIRED') setCacheToken(null)
              else throw cacheErr
            }
          }
          const res = await callApi('/parse', {
            method: 'POST', timeout: 45000, signal: request.signal,
            body: JSON.stringify({ ...reportPayload, reportFormat: format, includeResourceAppendix: includeAppendix }),
          })
          if (!request.isCurrent()) return
          if (typeof res?.cacheToken === 'string' && res.cacheToken) setCacheToken(res.cacheToken)
          const content = res?.[fields[format]]
          if (typeof content !== 'string') throw new Error('服务未返回导出内容')
          downloadText(content, withOwner(names[format]), `${mime[format]};charset=utf-8`)
        } catch (e) {
          if (request.isCurrent()) setErr(`导出失败：${e.message}`)
        } finally {
          if (request.isCurrent()) setReportExporting(false)
        }
      }

      const normalizedEntity = (name) => String(name || '待认领').trim().toLowerCase().replace(/\s+/g, ' ')

      const findKeyOwner = (entries, name, key) => {
        if (!String(key).trim() || !String(name).trim()) return ''
        const labels = (entries || []).filter((it) => it.ownershipStatus === 'claimed' && normalizedEntity(it.entityKey) === normalizedEntity(key))
          .map((it) => it.entityLabel || it.entityName || '').filter(Boolean)
        return labels.length && !labels.some((label) => normalizedEntity(label) === normalizedEntity(name)) ? labels[0] : ''
      }

      const handleSaveSnapshot = async (conflictMode = 'check', target = null) => {
        if (!canArchive || snapshotSaveLock.current) return
        const trimmedName = snapEntity.trim()
        const trimmedKey = snapEntityKey.trim()
        if (trimmedName && trimmedName !== '待认领' && !trimmedKey) {
          const normDesired = normalizedEntity(trimmedName)
          const matchedKeys = new Set(
            (histState.history || [])
              .filter((it) => it.ownershipStatus === 'claimed' && it.entityKey && it.entityKey !== 'unclaimed' &&
                normalizedEntity(it.entityLabel || it.entityName) === normDesired)
              .map((it) => it.entityKey),
          )
          if (snapDistinctNewEntity || matchedKeys.size > 1 || (matchedKeys.size === 1 && [...matchedKeys][0] !== normDesired)) {
            setSnapMsg('失败：已存在同名独立主体或勾选了新建同名法人，请点击复用已有主体编码或填写统一社会信用代码（entityKey）后再归档')
            return
          }
        }
        const request = startSnapshot()
        snapshotSaveLock.current = true; setSnapSaving(true); setSnapMsg('')
        try {
          if (trimmedKey && !snapKeyRenamed) {
            // 列表可能正按某一家筛选，核对编码要看全部归档。
            const entries = activeEntityFilter ? (await callApi('/history', { signal: request.signal })).history : histState.history
            if (!request.isCurrent()) return
            const owner = findKeyOwner(entries, trimmedName, trimmedKey)
            if (owner) {
              setSnapKeyOwner(owner)
              setSnapMsg(`失败：编码 ${trimmedKey} 已归在「${owner}」名下。请改用本公司的编码；确实是同一家公司改名，请先勾选确认`)
              return
            }
          }
          const plats = [...new Set((data.summaries || []).map((s) => s.platform).filter(Boolean))]
          const res = await callApi('/history', {
            method: 'POST', signal: request.signal,
            body: JSON.stringify({
              archiveToken: data.archiveToken, month: snapMonth, entityName: trimmedName || '待认领',
              ...(trimmedKey ? { entityKey: trimmedKey } : {}),
              ...(snapDistinctNewEntity ? { distinctNewEntity: true } : {}),
              storeScope: snapStore.trim() || plats.join('+'), vatTaxpayerType: snapVatType, citAssessedMode: snapCitMode,
              zeroSalesConfirmed: snapZeroSales, conflictMode,
              ...(target ? { targetId: target.id, expectedRevision: target.revision } : {}),
              filterEntity: activeEntityFilter, label: snapLabel,
            }),
          })
          if (!request.isCurrent()) return
          setSnapConflict(null)
          setData((current) => ({ ...current, archiveToken: undefined }))
          setJustArchivedMonth(snapMonth)
          refreshHistory()
          setSnapMsg(res.deduplicated ? '已覆盖更新原档' : conflictMode === 'append' ? '已作为补充另存' : '本月已归档')
        } catch (e) {
          if (!request.isCurrent()) return
          if (e.status === 409 && e.data?.conflict) {
            const isRev = e.data.code === 'REVISION_CONFLICT' || e.data.conflictType === 'revision_conflict' || e.data.reason === 'revision_mismatch'
            const candidates = e.data.candidates?.length ? e.data.candidates : [e.data.existing].filter(Boolean)
            setSnapConflict(candidates.length ? {
              candidates,
              targetId: (!isRev && candidates.length === 1) ? candidates[0].id : '',
              conflictType: isRev ? 'revision_conflict' : 'source_key_collision',
            } : null)
            if (isRev) refreshHistory()
            setSnapMsg(candidates.length ? '' : '原归档已不存在，请重新提交。')
          } else {
            setSnapMsg(`失败：${e.message}`)
          }
        } finally {
          snapshotSaveLock.current = false
          if (request.isCurrent()) setSnapSaving(false)
        }
      }

      const handleDeleteSnapshot = async (id) => {
        const request = startHistoryDelete()
        try {
          const qs = activeEntityFilter ? `?entity=${encodeURIComponent(activeEntityFilter)}` : ''
          await callApi(`/history/${encodeURIComponent(id)}${qs}`, { method: 'DELETE', signal: request.signal })
          if (request.isCurrent()) refreshHistory()
        } catch (e) {
          if (request.isCurrent()) setErr(e.message)
        }
      }

      const confirmedFxRates = useMemo(() => {
        if (!data?.consolidated?.ready || data?.fxConfirmationNeeded || !reportPayload?.fxRates) return null
        if (!source?.demo && !reportPayload?.fxConfirmed) return null
        return reportPayload.fxRates
      }, [data, reportPayload, source])
      const unifiedIssues = useMemo(() => buildUnifiedIssues(data, confirmedFxRates, isZh), [data, confirmedFxRates, isZh])
      const batchKey = useMemo(() => {
        if (!data?.summaries?.length || !source) return ''
        // 两户的平台、月份、行数可能完全相同，须带上账单内容指纹，换客户后才不会沿用上一户的勾选。
        const batchId = source.demo ? `demo-${source.demo}` : source.fingerprint
        return [batchId, ...data.summaries.map((s) => `${s.platform || s.bankLabel}:${s.period}:${s.rawRowCount || 0}`)].join('|')
      }, [data, source])
      const resolvedSet = useMemo(() => new Set(Array.isArray(resolvedStore[batchKey]) ? resolvedStore[batchKey] : []), [resolvedStore, batchKey])
      const onToggleResolve = (issueId, isDone) => {
        if (!batchKey) return
        const next = new Set(resolvedSet)
        if (isDone) next.add(issueId)
        else next.delete(issueId)
        const nextStore = { ...resolvedStore, [batchKey]: [...next] }
        setResolvedStore(nextStore)
        safeWriteJson(RESOLVED_STORE_KEY, nextStore)
        if (isDone && unifiedIssues.length > 0 && next.size >= unifiedIssues.length) setViewMode('done')
      }

      const onAskSource = (queryText) => {
        if (typeof onOpenIma !== 'function') return
        if (!netConsent) {
          setPendingNetQuery(queryText)
          setActiveDrawer('net-consent')
          return
        }
        onOpenIma(queryText)
      }

      const totalRows = (data?.summaries || []).reduce((acc, s) => acc + (s.rawRowCount || 0), 0)
      const sheetCcys = [...new Set((data?.summaries || []).map((s) => s.currency).filter((c) => /^[A-Z]{3}$/.test(c) && c !== 'RMB' && c !== 'CNY'))]
      const activeCcys = data ? sheetCcys : [...new Set(['USD', 'EUR', 'GBP', 'AUD', 'MYR', 'SGD', ...Object.keys(fxMap)])]
      const r12 = histState.entity === activeEntityFilter ? histState.rolling12m : null
      const hasHistory = Boolean(r12?.snapshotCount || (histState?.history || []).length)
      const currentResult = Boolean(data && !busy && !inputsChanged)
      const hasPartialCoverage = data?.coverage?.complete === false
      const needsRecalc = Boolean(inputsChanged || (data?.fxConfirmationNeeded && !hasPartialCoverage))
      const canExport = Boolean(currentResult && reportPayload && !hasPartialCoverage && !data.fxConfirmationNeeded)
      const consTotals = data?.consolidated?.ready ? data.consolidated.totals : null
      const canArchive = Boolean(currentResult && consTotals && data.archiveToken && !data.fxConfirmationNeeded && !hasPartialCoverage && snapMonth)
      const fundChain = data?.consolidated?.fundChain || null
      const mixedSheets = data?.consolidated?.mixedCurrencySheets || []
      const isWalletOnly = Boolean(data?.summaries?.length && data.summaries.every((item) => item.role === 'settlement_wallet' || item.role === 'bank_receipt'))
      const resultIncomplete = Boolean(hasPartialCoverage || (data?.consolidated?.ready === false && !isWalletOnly))
      const thresholdsApplicable = Boolean(activeEntityFilter && r12?.thresholdApplicable === true)
      const matchingClaimedEntities = useMemo(() => {
        const trimmed = snapEntity.trim()
        if (!trimmed || normalizedEntity(trimmed) === normalizedEntity('待认领')) return []
        const normDesired = normalizedEntity(trimmed)
        const map = new Map()
        for (const it of histState.history || []) {
          const lbl = it.entityLabel || it.entityName || ''
          if (it.ownershipStatus === 'claimed' && it.entityKey && it.entityKey !== 'unclaimed' && normalizedEntity(lbl) === normDesired) {
            if (!map.has(it.entityKey)) map.set(it.entityKey, { entityKey: it.entityKey, entityLabel: lbl })
          }
        }
        return [...map.values()]
      }, [histState.history, snapEntity])
      // 编码决定归到哪家公司。同一编码配了不同名称，多半是上一家的编码没改。
      const keyOwnerName = findKeyOwner(histState.history, snapEntity, snapEntityKey) || snapKeyOwner
      const historyList = activeEntityFilter ? histState.history.filter((entry) => normalizedEntity(entry.entityName) === normalizedEntity(activeEntityFilter)) : histState.history
      const lastHistoryPage = Math.max(0, Math.ceil(historyList.length / 12) - 1)
      const visibleHistoryPage = Math.min(historyPage, lastHistoryPage)
      const currentTarget = snapConflict?.candidates.find((item) => item.id === snapConflict.targetId)
      const declDiag = data?.consolidated?.ready && !isWalletOnly ? data.consolidated.reconcile?.declarationDiagnosis : null
      const deadline = getNextFilingDeadline(r12?.deadlineDate)

      const primaryFxCcy = sheetCcys[0] || 'USD'
      const primaryFxVal = fxMap[primaryFxCcy] ?? (source?.demo ? DEMO_FX[primaryFxCcy] : status?.customFxRates?.[primaryFxCcy])
      const primaryFxLabel = primaryFxVal
        ? `${primaryFxCcy} ${Number(primaryFxVal).toFixed(2)}`
        : (isZh ? '待确认' : 'Unset')
      const displayEntity = activeEntityFilter || snapEntity.trim() || (isZh ? '全部主体' : 'All entities')
      const displayMonth = snapMonth
        ? (isZh ? `${snapMonth.slice(0, 4)} 年 ${Number(snapMonth.slice(5, 7))} 月` : snapMonth)
        : (histState.history[0]?.month ? `${isZh ? '上次 ' : 'Last '}${histState.history[0].month}` : (isZh ? '选择月份' : 'Select month'))

      const openIssues = unifiedIssues.filter((it) => !resolvedSet.has(it.id))
      const p0OpenCount = openIssues.filter((it) => it.sev === 'P0').length
      const showDoneScreen = Boolean(data && !busy && !needsRecalc && !hasPartialCoverage && data.consolidated?.ready !== false && (viewMode === 'done' || (viewMode === 'auto' && unifiedIssues.length > 0 && openIssues.length === 0)))
      const bankReviewText = (() => {
        const hasWallet = (data?.summaries || []).some((s) => s.role === 'settlement_wallet')
        const status = fundChain?.stage3?.stage3Status
        if (!(data?.summaries || []).some((s) => s.role === 'bank_receipt')) return isZh ? '未导入银行回单，资金到账未核对' : 'No bank receipts imported — receipt of funds not checked'
        if (status === 'matched') return isZh ? '银行回单已全部核销' : 'Bank receipts fully matched'
        if (status === 'partial') return isZh ? '银行回单只核销了一部分' : 'Bank receipts only partly matched'
        return hasWallet ? (isZh ? '银行回单已导入，尚未核销' : 'Bank receipts imported but not matched') : (isZh ? '银行回单已导入，缺结汇流水，未核销' : 'Bank receipts imported; no wallet statement to match against')
      })()
      const payoutKpiText = consTotals ? (consTotals.payoutEvidenceCount === 0 ? (isZh ? '待补凭证' : 'Evidence missing') : money(consTotals.payoutCny)) : null
      const rawAnomalyCount = (data?.summaries || []).reduce((acc, s) => acc + (s.anomalies?.length || 0), 0)

      const salesFileList = (data?.summaries || []).filter((s) => s.role !== 'settlement_wallet' && s.role !== 'bank_receipt')
      const feeRatio = consTotals && consTotals.grossCny > 0 ? `${((consTotals.feesCny / consTotals.grossCny) * 100).toFixed(1)}%` : ''
      const walletInboundTotal = fundChain && fundChain.stage2WalletInboundCny != null ? (Number(fundChain.stage2WalletInboundCny || 0) + Number(fundChain.stage2OtherInboundCny || 0)) : null

      const kpiCards = isWalletOnly
        ? [
            { key: 'w_in', label: isZh ? '结汇入账折合' : 'Wallet Inbound', value: walletInboundTotal != null ? money(walletInboundTotal) : '—', badge: 'ref', footLink: isZh ? '来源' : 'Source', formula: isZh ? '统计导入的结汇通道平台入账折合人民币，不计入销售收入。' : 'Converted wallet inbound from imported payout channels; excluded from sales.' },
            { key: 'w_corp', label: isZh ? '转出企业户' : 'Corporate Payout', value: fundChain?.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: isZh ? '按结汇通道提现至企业对公户的流水逐笔折算汇总。' : 'Sum of wallet withdrawals routed to corporate bank accounts.' },
            { key: 'w_fee', label: isZh ? '结汇通道手续费' : 'Wallet Fees', value: fundChain?.walletFeesCny != null ? money(fundChain.walletFeesCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: isZh ? '按结汇通道明细中的手续费列逐笔汇总。' : 'Sum of fee entries across settlement wallet statements.' },
            { key: 'w_bank', label: isZh ? '对公银行实收' : 'Bank Verified', value: fundChain?.stage3?.stage3MatchedCny != null ? money(fundChain.stage3.stage3MatchedCny) : '—', badge: 'sure', footLink: isZh ? '怎么算的' : 'Formula', formula: isZh ? '仅统计与国内对公银行回单完成法定 5 键核销的实收金额。' : 'Only includes domestic corporate bank receipts verified via statutory 5-key match.' },
          ]
        : [
            { key: 'gross', label: isZh ? '合并报送参考毛额' : 'Gross Reporting Ref.', value: consTotals ? money(consTotals.grossCny) : '—', badge: 'ref', footLink: isZh ? '来源' : 'Source', formula: isZh ? `来自 ${salesFileList.length} 份销售平台结算账单按汇率折合人民币汇总（结汇与回单不重复计入）。不能直接作为正式申报数。` : `Converted gross sum from ${salesFileList.length} sales statements (wallets/bank excluded). Reference only.` },
            { key: 'net', label: isZh ? '合并净销售额' : 'Net Sales', value: consTotals ? money(consTotals.netSalesCny) : '—', badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: consTotals ? (isZh ? `合并参考毛额 ${money(consTotals.grossCny)} 减去退款 ${money(consTotals.refundCny)} 等于 ${money(consTotals.netSalesCny)}。` : `Gross ${money(consTotals.grossCny)} − refunds ${money(consTotals.refundCny)} = ${money(consTotals.netSalesCny)}.`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
            { key: 'fees', label: isZh ? '平台佣金及履约费' : 'Platform Fees', value: consTotals ? money(consTotals.feesCny) : '—', pct: feeRatio, badge: 'sure', footLink: isZh ? '来源' : 'Source', formula: consTotals ? (isZh ? `汇总各销售账单佣金与履约费 ${money(consTotals.feesCny)}，占参考毛额 ${feeRatio || '—'}。` : `Total commissions & fulfillment fees ${money(consTotals.feesCny)} (${feeRatio || '—'} of gross).`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
            { key: 'payout', label: isZh ? '当期平台放款' : 'Platform Payout', value: payoutKpiText ?? '—', badge: consTotals?.payoutEvidenceCount === 0 ? 'ref' : 'sure', footLink: isZh ? '怎么算的' : 'Formula', formula: consTotals?.payoutEvidenceCount === 0 ? (isZh ? '账单里没有放款记录，请补平台放款凭证后再核对。' : 'No payout records in the statements — add platform payout evidence.') : consTotals ? (isZh ? `合并净销售额 ${money(consTotals.netSalesCny)} − 佣金及履约费 ${money(consTotals.feesCny)} + 平台补贴 ${money(consTotals.subsidyCny)} = 平台实际放款 ${money(consTotals.payoutCny)}。` : `Net sales ${money(consTotals.netSalesCny)} − fees ${money(consTotals.feesCny)} + subsidies ${money(consTotals.subsidyCny)} = ${money(consTotals.payoutCny)}.`) : (isZh ? '导入账单后自动计算。' : 'Calculated after import.') },
          ]
      // 混币种时合计无法计算：写明未汇总，不留「—」或 0，也不标「确定」。
      if (mixedSheets.length) {
        for (const card of kpiCards) {
          card.value = isZh ? '未汇总' : 'Not totalled'
          card.badge = 'ref'
          card.formula = isZh ? '账单混有多个币种，不能直接相加。请按币种拆分后重新导入。' : 'Statements mix currencies and cannot be added. Split by currency and re-import.'
        }
      }

      const jumpBridge = () => {
        if (isWalletOnly) { setErr('当前仅导入结汇与银行回单（不含销售报送额），请合并导入销售账单后再带入四层桥接精算。'); return }
        if (!consTotals) return onJumpToCalc('platform_tax_reconcile', {})
        onJumpToCalc('platform_tax_reconcile', {
          reportedGrossRevenue: String(consTotals.grossCny), reportedGrossSource: 'statement_reference',
          refunds: String(Math.max(consTotals.refundCny, 0)), refundReversal: String(Math.max(-consTotals.refundCny, 0)),
          marketplaceWithheldTax: '0', cutoffAndFxDiff: '0',
          platformFees: String(Math.max(consTotals.feesCny, 0)), platformFeeRebate: String(Math.max(-consTotals.feesCny, 0)),
          subsidies: String(Math.max(consTotals.subsidyCny, 0)), subsidyReversal: String(Math.max(-consTotals.subsidyCny, 0)),
          subsidiesIncludedInGross: false, withheldTaxIncludedInGross: false,
          selfRemitTaxNet: String(consTotals.selfRemitTaxCny), reserveChange: String(consTotals.reserveCny),
          actualPayout: consTotals.payoutEvidenceCount ? String(consTotals.payoutCny) : '', declaredVatSales: declaredCny || '',
        })
      }

      const renderThresholdSidebar = (isEmpty) => {
        const rollingSales = thresholdsApplicable ? Number(r12.totalNetSalesCny || 0) : (consTotals ? Number(consTotals.netSalesCny || 0) : null)
        const gap5m = rollingSales != null ? Math.max(0, 5000000 - rollingSales) : null
        const pct5m = thresholdsApplicable ? Number(r12.threshold5mPct || 0) : (rollingSales != null ? (rollingSales / 5000000) * 100 : null)
        const pct75m = thresholdsApplicable ? Number(r12.taxYearCliff75mPct ?? r12.cliff75mPct ?? 0) : (rollingSales != null ? (rollingSales / 75000000) * 100 : null)
        const savedMonths = new Set((historyList || []).map((it) => String(it.month || '')).filter(Boolean))
        if (justArchivedMonth) savedMonths.add(justArchivedMonth)
        const baseYear = snapMonth ? Number(snapMonth.slice(0, 4)) : new Date().getFullYear()
        const savedYearNums = [...savedMonths]
          .filter((ym) => ym.startsWith(`${baseYear}-`))
          .map((ym) => Number(ym.slice(5, 7)))
          .filter((n) => n >= 1 && n <= 12)
        const minSavedM = savedYearNums.length ? Math.min(...savedYearNums) : null
        const maxSavedM = savedYearNums.length ? Math.max(...savedYearNums) : null
        const monthCells = Array.from({ length: 12 }, (_, idx) => {
          const m = idx + 1
          const ym = `${baseYear}-${String(m).padStart(2, '0')}`
          const hasRec = savedMonths.has(ym)
          const isGapBetweenSaved = !hasRec && minSavedM !== null && maxSavedM !== null && m > minSavedM && m < maxSavedM
          return { m, ym, status: hasRec ? 'rec' : isGapBetweenSaved ? 'miss' : 'wait' }
        })
        const missList = monthCells.filter((x) => x.status === 'miss').map((x) => x.m)

        return h(
          'aside',
          { className: 'ftx-card', 'aria-label': isZh ? '登记线提醒' : 'Threshold Monitor' },
          h(
            'div',
            { className: 'ftx-card-hd' },
            h('h2', null, r12?.snapshotCount ? (isZh ? `登记线提醒（${r12.snapshotCount} 份归档）` : `Threshold Monitor (${r12.snapshotCount} archived)`) : (isZh ? '登记线提醒' : 'Threshold Monitor')),
            hasHistory && h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer('history') }, isZh ? '管理归档' : 'Manage archives', h(Icon, { kind: 'chevRight', size: 14 })),
          ),
          historyError && h('div', { style: { fontSize: 13, color: 'var(--ftx-p1-fg)' } }, historyError),
          h(ThresholdMeter, {
            label: isEmpty ? (isZh ? '历史累计登记参考' : 'Archived 12m Ref.') : (thresholdsApplicable ? (isZh ? '滚动 12 个月' : 'Rolling 12 Months') : (isZh ? '当前批与 500 万对照' : 'Batch vs ¥5M Ref.')),
            badgeKind: 'ref',
            isZh,
            mainText: rollingSales != null ? fmtWan(rollingSales, isZh) : '—',
            subText: isZh ? ' / 500 万' : ' / ¥5M',
            pct: pct5m,
            warnPct: 80,
            noteText: rollingSales == null
              ? mixedSheets.length ? (isZh ? '账单混有多个币种，拆分后再计算' : 'Mixed currencies — split the file first') : (isZh ? '导入账单或选择已归档主体后自动计算' : 'Calculated after importing statements or selecting an entity')
              : (gap5m > 0
                ? (isZh ? `还差 ${fmtWan(gap5m, true)}${thresholdsApplicable ? '' : '（选择已归档单一主体查看完整 12 个月）'}` : `${fmtWan(gap5m, false)} below threshold${thresholdsApplicable ? '' : ' (select one entity for full 12m)'}`)
                : (isZh ? '已达 500 万登记参考额，建议提前核对应税口径' : 'Reached ¥5M reference — verify general taxpayer status')),
            isWarn: pct5m >= 80,
          }),
          !isEmpty &&
            h(ThresholdMeter, {
              label: h('span', null, isZh ? '本年度情景' : 'Annual Scenario', h('span', { className: 'ftx-nowrap' }, isZh ? '（7,500 万等值）' : ' (¥75M equiv.)')),
              badgeKind: 'est',
              isZh,
              mainText: pct75m == null ? '—' : `${pct75m.toFixed(1)}%`,
              subText: isZh ? ' · 按 4% 算' : ' · 4% est.',
              pct: pct75m,
              warnPct: 73.3,
              noteText: r12?.taxYear
                ? (isZh ? `${r12.taxYear} 年已归档 ${r12.taxYearMonthCount || r12.monthCount} 个月` : `${r12.taxYearMonthCount || r12.monthCount} months archived in ${r12.taxYear}`)
                : h('span', null, isZh ? '按 4% 核定情景估算，距 ' : '4% assessed estimate · ', h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft}d`),
              isWarn: pct75m >= 73.3,
            }),
          !isEmpty &&
            h(
              'div',
              { className: 'ftx-thr-block' },
              h(
                'div',
                { className: 'ftx-thr-top' },
                h('span', null, isZh ? `${baseYear} 年 12 个月归档` : `${baseYear} Monthly Archives`),
                h('span', null, savedYearNums.length === 0 ? (isZh ? '尚未归档' : 'None yet') : missList.length ? (isZh ? `中间缺 ${missList.length} 个月` : `${missList.length} gap(s)`) : (savedYearNums.length === 12 ? (isZh ? '已齐' : 'Complete') : (isZh ? `已归档 ${savedYearNums.length} 个月` : `${savedYearNums.length} archived`))),
              ),
              h(
                'div',
                { className: 'ftx-m-grid' },
                ...monthCells.map((cell) => h('span', { key: cell.ym, className: `ftx-m-cell ${cell.status === 'miss' ? 'miss' : cell.status === 'wait' ? 'wait' : ''}`, title: `${cell.ym} ${cell.status === 'rec' ? (isZh ? '已归档' : 'Archived') : cell.status === 'miss' ? (isZh ? '中间缺档' : 'Missing gap') : (isZh ? '未归档' : 'Not archived')}` }, cell.status === 'miss' ? (isZh ? '缺' : '!') : String(cell.m))),
              ),
              savedYearNums.length === 0
                ? h('div', { style: { marginTop: 8, fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '核完一个月，点「归档本月」就点亮一格' : 'Archive a checked month to light up a cell')
                : missList.length > 0 &&
                  h('div', { style: { marginTop: 8 } }, h('button', { type: 'button', className: 'ftx-link', onClick: () => fileInputRef.current?.click() }, isZh ? `补齐缺的 ${missList.length} 个月` : `Fill ${missList.length} missing month(s)`, h(Icon, { kind: 'chevRight', size: 14 }))),
            ),
        )
      }

      const renderArchiveForm = () =>
        h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '归档后将自动计入该主体的 12 个月滚动登记线与年度汇总，仅保存月度汇总数字与主体标签。'),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '归档月份', h('input', { type: 'month', value: snapMonth, disabled: snapSaving, readOnly: Boolean(data?.archiveMonth), onChange: (e) => { setSnapMonth(e.target.value); setSnapConflict(null) }, className: 'ftx-input' })),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '公司主体', h('input', { type: 'text', value: snapEntity, disabled: snapSaving, onChange: (e) => { setSnapEntity(e.target.value); setSnapKeyRenamed(false); setSnapKeyOwner(''); setSnapConflict(null) }, placeholder: '公司主体(防串账)', className: 'ftx-input' })),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '主体唯一编码 / 信用代码（同名必填）', h('input', { type: 'text', value: snapEntityKey, disabled: snapSaving, 'aria-label': '主体唯一编码', onChange: (e) => { setSnapEntityKey(e.target.value); setSnapKeyRenamed(false); setSnapKeyOwner(''); setSnapConflict(null) }, placeholder: '信用代码/entityKey(同名必填)', className: 'ftx-input' })),
          keyOwnerName &&
            h(
              'div',
              { 'data-testid': 'entity-key-owner', className: 'ftx-notice', role: 'alert', style: { padding: '10px 12px', fontSize: 13 } },
              h('div', null, `这个编码已归在「${keyOwnerName}」名下，继续归档会把两家的数字合到一起。`),
              h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12 } }, h('input', { type: 'checkbox', checked: snapKeyRenamed, onChange: (e) => setSnapKeyRenamed(e.target.checked) }), '是同一家公司改了名称'),
            ),
          matchingClaimedEntities.length > 0 && !snapEntityKey.trim() &&
            h(
              'div',
              { 'data-testid': 'entity-key-guard', className: 'ftx-notice', style: { padding: '10px 12px', fontSize: 13 } },
              h('div', null, `库内已有同名主体（${matchingClaimedEntities.length} 个编码），请复用已有主体编码或填写统一社会信用代码：`),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } },
                ...matchingClaimedEntities.map((ent) =>
                  h('button', { key: ent.entityKey, type: 'button', className: 'ftx-btn-sm', onClick: () => { setSnapEntityKey(ent.entityKey); setSnapDistinctNewEntity(false); setSnapMsg('') } }, `复用 [${ent.entityKey}]`),
                ),
                h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 12 } }, h('input', { type: 'checkbox', checked: snapDistinctNewEntity, onChange: (e) => setSnapDistinctNewEntity(e.target.checked) }), '新建同名独立法人(须填新信用代码)'),
              ),
            ),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '店铺 / 范围', h('input', { type: 'text', value: snapStore, disabled: snapSaving, onChange: (e) => { setSnapStore(e.target.value); setSnapConflict(null) }, placeholder: '店铺/范围', className: 'ftx-input' })),
          h('label', { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } }, '显示备注', h('input', { type: 'text', value: snapLabel, onChange: (e) => setSnapLabel(e.target.value), placeholder: '显示备注（改名不改归档身份）', className: 'ftx-input' })),
          h(
            'div',
            { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 } },
            h('select', { value: snapVatType, onChange: (e) => setSnapVatType(e.target.value), className: 'ftx-input', title: '增值税纳税人身份' }, h('option', { value: 'unknown' }, '增值税：未设'), h('option', { value: 'small_scale' }, '小规模纳税人'), h('option', { value: 'general' }, '一般纳税人')),
            h('select', { value: snapCitMode, onChange: (e) => setSnapCitMode(e.target.value), className: 'ftx-input', title: '企业所得税核定状态' }, h('option', { value: 'unknown' }, '所得税：未设'), h('option', { value: 'assessed_4pct' }, '4% 核定情景'), h('option', { value: 'audit_actual' }, '查账征收')),
          ),
          consTotals && consTotals.grossCny <= 0 && consTotals.netSalesCny <= 0 &&
            h('label', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: snapZeroSales, onChange: (e) => setSnapZeroSales(e.target.checked) }), '确认本月为零收入月份'),
          snapConflict &&
            h(
              'div',
              { className: 'ftx-notice', style: { fontSize: 13 } },
              h('div', null, snapConflict.conflictType === 'revision_conflict' ? '目标归档快照版本已过期（REVISION_CONFLICT），请刷新后重试。' : `此主体、店铺和月份已有 ${snapConflict.candidates.length} 份归档，请选择处理方式：`),
              h('select', { className: 'ftx-input', value: snapConflict.targetId, onChange: (e) => { const targetId = e.target.value; setSnapConflict((prev) => ({ ...prev, targetId })) }, 'aria-label': '选择要覆盖的归档' }, h('option', { value: '' }, '选择要覆盖的归档'), ...snapConflict.candidates.map((item) => h('option', { key: item.id, value: item.id }, `${item.month} · ${item.label || item.storeScope} · ${money(item.netSalesCny)} · ${item.savedAt}`))),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                snapConflict.conflictType === 'revision_conflict' && h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => refreshHistory() }, '刷新归档列表'),
                h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: !canArchive || !currentTarget || snapSaving, onClick: () => handleSaveSnapshot('replace', currentTarget) }, '覆盖替换原档'),
                h('button', { type: 'button', className: 'ftx-btn-sm', disabled: !canArchive || snapSaving, onClick: () => handleSaveSnapshot('append') }, '作为补充另存'),
                h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setSnapConflict(null) }, '取消'),
              ),
            ),
          h(
            'div',
            { style: { display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' } },
            h('button', { type: 'button', className: 'ftx-btn-pri', disabled: !canArchive || snapSaving, onClick: () => handleSaveSnapshot('check') }, snapSaving ? '归档中…' : '归档'),
            data?.archiveBlockReason && !canArchive && h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, data.archiveBlockReason),
          ),
          snapMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: snapMsg.includes('失败') ? 'var(--ftx-p0-fg)' : 'var(--ftx-ok)' } }, snapMsg),
        )

      const renderDrawerContent = () => {
        if (!activeDrawer) return null
        if (activeDrawer === 'net-consent') {
          return h(
            SideDrawer,
            { open: true, title: '联网查询说明', onClose: () => setActiveDrawer(null) },
            h('p', { style: { margin: 0, color: 'var(--ftx-mut)', fontSize: 14 } }, '点击「查出处」会向已绑定的 IMA 知识库检索政策条文。', h('strong', { style: { color: 'var(--ftx-ink)' } }, '只发送关键词，原始账单和金额绝不出本机。')),
            h(
              'div',
              { style: { display: 'flex', gap: 8, marginTop: 8 } },
              h('button', { type: 'button', className: 'ftx-btn-pri', onClick: () => { setNetConsent(true); safeWriteJson(NET_CONSENT_KEY, true); setActiveDrawer(null); if (pendingNetQuery) onOpenIma(pendingNetQuery) } }, '知道了，继续查出处'),
              h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => setActiveDrawer(null) }, '取消'),
            ),
          )
        }
        if (typeof activeDrawer === 'string' && activeDrawer.startsWith('source:')) {
          const k = activeDrawer.slice(7)
          const card = kpiCards.find((c) => c.key === k)
          if (!card) return null
          return h(
            SideDrawer,
            { open: true, title: `${card.label} · 来源`, onClose: () => setActiveDrawer(null) },
            h('div', { className: 'ftx-kv' }, h('span', null, '当前数值'), h('strong', { className: 'ftx-num' }, card.value)),
            h('div', { className: 'ftx-kv' }, h('span', null, '口径类型'), h(ConfidenceBadge, { kind: card.badge })),
            h(
              'div',
              { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 0', borderBottom: '1px solid var(--ftx-line-in)' } },
              h('span', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `使用文件（${(data?.summaries || []).length} 份）`),
              h(
                'div',
                { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
                ...(data?.summaries || []).map((s, idx) =>
                  h('span', { key: idx, className: 'ftx-pill ftx-num', style: { whiteSpace: 'nowrap' } }, `${s.platform || s.bankLabel || '对公银行'}（${s.rawRowCount || 0} 行）`),
                ),
              ),
            ),
            h('div', { className: 'ftx-kv' }, h('span', null, '总行数'), h('span', { className: 'ftx-num' }, `${totalRows} 行`)),
            h('div', { className: 'ftx-kv' }, h('span', null, '采用汇率'), h('span', { className: 'ftx-num' }, primaryFxLabel)),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)', lineHeight: 1.6 } }, h('strong', null, '计算说明：'), card.formula),
          )
        }
        if (activeDrawer === 'fx') {
          return h(
            SideDrawer,
            { open: true, title: '汇率设置', onClose: () => setActiveDrawer(null) },
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '修改汇率后需要重算，确保导出和归档使用的是同一口径。'),
            ...activeCcys.map((ccy) =>
              h(
                'label',
                { key: ccy, style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
                `${ccy} 折人民币汇率`,
                h('input', { type: 'number', step: 'any', min: 0, value: fxMap[ccy] ?? (source?.demo ? DEMO_FX[ccy] ?? '' : ''), onChange: (e) => { const value = e.target.value; fxEditVersion.current++; markInputsChanged(); setFxMap((prev) => ({ ...prev, [ccy]: value })) }, className: 'ftx-input' }),
              ),
            ),
            h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 } },
              h('button', { type: 'button', className: 'ftx-btn-pri', disabled: busy || !source, onClick: () => { setActiveDrawer(null); runParse(source, { confirmFx: true }) } }, !source?.demo && sheetCcys.length > 0 ? t.confirmFxBtn : t.recalcBtn),
              h('button', { type: 'button', className: 'ftx-btn-sec', disabled: fxSaving, onClick: () => handlePersistFxRates(false) }, t.saveFxDefault),
              h('button', { type: 'button', className: 'ftx-btn-sec', disabled: fxSaving, onClick: () => handlePersistFxRates(true) }, t.resetFxDefault),
            ),
            fxSaveMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: fxSaveMsg.includes('失败') ? 'var(--ftx-p0-fg)' : 'var(--ftx-ok)' } }, fxSaveMsg),
          )
        }
        if (activeDrawer === 'entity' || activeDrawer === 'archive' || activeDrawer === 'month') {
          return h(
            SideDrawer,
            { open: true, title: activeDrawer === 'archive' ? '归档本月' : '主体与月份设置', onClose: () => setActiveDrawer(null) },
            Boolean(histState.rolling12m?.entities?.length) &&
              h(
                'label',
                { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
                '按公司主体查看 12 个月登记线',
                h(
                  'select',
                  { value: activeEntityFilter, onChange: (e) => selectEntity(e.target.value), className: 'ftx-input', title: '按公司主体筛选滚动口径，防止多主体串账' },
                  h('option', { value: '' }, `全部主体 (${histState.history.length})`),
                  ...histState.rolling12m.entities.map((ent) => h('option', { key: ent.name, value: ent.name }, `${ent.name}${ent.unclaimed ? ' [旧档]' : ''} (${ent.count})`)),
                ),
              ),
            data && consTotals
              ? renderArchiveForm()
              : h('div', { className: 'ftx-tip' }, '导入本月账单并核对完成后，可在此设置主体并将本月归档。'),
          )
        }
        if (activeDrawer === 'files') {
          return h(
            SideDrawer,
            { open: true, title: `已识别文件（${data?.summaries?.length || 0} 份）`, onClose: () => setActiveDrawer(null) },
            h(
              'label',
              { style: { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 } },
              '手动指定通道格式（默认自动识别）',
              h(
                'select',
                { value: platform, onChange: (e) => { markInputsChanged(); setPlatform(e.target.value) }, className: 'ftx-input' },
                h('option', { value: 'auto' }, t.platformAuto),
                h('option', { value: 'amazon' }, 'Amazon'), h('option', { value: 'tiktok' }, 'TikTok Shop'), h('option', { value: 'temu' }, 'Temu'),
                h('option', { value: 'aliexpress' }, '速卖通 AliExpress'), h('option', { value: 'shopee' }, 'Shopee 虾皮'), h('option', { value: 'shopify' }, 'Shopify'),
                h('option', { value: 'paypal' }, 'PayPal'), h('option', { value: 'stripe' }, 'Stripe'), h('option', { value: 'shein' }, 'SHEIN 希音'),
                h('option', { value: 'walmart' }, 'Walmart 沃尔玛'), h('option', { value: 'lazada' }, 'Lazada'),
                h('option', { value: 'worldfirst' }, '万里汇 WorldFirst'), h('option', { value: 'payoneer' }, '派安盈 Payoneer'),
                h('option', { value: 'airwallex' }, '空中云汇 Airwallex'), h('option', { value: 'lianlian' }, '连连国际 LianLian'),
                h('option', { value: 'pingpong' }, 'PingPong'), h('option', { value: 'sunrate' }, '寻汇 SUNRATE'),
                h('option', { value: 'bank_receipt' }, '国内对公银行回单（招行/中行/工农建交）'),
              ),
            ),
            ...(data?.summaries || []).map((s, i) =>
              h('div', { key: i, className: 'ftx-kv' }, h('span', null, `${s.platform || s.bankLabel || '对公银行'}（${s.site || 'CN'}）`), h('span', { className: 'ftx-num' }, `${s.period} · ${s.rawRowCount || 0} 行`)),
            ),
            h(
              'div',
              { style: { display: 'flex', gap: 10, paddingTop: 6, borderTop: '1px solid var(--ftx-line-in)' } },
              h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => { setActiveDrawer(null); fileInputRef.current?.click() } }, '重新导入文件'),
              h('button', { type: 'button', className: 'ftx-link', onClick: () => { setActiveDrawer(null); handleDemo('v9') } }, t.runSample),
            ),
          )
        }
        if (activeDrawer === 'history') {
          return h(
            SideDrawer,
            { open: true, title: `已归档月份（${historyList.length} 份）`, onClose: () => setActiveDrawer(null) },
            h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: 6 } },
              h('button', { type: 'button', className: 'ftx-btn-sm on', onClick: handleExportTrendReport }, t.exportTrendHtml),
              h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setActiveDrawer(null); onJumpToCalc('vat_taxpayer_threshold', {}, false) } }, '核对 500 万登记'),
              h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setActiveDrawer(null); onJumpToCalc('cbec_assessed_cit', {}, false) } }, '试算 4% 核定'),
            ),
            ...historyList.slice(visibleHistoryPage * 12, (visibleHistoryPage + 1) * 12).map((it) => {
              const ent = it.entityName || '待认领'
              return h(
                'div',
                { key: it.id, className: 'ftx-kv', style: { alignItems: 'center' } },
                h('div', { className: 'ftx-hist-text' }, h('strong', null, `${it.month} · ${ent}`), h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `${it.storeScope || it.label || ''}${it.zeroSalesConfirmed ? ' [零收入]' : ''} · ${money(it.netSalesCny)}`)),
                h('button', { type: 'button', className: `ftx-btn-sm${pendingDeleteId === it.id ? ' danger' : ''}`, onBlur: () => setPendingDeleteId(''), onClick: () => { if (pendingDeleteId !== it.id) { setPendingDeleteId(it.id); return } setPendingDeleteId(''); handleDeleteSnapshot(it.id) } }, pendingDeleteId === it.id ? '确认删除' : '删除'),
              )
            }),
            lastHistoryPage > 0 &&
              h(
                'div',
                { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 } },
                h('button', { type: 'button', className: 'ftx-btn-sm', disabled: visibleHistoryPage === 0, onClick: () => setHistoryPage(visibleHistoryPage - 1) }, '上一页'),
                h('span', { className: 'ftx-num', style: { fontSize: 13 } }, `${visibleHistoryPage + 1} / ${lastHistoryPage + 1} 页`),
                h('button', { type: 'button', className: 'ftx-btn-sm', disabled: visibleHistoryPage === lastHistoryPage, onClick: () => setHistoryPage(visibleHistoryPage + 1) }, '下一页'),
              ),
          )
        }
        return null
      }

      const renderScopeBar = () =>
        h(
          'div',
          { className: 'ftx-scope' },
          h(
            'div',
            { className: 'ftx-scope-fields' },
            h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置主体', onClick: () => setActiveDrawer('entity') }, h('small', null, isZh ? '主体' : 'Entity'), h('span', null, displayEntity), h(Icon, { kind: 'chevDown', size: 14 })),
            h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置月份', onClick: () => setActiveDrawer('month') }, h('small', null, isZh ? '月份' : 'Month'), h('span', { className: 'ftx-num' }, displayMonth), h(Icon, { kind: 'chevDown', size: 14 })),
            h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '设置汇率', onClick: () => setActiveDrawer('fx') }, h('small', null, source?.demo ? (isZh ? '示例汇率' : 'Sample FX') : (isZh ? '汇率' : 'FX')), h('span', { className: 'ftx-num' }, primaryFxLabel), h(Icon, { kind: 'edit', size: 14 })),
            data && h('button', { type: 'button', className: 'ftx-chip', 'aria-label': '查看已识别文件', onClick: () => setActiveDrawer('files') }, h('small', null, isZh ? '文件' : 'Files'), h('span', { className: 'ftx-num' }, isZh ? `${data.summaries.length} 份已识别` : `${data.summaries.length} parsed`), h(Icon, { kind: 'chevDown', size: 14 })),
          ),
          h(
            'div',
            { className: 'ftx-scope-ops' },
            !data && !busy && h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => handleDemo('v9') }, t.runSample),
            data && !showDoneScreen && h('button', { type: 'button', className: 'ftx-btn-sec ftx-reimport-btn', onClick: () => fileInputRef.current?.click() }, isZh ? '再导入' : 'Re-import'),
            data && !showDoneScreen &&
              h(
                'button',
                { type: 'button', className: needsRecalc ? 'ftx-btn-sec' : 'ftx-btn-pri', disabled: !canExport || reportExporting, title: needsRecalc ? (isZh ? '口径已修改或汇率待确认，请先重算后再导出' : 'Confirm FX and recalculate before exporting') : '', onClick: () => setExportMenuOpen((v) => !v) },
                t.exportMenu,
                h(Icon, { kind: 'chevDown', size: 14 }),
              ),
            exportMenuOpen && canExport &&
              h(
                'div',
                { className: 'ftx-menu', role: 'menu' },
                h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => handleExportReport('html') }, h('span', null, t.exportHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
                h('button', { type: 'button', className: 'ftx-menu-item', disabled: rawAnomalyCount === 0, onClick: () => handleExportReport('csv') }, h('span', null, t.exportCsv), h('small', { style: { color: 'var(--ftx-weak)' } }, 'CSV')),
                h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => handleExportReport('md') }, h('span', null, t.exportMd), h('small', { style: { color: 'var(--ftx-weak)' } }, 'MD')),
                hasHistory && h('button', { type: 'button', className: 'ftx-menu-item', onClick: handleExportTrendReport }, h('span', null, t.exportTrendHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
                h('label', { className: 'ftx-menu-chk' }, h('input', { type: 'checkbox', checked: includeAppendix, onChange: (e) => setIncludeAppendix(e.target.checked) }), isZh ? '导出时附带参考指引附页' : 'Include reference appendix'),
              ),
          ),
        )

      const renderDoneView = () => {
        const doneYear = snapMonth ? Number(snapMonth.slice(0, 4)) : new Date().getFullYear()
        const curMonthNum = snapMonth ? Number(snapMonth.slice(5, 7)) : (new Date().getMonth() + 1)
        const savedSet = new Set((historyList || []).filter((it) => String(it.month || '').startsWith(`${doneYear}-`)).map((it) => Number(String(it.month).slice(5, 7))))
        if (justArchivedMonth && justArchivedMonth.startsWith(`${doneYear}-`)) savedSet.add(Number(justArchivedMonth.slice(5, 7)))
        const litCount = savedSet.size
        return h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
          h(
            'section',
            { className: 'ftx-card ftx-done' },
            h('div', { className: 'ftx-done-circle' }, h(Icon, { kind: 'edit', size: 24 })),
            h('div', { style: { fontSize: 18, fontWeight: 700 } }, isZh ? `${curMonthNum} 月事项已全部标记，待复核` : `Month ${curMonthNum}: all items marked, pending review`),
            h('div', { style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `${data.summaries.length} 份账单检出 ${unifiedIssues.length} 件事项，均由你手动标为已处理。系统没有收到或核验处理凭证，不代表问题已经解决。` : `${unifiedIssues.length} item(s) across ${data.summaries.length} files were marked done by you. No supporting evidence was received or verified by the system.`),
            h('div', { style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `${bankReviewText}。提交老板或用于申报前，请财务对照原始凭证复核。` : `${bankReviewText}. Have your accountant check the source documents before sharing or filing.`),
            consTotals && h('div', { className: 'ftx-num', style: { fontSize: 14, color: 'var(--ftx-mut)' } }, isZh ? `毛额 ${money(consTotals.grossCny)}，净销售额 ${money(consTotals.netSalesCny)}，平台放款 ${payoutKpiText}` : `Gross ${money(consTotals.grossCny)} · Net ${money(consTotals.netSalesCny)} · Payout ${payoutKpiText}`),
            h(
              'div',
              { style: { display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 } },
              h('button', { type: 'button', className: 'ftx-btn-pri', disabled: !canExport || reportExporting, onClick: () => handleExportReport('html') }, isZh ? '导出老板版核对单' : t.exportHtml),
              h('button', { type: 'button', className: 'ftx-btn-sec', disabled: !canExport || reportExporting || rawAnomalyCount === 0, onClick: () => handleExportReport('csv') }, isZh ? '导出财务明细 CSV' : t.exportCsv),
            ),
            h(
              'div',
              { style: { display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 } },
              h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer('archive') }, justArchivedMonth === snapMonth ? (isZh ? '本月已归档（修改归档）' : 'Archived (edit)') : (isZh ? '归档本月' : 'Archive this month')),
              h('button', { type: 'button', className: 'ftx-link', onClick: () => setViewMode('working') }, isZh ? '查看体检明细与原币表' : 'View check details', h(Icon, { kind: 'chevRight', size: 14 })),
            ),
            h(
              'div',
              { className: 'ftx-yr', 'aria-label': isZh ? `${doneYear} 年 12 个月归档格子` : `${doneYear} monthly archive grid` },
              ...Array.from({ length: 12 }, (_, i) => {
                const m = i + 1
                const isLit = savedSet.has(m)
                const isJust = justArchivedMonth === `${doneYear}-${String(m).padStart(2, '0')}`
                return h('span', { key: m, className: `ftx-yr-cell${isJust ? ' lit' : isLit ? '' : ' wait'}` }, String(m))
              }),
            ),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? `归档后点亮本月，${doneYear} 年 12 格已点亮 ${litCount} 格` : `${litCount} of 12 months archived for ${doneYear}`),
          ),
          h(
            'div',
            { className: 'ftx-tip', style: { justifyContent: 'space-between' } },
            h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' } }, h('i', { className: 'ftx-dot' }), isZh ? '下一件事：离 ' : 'Next: ', h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft} days`),
            typeof onJumpToAnnual === 'function' && h('button', { type: 'button', className: 'ftx-link', onClick: onJumpToAnnual }, isZh ? '去年度汇总看看' : 'Open Annual & Archives', h(Icon, { kind: 'chevRight', size: 14 })),
          ),
        )
      }

      return h(
        'div',
        {
          style: { display: 'flex', flexDirection: 'column', gap: 14 },
          onDragOver: (e) => { e.preventDefault(); setDragging(true) },
          onDragLeave: () => setDragging(false),
          onDrop: (e) => { e.preventDefault(); setDragging(false); handleFiles(e.dataTransfer?.files) },
        },
        h('input', { ref: fileInputRef, type: 'file', multiple: true, accept: '.csv,.tsv,.txt,.xlsx,.xlsm,.zip', style: { display: 'none' }, onChange: (e) => { handleFiles(e.target.files); e.target.value = '' } }),
        renderScopeBar(),
        // 规则 5：出错给办法（包含出错文件名与不完整解析位置详情）
        (err || hasPartialCoverage || mixedSheets.length > 0 || data?.consolidated?.missingCurrencies?.includes('待确认币种')) &&
          h(
            'div',
            { className: 'ftx-notice', role: 'alert' },
            h(
              'div',
              { className: 'ftx-notice-row' },
              h(Icon, { kind: 'alert', size: 16 }),
              h('div', { style: { flex: 1, minWidth: 220 } },
                err
                  ? friendlyParseError(err, lastUploadedNames, failedCoverage, isZh)
                  : hasPartialCoverage
                    ? (() => {
                        const skipped = describeSkippedFiles(lastUploadedNames, data.coverage, isZh)
                        const broken = data.coverage.files.filter((f) => f.status !== 'parsed' && f.code !== 'EMPTY_FILE' && f.code !== 'DUPLICATE_FILE')
                        if (!broken.length) return skipped + (isZh ? '请去掉这些文件后重新导入，才能导出和归档。' : ' Remove them and re-import to export or archive.')
                        const failedNames = collectFailedFileNames('', lastUploadedNames, { files: broken })
                        const cnt = broken.length
                        const namePart = failedNames.length ? `（${failedNames.join(isZh ? '、' : ', ')}）` : ''
                        return isZh
                          ? `${skipped}本批有 ${cnt} 份文件${namePart}未完整识别。请从平台重新导出 CSV，再整批导入。下方只含已识别的内容，补齐前不能导出或归档。`
                          : `${skipped}${cnt} file(s)${namePart} were partially parsed. Re-export raw CSV and re-import the whole batch. Results below cover recognized data only; export and archive stay locked.`
                      })()
                    : mixedSheets.length > 0
                      ? (isZh
                        ? `${mixedSheets.map((m) => `${m.platform}（${m.currencies.join('、')}）`).join('；')} 混有多个币种，不能直接相加，已停止合计和人民币汇总。请按币种拆成多份后重新导入。`
                        : `${mixedSheets.map((m) => `${m.platform} (${m.currencies.join(', ')})`).join('; ')} mixes currencies, so totals and the CNY summary are withheld. Split by currency and re-import.`)
                    : (isZh ? '账单中有未确认的币种，请在原表核对币种后重新导入。' : 'Unrecognized currency detected — verify currency column and re-import.'),
              ),
              h(
                'div',
                { style: { display: 'inline-flex', gap: 12, flexShrink: 0 } },
                h('button', { type: 'button', className: 'ftx-link', onClick: () => fileInputRef.current?.click() }, isZh ? '重新选择' : 'Choose again'),
                err && h('button', { type: 'button', className: 'ftx-link', onClick: () => { setErr(''); setFailedCoverage(null) } }, isZh ? '先跳过' : 'Dismiss'),
                err && h('button', { type: 'button', className: 'ftx-link', onClick: () => setShowErrDetail((v) => !v) }, showErrDetail ? (isZh ? '收起详情' : 'Hide details') : (isZh ? '详情' : 'Details')),
              ),
            ),
            showErrDetail && err &&
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 6, padding: '8px 12px', borderRadius: 8, background: 'var(--ftx-card)', border: '1px solid var(--ftx-p1-line)', color: 'var(--ftx-mut)', fontSize: 13 } },
                h('div', null, err),
                h(CoverageDetails, { coverage: failedCoverage }),
              ),
            !err && hasPartialCoverage && h(CoverageDetails, { coverage: data.coverage }),
          ),
        // 解析中状态
        busy &&
          h(
            'section',
            { className: 'ftx-card', style: { padding: '24px 20px' } },
            h(
              'div',
              { className: 'ftx-hero' },
              h('div', { className: 'ftx-hero-ico info' }, h(Icon, { kind: 'refresh', size: 16 })),
              h('div', { className: 'ftx-hero-copy' },
                h('h2', { className: 'ftx-hero-title' }, parseProgress ? (isZh ? `正在读取 ${parseProgress.idx} / ${parseProgress.total}：${parseProgress.name}` : `Reading ${parseProgress.idx} / ${parseProgress.total}: ${parseProgress.name}`) : t.parsing),
                h('p', { className: 'ftx-hero-sub' }, isZh ? '全程在本机内存计算，原始账单不会离开你的电脑' : 'Computed locally in memory — raw statements never leave your device'),
              ),
              h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => { invalidateParse(); setBusy(false); setParseProgress(null) } }, isZh ? '取消' : 'Cancel'),
            ),
            h('div', { className: 'ftx-prog-track', style: { height: 8 } }, h('div', { className: 'ftx-prog-fill', style: { width: parseProgress ? `${Math.round((parseProgress.idx / Math.max(1, parseProgress.total)) * 100)}%` : '60%', background: 'var(--ftx-ink)' } })),
          ),
        // 打开时（空态）
        !busy && !data &&
          h(
            'div',
            { className: 'ftx-two' },
            h(
              'section',
              { className: 'ftx-card' },
              h('div', { style: { fontSize: 16, fontWeight: 700 } }, t.dropTitle),
              h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.dropSub),
              h(
                'div',
                { className: `ftx-drop${dragging ? ' is-drag' : ''}` },
                h('span', { style: { color: 'var(--ftx-mut)' } }, h(Icon, { kind: 'upload', size: 22 })),
                h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '把文件拖到这里，或者' : 'Drop files here, or'),
                h('button', { type: 'button', className: 'ftx-btn-pri', onClick: () => fileInputRef.current?.click() }, t.pickFiles),
                h('div', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '全程在本机，不上传' : 'Local only — never uploaded'),
              ),
              hasHistory &&
                h('div', { className: 'ftx-tip' }, h('i', { className: 'ftx-dot' }), isZh ? `上次核到 ${histState.history[0]?.month || '近期月份'}，历史结果在「年度汇总与归档」里` : `Last archived: ${histState.history[0]?.month || 'recent'} — view history in Annual & Archives`),
              h('div', { style: { fontSize: 14, fontWeight: 600, marginTop: 4 } }, isZh ? '体检会查这些' : 'What gets checked'),
              h(
                'div',
                { className: 'ftx-chk-list' },
                h('span', null, h('i', null), isZh ? '结汇有没有进个人账户' : 'Payouts to personal accounts'),
                h('span', null, h('i', null), isZh ? '两种模式有没有混在一张表' : 'Mixed managed & self-operated modes'),
                h('span', null, h('i', null), isZh ? '余额有没有直接付海外广告' : 'Direct ad/expense spend from balance'),
                h('span', null, h('i', null), isZh ? '2027 FBA 新费用项' : '2027 FBA fee items'),
                h('span', null, h('i', null), isZh ? '银行回单对不对得上' : 'Corporate bank receipt 5-key match'),
              ),
            ),
            renderThresholdSidebar(true),
          ),
        // 完成态
        showDoneScreen && renderDoneView(),
        // 处理中 / 汇率已改态
        !busy && data && !showDoneScreen &&
          h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
            // 规则 3、4：结论条（或汇率修改重算条）
            needsRecalc
              ? h(
                  'section',
                  { className: 'ftx-card ftx-hero', style: { borderColor: 'var(--ftx-p1-line)' } },
                  h('div', { className: 'ftx-hero-ico' }, h(Icon, { kind: 'alert', size: 16 })),
                  h('div', { className: 'ftx-hero-copy' },
                    h('h2', { className: 'ftx-hero-title' }, data?.fxConfirmationNeeded && !inputsChanged ? (isZh ? '请先确认汇率再重算' : 'Confirm FX rates to recalculate') : (isZh ? '汇率或口径改了，数字要重算' : 'FX or inputs changed — recalculate')),
                    h('p', { className: 'ftx-hero-sub' }, isZh ? '重算完成前暂时不能导出或归档，避免出现旧口径数字' : 'Export and archive are paused until recalculated with updated rates'),
                  ),
                  h(
                    'div',
                    { style: { display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' } },
                    data?.fxConfirmationNeeded && !inputsChanged &&
                      h('button', { type: 'button', className: 'ftx-btn-sec', onClick: () => setActiveDrawer('fx') }, isZh ? '填写汇率' : 'Edit FX'),
                    h('button', { type: 'button', className: 'ftx-btn-pri', disabled: busy || !source, onClick: () => runParse(source, { confirmFx: true }) }, !source?.demo && sheetCcys.length > 0 ? t.confirmFxBtn : t.recalcBtn),
                  ),
                )
              : h(
                  'section',
                  { className: 'ftx-card ftx-hero' },
                  h('div', { className: `ftx-hero-ico${p0OpenCount === 0 && !mixedSheets.length && !resultIncomplete ? ' ok' : ''}` }, h(Icon, { kind: p0OpenCount === 0 && !mixedSheets.length && !resultIncomplete ? 'check' : 'alert', size: 16 })),
                  h('div', { className: 'ftx-hero-copy' },
                    h('h2', { className: 'ftx-hero-title' }, mixedSheets.length ? (isZh ? '账单混有多个币种，先拆分再导入' : 'Mixed currencies — split the file and re-import') : p0OpenCount > 0 ? (isZh ? `还有 ${p0OpenCount} 件要先处理` : `${p0OpenCount} priority item(s) to handle first`) : resultIncomplete ? (isZh ? '账单还没识别全，暂时没有核对结论' : 'Import incomplete — no conclusion yet') : (openIssues.length > 0 ? (isZh ? `没有待标记的先处理事项，还有 ${openIssues.length} 件可留意` : `No open priority items — ${openIssues.length} note(s) left`) : unifiedIssues.length > 0 ? (isZh ? '事项已全部标记，待人工复核' : 'All items marked — pending review') : (isZh ? '未检出需要处理的事项' : 'No items to handle found'))),
                    h('p', { className: 'ftx-hero-sub' }, mixedSheets.length ? (isZh ? '拆分前不出合计，离 ' : 'No totals until split · ') : p0OpenCount > 0 ? (isZh ? '请先处理并留好凭证，离 ' : 'Handle these and keep evidence · ') : resultIncomplete ? (isZh ? '先按上面的提示补齐再看结果，离 ' : 'Complete the import first · ') : (isZh ? '核对单供人工复核，离 ' : 'Report is for manual review · '), h('span', { className: 'ftx-nowrap ftx-num' }, deadline.dateStr), isZh ? ` 报送还有 ${deadline.daysLeft} 天` : ` filing in ${deadline.daysLeft}d`),
                  ),
                  unifiedIssues.length > 0 &&
                    h(
                      'div',
                      { className: 'ftx-hero-prog' },
                      h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--ftx-mut)', marginBottom: 4 } }, h('span', null, isZh ? '标记进度' : 'Marked'), h('span', { className: 'ftx-num' }, isZh ? `已标记 ${unifiedIssues.length - openIssues.length} / ${unifiedIssues.length}` : `${unifiedIssues.length - openIssues.length} / ${unifiedIssues.length}`)),
                      h('div', { className: 'ftx-prog-track' }, h('div', { className: 'ftx-prog-fill', style: { width: `${Math.round(((unifiedIssues.length - openIssues.length) / unifiedIssues.length) * 100)}%` } })),
                    ),
                ),
            // 4 张核心数字卡（规则 6、7）
            h(
              'section',
              { className: 'ftx-kpi-grid', 'aria-label': isZh ? '核心汇总数字' : 'Key Summary Figures' },
              ...kpiCards.map((c) =>
                h(
                  'div',
                  { key: c.key, className: 'ftx-kpi' },
                  h('div', { className: 'ftx-kpi-lbl' }, c.label),
                  h('div', { className: 'ftx-kpi-val' }, h('span', { className: 'ftx-nowrap' }, c.value), c.pct && h('span', { className: 'ftx-kpi-pct ftx-nowrap' }, c.pct)),
                  h('div', { className: 'ftx-kpi-foot' }, c.value !== '—' && h(ConfidenceBadge, { kind: c.badge, isZh }), h('button', { type: 'button', className: 'ftx-link', onClick: () => setActiveDrawer(`source:${c.key}`) }, c.footLink, h(Icon, { kind: 'chevRight', size: 14 }))),
                ),
              ),
            ),
            // 「更多数字」折叠区
            fundChain &&
              h(
                'div',
                { className: 'ftx-fold' },
                h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.more, onClick: () => setFolds((f) => ({ ...f, more: !f.more })) },
                  h('span', null, isZh ? '更多数字' : 'More Figures'),
                  h('span', { className: 'ftx-fold-meta ftx-num' }, isZh ? `结汇入账折合 ${fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—'}，转出企业户 ${fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—'}` : `Wallet ${fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—'} · Corporate ${fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—'}`),
                  h(Icon, { kind: 'chevDown', size: 15 }),
                ),
                folds.more &&
                  h(
                    'div',
                    { className: 'ftx-fold-body' },
                    h(
                      'div',
                      { className: 'ftx-chain-grid ftx-num' },
                      h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '结汇通道入账折合（不计入销售）' : 'Wallet Inbound (excl. sales)'), h('b', { style: { fontSize: 17 } }, fundChain.stage2WalletInboundCny != null ? money(fundChain.stage2WalletInboundCny) : '—')),
                      h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '钱包转出企业户' : 'Corporate Withdrawals'), h('b', { style: { fontSize: 17 } }, fundChain.stage3CorporateRepatriatedCny != null ? money(fundChain.stage3CorporateRepatriatedCny) : '—')),
                      h('div', { className: 'ftx-chain-cell' }, h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)' } }, isZh ? '结汇通道手续费 / 平台退款' : 'Wallet Fees / Refunds'), h('b', { style: { fontSize: 17 } }, `${fundChain.walletFeesCny != null ? money(fundChain.walletFeesCny) : '—'} / ${consTotals ? money(consTotals.refundCny) : '—'}`)),
                    ),
                  ),
              ),
            // 左 2/3 体检结果 + 右 1/3 登记线提醒
            h(
              'div',
              { className: 'ftx-two' },
              renderCheckResultCard({
                t, isZh, issues: unifiedIssues, resolvedSet, onToggleResolve, expandedGuideId,
                onToggleGuide: (id) => setExpandedGuideId((cur) => (cur === id ? null : id)),
                showDoneList, onToggleDoneList: () => setShowDoneList((v) => !v),
                page: anomalyPage, onPageChange: setAnomalyPage, pageSize: 5,
                sevFilter, onSeverityFilter: (lv) => { setSevFilter(lv); setAnomalyPage(0) },
                onAskSource, onCopyGuide: onCopyText, copiedKey, hasPartialCoverage,
                onEnterDone: data.consolidated?.ready === false ? undefined : () => setViewMode('done'),
              }),
              renderThresholdSidebar(false),
            ),
            // 下方 3 个折叠区：三段资金链核对 / 原币对账明细 / 申报对比
            fundChain &&
              h(
                'div',
                { className: 'ftx-fold' },
                h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.chain, onClick: () => setFolds((f) => ({ ...f, chain: !f.chain })) },
                  h('span', null, isZh ? '三段资金链核对' : 'Three-Step Fund Chain'),
                  h('span', { className: 'ftx-fold-meta ftx-num' }, fundChain.stage3?.stage3MatchedCny != null ? (isZh ? `已核销银行实收 ${money(fundChain.stage3.stage3MatchedCny)}，在途 ${money(fundChain.stage3.inTransitUnmatchedCny)}` : `Verified ${money(fundChain.stage3.stage3MatchedCny)} · In-transit ${money(fundChain.stage3.inTransitUnmatchedCny)}`) : (isZh ? '平台放款 → 结汇通道入账 → 银行回单' : 'Payout → Wallet → Corporate Bank')),
                  h(Icon, { kind: 'chevDown', size: 15 }),
                ),
                folds.chain && h('div', { className: 'ftx-fold-body' }, renderStage3FundChainPanel({ fc: fundChain })),
              ),
            h(
              'div',
              { className: 'ftx-fold' },
              h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.origin, onClick: () => setFolds((f) => ({ ...f, origin: !f.origin })) },
                h('span', null, isZh ? '原币对账明细' : 'Original-Currency Breakdown'),
                h('span', { className: 'ftx-fold-meta ftx-num' }, isZh ? `${data.summaries.length} 份账单（共 ${totalRows} 行）` : `${data.summaries.length} files (${totalRows} rows)`),
                h(Icon, { kind: 'chevDown', size: 15 }),
              ),
              folds.origin && h('div', { className: 'ftx-fold-body' }, renderOriginReconcilePanel({ t, isZh, data, isWalletOnly, busy, inputsChanged, hasPartialCoverage, consTotals, onJumpBridge: jumpBridge })),
            ),
            !isWalletOnly &&
              h(
                'div',
                { className: 'ftx-fold' },
                h('button', { type: 'button', className: 'ftx-fold-btn', 'aria-expanded': folds.declare, onClick: () => setFolds((f) => ({ ...f, declare: !f.declare })) },
                  h('span', null, isZh ? '申报对比' : 'Filing Comparison'),
                  h('span', { className: 'ftx-fold-meta ftx-num' }, declDiag ? (isZh ? `已申报 ${declaredCny ? money(Number(declaredCny)) : '—'}，差额 ${money(declDiag.unexplainedSalesGap)}` : `Filed ${declaredCny ? money(Number(declaredCny)) : '—'} · Diff ${money(declDiag.unexplainedSalesGap)}`) : (isZh ? '输入当期已申报额进行对比' : 'Enter filed sales to compare')),
                  h(Icon, { kind: 'chevDown', size: 15 }),
                ),
                folds.declare &&
                  h(
                    'div',
                    { className: 'ftx-fold-body' },
                    h(
                      'div',
                      { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
                      h('label', { style: { fontSize: 13, color: 'var(--ftx-mut)', display: 'inline-flex', alignItems: 'center', gap: 8 } }, t.declaredLabel, h('input', { type: 'number', placeholder: isZh ? '例如 400000' : 'e.g. 400000', value: declaredCny, onChange: (e) => { markInputsChanged(); setDeclaredCny(e.target.value) }, className: 'ftx-input', style: { width: 150 } })),
                      h('button', { type: 'button', className: 'ftx-btn-sec', disabled: busy || !source, onClick: () => runParse(source, { confirmFx: true }) }, t.recalcBtn),
                      declDiag && h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-p1-fg)', fontWeight: 600 } }, `${t.salesGap}：${money(declDiag.unexplainedSalesGap)}（${declDiag.nettingTrapDetected ? (isZh ? '需核对是否按净回款报税' : 'Check if filed on net payout') : (isZh ? '需核对跨口径差额' : 'Review cross-basis difference')}）`),
                    ),
                  ),
              ),
          ),
        // 规则 12：安静底栏（用秒，不用 ms 和 Token）
        h(
          'div',
          { className: 'ftx-foot' },
          h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), data ? (isZh ? `本机计算，${fmtSecLabel(data.elapsedMs, true)} · 换一批账单需重填主体` : `Local compute, ${fmtSecLabel(data.elapsedMs, false)} · Entity resets per batch`) : (isZh ? '本机离线计算 · 换一批账单需重填主体' : 'Local offline compute · Entity resets per batch')),
          h('span', { className: 'ftx-num' }, isZh ? '结果供人工核查' : 'For manual verification'),
        ),
        renderDrawerContent(),
      )
    }

    // ── module: src/client/tab_calc.js ──
    // Tab 2: 14 Deterministic Tax Calculators (Scheme C: searchable sidebar, verified badge, expandable formula & policy refs).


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

    function CalculatorTab({ t, isZh, onCopyText, copiedKey, calcSeed, onOpenIma, localResetNonce = 0 }) {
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

    // ── module: src/client/tab_annual.js ──
    // Tab 3: Annual Q1-Q4 Summary, 2027-01-31 3-Jurisdiction Filing Check, Entity Reassignment & SHA-256 Backup (Scheme C).


    const STATUS_BADGE = {
      ok: { zh: '已达标', en: 'OK', cls: 'ok' },
      warn: { zh: '需留意', en: 'WARN', cls: 'p1' },
      pending_data: { zh: '待补资料', en: 'PENDING DATA', cls: 'p1' },
      danger: { zh: '先处理', en: 'ALERT', cls: 'p0' },
      pending: { zh: '待录', en: 'PENDING', cls: '' },
      not_applicable: { zh: '不适用', en: 'N/A', cls: '' },
    }

    function buildAnnualQuery(params) {
      return Object.entries(params)
        .filter(([, v]) => v !== undefined && v !== null && v !== '')
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
        .join('&')
    }

    function AnnualArchiveTab({ active, localResetNonce = 0, t, isZh, onOpenIma }) {
      const [year, setYear] = useState('2026')
      const [entityKey, setEntityKey] = useState('')
      const [loadedSummary, setSummary] = useState(null)
      const summary = String(loadedSummary?.year) === year &&
        (loadedSummary.filters?.entityKey || '') === entityKey ? loadedSummary : null
      const [historyList, setHistoryList] = useState([])
      const [busy, setBusy] = useState(false)
      const [exportMenuOpen, setExportMenuOpen] = useState(false)
      const [sourceCard, setSourceCard] = useState(null)
      const [exporting, setExporting] = useState(false)
      const [includeAppendix, setIncludeAppendix] = useState(false)
      const [err, setErr] = useState('')
      const [infoMsg, setInfoMsg] = useState('')
      const [reassignTarget, setReassignTarget] = useState(null)
      const [reassignEntity, setReassignEntity] = useState('')
      const [reassignEntityKey, setReassignEntityKey] = useState('')
      const [reassignShop, setReassignShop] = useState('')
      const [reassignEuOrders, setReassignEuOrders] = useState('')
      const [reassignUsTxns, setReassignUsTxns] = useState('')
      const [reassignConflict, setReassignConflict] = useState(null)
      const [reassignBusy, setReassignBusy] = useState(false)
      const [importMode, setImportMode] = useState('merge_skip')
      const [backupBusy, setBackupBusy] = useState(false)
      const [backupMsg, setBackupMsg] = useState('')
      const [startLoad] = useLatestRequest()
      const [startExport] = useLatestRequest()
      const [startReassign] = useLatestRequest()
      const manualYearRef = useRef(false)
      const inferredYearRef = useRef(false)

      const loadAnnual = useCallback(async (targetYear = year, targetEntity = entityKey) => {
        const req = startLoad()
        setBusy(true)
        setErr('')
        try {
          const qs = buildAnnualQuery({ year: String(targetYear), entityKey: targetEntity || undefined })
          const [annualRes, histRes] = await Promise.all([
            callApi(`/history/annual?${qs}`, { signal: req.signal }),
            callApi('/history', { signal: req.signal }),
          ])
          if (!req.isCurrent()) return
          const nextHistory = Array.isArray(histRes?.history) ? histRes.history : []
          setSummary(annualRes?.summary || null)
          setHistoryList(nextHistory)
          if (!inferredYearRef.current && !manualYearRef.current && nextHistory.length > 0) {
            inferredYearRef.current = true
            const months = nextHistory.map((x) => String(x.month || '').trim()).filter((m) => /^\d{4}-\d{2}/.test(m)).sort()
            const latestYear = months.length > 0 ? months[months.length - 1].slice(0, 4) : ''
            if (/^\d{4}$/.test(latestYear) && Number(latestYear) >= 2025 && Number(latestYear) <= 2035 && latestYear !== String(targetYear)) {
              setYear(latestYear)
            }
          }
        } catch (e) {
          if (req.isCurrent()) setErr(e.message || (isZh ? '读取年度汇总失败' : 'Failed to load annual summary'))
        } finally {
          if (req.isCurrent()) setBusy(false)
        }
      }, [year, entityKey, startLoad, isZh])

      useEffect(() => {
        if (!localResetNonce) return
        manualYearRef.current = false
        inferredYearRef.current = false
        setEntityKey(''); setSummary(null); setHistoryList([])
        setReassignTarget(null); setReassignConflict(null); setBackupMsg(''); setInfoMsg(''); setErr('')
        if (active) loadAnnual(year, '')
      }, [localResetNonce, active, year, loadAnnual])

      useEffect(() => {
        if (!active) return
        loadAnnual(year, entityKey)
      }, [active, year, entityKey, loadAnnual])

      const handleExportAnnual = async (format) => {
        const req = startExport()
        setExporting(true)
        setErr('')
        try {
          const qs = buildAnnualQuery({
            year: String(year),
            entityKey: entityKey || undefined,
            format,
            includeResourceAppendix: includeAppendix ? 'true' : 'false',
          })
          const res = await callApi(`/history/annual?${qs}`, { signal: req.signal })
          if (!req.isCurrent()) return
          if (typeof res?.content !== 'string') throw new Error('服务未返回年度报表内容')
          downloadText(res.content, res.filename || `fintax-annual-${year}.${format}`, res.mimeType || (format === 'html' ? 'text/html;charset=utf-8' : 'text/markdown;charset=utf-8'))
          setInfoMsg(isZh ? `已导出 ${year} 年度报表（${format.toUpperCase()}）` : `Exported ${year} annual report (${format.toUpperCase()})`)
        } catch (e) {
          if (req.isCurrent()) setErr(e.message || '导出年度报表失败')
        } finally {
          if (req.isCurrent()) setExporting(false)
        }
      }

      const openReassign = (entry) => {
        setReassignTarget(entry)
        setReassignEntity(entry.entityLabel && entry.entityLabel !== '待认领' ? entry.entityLabel : '')
        setReassignEntityKey('')
        setReassignShop(entry.shopLabel || entry.storeScope || '')
        setReassignEuOrders(entry.euOrderCount != null ? String(entry.euOrderCount) : '')
        setReassignUsTxns(entry.usTransactionCount != null ? String(entry.usTransactionCount) : '')
        setReassignConflict(null)
        setInfoMsg('')
        setErr('')
      }

      const submitReassign = async (force = false) => {
        if (!reassignTarget || !reassignEntity.trim()) return
        const req = startReassign()
        setReassignBusy(true)
        setErr('')
        try {
          const origLabel = reassignTarget.entityLabel || reassignTarget.entityName || ''
          const nextEntityLabel = reassignEntity.trim()
          const explicitKey = reassignEntityKey.trim()
          const sameClaimedEntity = !explicitKey &&
            reassignTarget.ownershipStatus === 'claimed' &&
            Boolean(reassignTarget.entityKey) &&
            nextEntityLabel === origLabel
          const euOrdTrim = reassignEuOrders.trim()
          const usTxnTrim = reassignUsTxns.trim()
          const origEuStr = reassignTarget.euOrderCount != null ? String(reassignTarget.euOrderCount) : ''
          const origUsStr = reassignTarget.usTransactionCount != null ? String(reassignTarget.usTransactionCount) : ''
          const res = await callApi('/history/reassign', {
            method: 'POST',
            signal: req.signal,
            body: JSON.stringify({
              archiveId: reassignTarget.id,
              ...(explicitKey
                ? { entityKey: explicitKey, entityLabel: nextEntityLabel }
                : sameClaimedEntity
                  ? { entityKey: reassignTarget.entityKey, entityLabel: nextEntityLabel }
                  : { entityLabel: nextEntityLabel }),
              shopLabel: reassignShop.trim() || undefined,
              ...(euOrdTrim !== origEuStr ? { euOrderCount: euOrdTrim === '' ? null : Number(euOrdTrim) } : {}),
              ...(usTxnTrim !== origUsStr ? { usTransactionCount: usTxnTrim === '' ? null : Number(usTxnTrim) } : {}),
              expectedRevision: reassignTarget.revision || undefined,
              force,
            ...(force ? { expectedCollisions: (reassignConflict?.conflicts || []).map(({ id, revision }) => ({ id, revision })) } : {}),
            }),
          })
          if (!req.isCurrent()) return
          setReassignTarget(null)
          setReassignConflict(null)
          setInfoMsg(res.overwritten ? '已覆盖并完成主体重分配' : '已完成主体认领与重分配')
          await loadAnnual(year, entityKey)
        } catch (e) {
          if (!req.isCurrent()) return
          if (e.status === 409 && e.data?.conflict) setReassignConflict(e.data)
          else setErr(e.message || '主体重分配失败')
        } finally {
          if (req.isCurrent()) setReassignBusy(false)
        }
      }

      const handleExportBackup = async () => {
        setBackupBusy(true); setBackupMsg(''); setErr('')
        try {
          const res = await callApi('/history/backup')
          const content = JSON.stringify(res.backup || res, null, 2)
          downloadText(content, res.filename || 'dsh-fintax-history-backup.json', 'application/json;charset=utf-8')
          setBackupMsg(isZh ? `已导出 ${res.backup?.recordCount ?? 0} 条归档备份（含 SHA-256 校验）` : `Exported ${res.backup?.recordCount ?? 0} archived records`)
        } catch (e) {
          setErr(e.message || '导出备份失败')
        } finally {
          setBackupBusy(false)
        }
      }

      const handleImportBackupFile = async (file) => {
        if (!file) return
        setBackupBusy(true); setBackupMsg(''); setErr('')
        try {
          const rawText = await readTextFile(file)
          const parsed = JSON.parse(rawText)
          const res = await callApi('/history/backup', {
            method: 'POST',
            body: JSON.stringify({ backup: parsed, mode: importMode, verifyChecksum: true }),
          })
          setBackupMsg(isZh
            ? `备份导入完成：新增 ${res.imported ?? 0} 条，跳过 ${res.skipped ?? 0} 条，覆盖 ${res.overwritten ?? 0} 条（库内共 ${res.totalInStore ?? 0} 条）`
            : `Import done: +${res.imported ?? 0} / skipped ${res.skipped ?? 0} / overwritten ${res.overwritten ?? 0}`)
          await loadAnnual(year, entityKey)
        } catch (e) {
          setErr(`导入备份失败：${e.message}`)
        } finally {
          setBackupBusy(false)
        }
      }

      const years = [...new Set(['2025', '2026', '2027', ...historyList.map((x) => String(x.month || '').slice(0, 4)).filter((y) => /^\d{4}$/.test(y))])].sort()
      const entities = (String(loadedSummary?.year) === year ? loadedSummary?.availableEntities : null) || []
      const entityLabelCounts = new Map()
      for (const ent of entities) entityLabelCounts.set(ent.entityLabel, (entityLabelCounts.get(ent.entityLabel) || 0) + 1)
      const cards = summary?.threeJurisdictions?.cards || []
      const quarters = summary?.quarters || []
      const byEntity = Array.isArray(summary?.byEntity) ? summary.byEntity : []
      const passedCards = cards.filter((c) => c.status === 'ok' || (c.status === 'not_applicable' && c.dataComplete === true && summary?.annual?.snapshotCount > 0)).length
      const targetDate = summary?.deadlineDate || `${Number(year) + 1}-01-31`
      const annualDeadline = getNextFilingDeadline(targetDate)
      const past = annualDeadline.dateStr !== targetDate

      const displayArchives = historyList
        .filter((it) => {
          if (!String(it.month || '').startsWith(`${year}-`)) return false
          if (entityKey) {
            const itKey = it.entityKey || (it.ownershipStatus === 'unclaimed' ? 'unclaimed' : '')
            return itKey === entityKey
          }
          return true
        })
        .sort((a, b) => {
          const aUncl = a.ownershipStatus === 'unclaimed' || (a.entityLabel || a.entityName || '待认领') === '待认领' ? 0 : 1
          const bUncl = b.ownershipStatus === 'unclaimed' || (b.entityLabel || b.entityName || '待认领') === '待认领' ? 0 : 1
          return aUncl - bUncl
        })
      const isRevisionConflict = Boolean(
        reassignConflict && (
          reassignConflict.reason === 'revision_mismatch' ||
          reassignConflict.reason === 'revision_conflict' ||
          reassignConflict.conflictType === 'revision_conflict' ||
          reassignConflict.code === 'REVISION_CONFLICT'
        ),
      )

      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
        // 范围条（规则 1）+ 唯一主按钮导出菜单（规则 2、7）
        h(
          'div',
          { className: 'ftx-scope' },
          h(
            'div',
            { className: 'ftx-scope-fields' },
            h(
              'label',
              { className: 'ftx-chip', style: { gap: 6 } },
              h('small', null, isZh ? '年度' : 'Year'),
              h(
                'select',
                { value: year, onChange: (e) => { manualYearRef.current = true; setYear(e.target.value) }, 'aria-label': '选择自然年', style: { border: 'none', background: 'transparent', color: 'var(--ftx-ink)', fontSize: 13, fontWeight: 500, outline: 'none', cursor: 'pointer' } },
                ...years.map((y) => h('option', { key: y, value: y }, isZh ? `${y} 自然年` : `${y}`)),
              ),
            ),
            year === '2027' &&
              h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { manualYearRef.current = true; setYear('2026') } }, isZh ? '回看 2026 汇算' : 'Back to 2026'),
            h(
              'label',
              { className: 'ftx-chip', style: { gap: 6 } },
              h('small', null, isZh ? '主体' : 'Entity'),
              h(
                'select',
                { value: entityKey, onChange: (e) => setEntityKey(e.target.value), 'aria-label': '筛选年度主体', style: { border: 'none', background: 'transparent', color: 'var(--ftx-ink)', fontSize: 13, fontWeight: 500, outline: 'none', cursor: 'pointer', maxWidth: 220 } },
                h('option', { value: '' }, t.annualAllEntities),
                ...entities.map((ent) => {
                  const dupLabel = (entityLabelCounts.get(ent.entityLabel) || 0) > 1
                  return h('option', { key: ent.entityKey, value: ent.entityKey }, `${ent.entityLabel}${dupLabel ? ` [${ent.entityKey}]` : ''}${ent.ownershipStatus === 'unclaimed' ? ' [待认领]' : ''} (${ent.snapshotCount})`)
                }),
              ),
            ),
          ),
          h(
            'div',
            { className: 'ftx-scope-ops' },
            h('button', { type: 'button', className: 'ftx-btn-sec', disabled: busy, onClick: () => loadAnnual(year, entityKey) }, busy ? '刷新中…' : t.annualRefresh),
            h(
              'button',
              { type: 'button', className: 'ftx-btn-pri', disabled: exporting || !summary, onClick: () => setExportMenuOpen((v) => !v) },
              isZh ? '导出年度核对单' : 'Export annual',
              h(Icon, { kind: 'chevDown', size: 14 }),
            ),
            exportMenuOpen && summary &&
              h(
                'div',
                { className: 'ftx-menu', role: 'menu' },
                h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => { setExportMenuOpen(false); handleExportAnnual('html') } }, h('span', null, t.annualExportHtml), h('small', { style: { color: 'var(--ftx-weak)' } }, 'HTML')),
                h('button', { type: 'button', className: 'ftx-menu-item', onClick: () => { setExportMenuOpen(false); handleExportAnnual('md') } }, h('span', null, t.annualExportMd), h('small', { style: { color: 'var(--ftx-weak)' } }, 'MD')),
                h('label', { className: 'ftx-menu-chk' }, h('input', { type: 'checkbox', checked: includeAppendix, onChange: (e) => setIncludeAppendix(e.target.checked) }), '导出时附带参考指引附页'),
              ),
          ),
        ),
        // 结论条（第 9 节：距 2027-01-31 报送还有 N 天 + 自检通过项数）
        h(
          'section',
          { className: 'ftx-card ftx-hero' },
          h('div', { className: `ftx-hero-ico${cards.length > 0 && passedCards === cards.length ? ' ok' : ' info'}` }, h(Icon, { kind: cards.length > 0 && passedCards === cards.length ? 'check' : 'calendar', size: 16 })),
          h(
            'div',
            { className: 'ftx-hero-copy' },
            h('h2', { className: 'ftx-hero-title' }, past ? (isZh ? '报送节点 ' : 'Filing ') : (isZh ? '离 ' : 'Filing '), h('span', { className: 'ftx-nowrap ftx-num' }, targetDate), past ? (isZh ? ' 已过' : ' has passed') : isZh ? ` 报送还有 ${annualDeadline.daysLeft} 天` : ` in ${annualDeadline.daysLeft} days`),
            h('p', { className: 'ftx-hero-sub' }, summary ? (isZh ? `${summary.scopeLabel}，三地报送自检已通过 ${passedCards} / ${cards.length || 3} 项` : `${summary.scopeLabel} · ${passedCards} / ${cards.length || 3} jurisdiction checks passed`) : (isZh ? '按自然年汇总 Q1–Q4 归档与全球三地报送自检' : 'Calendar-year Q1–Q4 summary and 3-jurisdiction filing check')),
          ),
        ),
        err && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, err))),
        infoMsg && h('div', { className: 'ftx-tip', style: { background: 'var(--ftx-ok-bg)', borderColor: 'var(--ftx-ok-line)', color: 'var(--ftx-ok)' } }, h(Icon, { kind: 'check', size: 15 }), h('span', null, infoMsg)),
        summary?.mixingProtectionWarning && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, summary.mixingProtectionWarning))),
        summary?.unclaimedWarning && h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, summary.unclaimedWarning))),
        // 年度 4 张数字卡
        summary?.annual &&
          h(
            'section',
            { className: 'ftx-kpi-grid' },
            ...[
              { key: 'gross', label: `${year} 全年参考毛额`, val: money(summary.annual.grossCny), badge: 'ref', note: `按 ${year} 自然年已归档月份的平台报送参考毛额累加汇总（${summary.scopeLabel}），不直接作为正式纳税申报额。` },
              { key: 'net', label: `${year} 全年净销售额`, val: money(summary.annual.netSalesCny), badge: 'sure', note: `按 ${year} 自然年已归档月份的合并净销售额累加汇总，用于核对 500 万滚动登记线与年度营收。` },
              { key: 'payout', label: `${year} 平台放款`, val: money(summary.annual.payoutCny), badge: 'sure', note: `按 ${year} 自然年已归档月份的销售平台实际放款累加汇总。` },
              { key: 'bank', label: `${year} 银行回单实收`, val: money(summary.annual.stage3BankReceivedCny), badge: 'sure', note: `仅统计 ${year} 自然年已归档月份中经国内对公银行回单法定 5 键核销的实收金额。` },
            ].map((c) =>
              h(
                'div',
                { key: c.key, className: 'ftx-kpi' },
                h('div', { className: 'ftx-kpi-lbl' }, c.label),
                h('div', { className: 'ftx-kpi-val' }, c.val),
                h('div', { className: 'ftx-kpi-foot' }, h(ConfidenceBadge, { kind: c.badge, isZh }), h('button', { type: 'button', className: 'ftx-link', onClick: () => setSourceCard(c) }, '来源', h(Icon, { kind: 'chevRight', size: 14 }))),
              ),
            ),
          ),
        // 月度归档条与 Q1-Q4 表格
        summary &&
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, `${year} 年 Q1–Q4 季度汇总`), summary.missingMonthsNote && h('span', { style: { fontSize: 13, color: summary.missingMonthsCount > 0 ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)', fontWeight: 600 } }, summary.missingMonthsNote)),
            Array.isArray(summary.monthlySeries) && summary.monthlySeries.length > 0 &&
              h(
                'div',
                { className: 'ftx-m-grid', style: { gridTemplateColumns: 'repeat(auto-fit, minmax(56px, 1fr))' } },
                ...summary.monthlySeries.map((m) =>
                  h('span', { key: m.month, className: `ftx-m-cell${m.status === 'missing' ? ' miss' : ''}`, title: `${m.month}: ${m.status === 'missing' ? '缺档' : money(m.netSalesCny)}` }, m.status === 'missing' ? `${Number(m.month.slice(5))} 缺` : `${Number(m.month.slice(5))} 月`),
                ),
              ),
            h(
              'div',
              { style: { overflowX: 'auto' } },
              h(
                'table',
                { className: 'ftx-tbl' },
                h('thead', null, h('tr', null, h('th', null, '季度与汇总'), h('th', null, '报送参考毛额'), h('th', null, '净销售额'), h('th', null, '平台放款'), h('th', null, '结汇通道入账'), h('th', null, '银行回单实收'), h('th', null, '先处理 / 缺月'))),
                h(
                  'tbody',
                  null,
                  ...quarters.map((q) => {
                    const emptyQ = q.missingMonths?.length === 3 && Number(q.grossCny || 0) === 0 && Number(q.netSalesCny || 0) === 0 && Number(q.payoutCny || 0) === 0
                    return h(
                      'tr',
                      { key: q.quarter },
                      h('td', null, h('strong', null, q.label || q.quarter)),
                      h('td', null, emptyQ ? '—' : money(q.grossCny)),
                      h('td', null, emptyQ ? '—' : money(q.netSalesCny)),
                      h('td', null, emptyQ ? '—' : money(q.payoutCny)),
                      h('td', null, money(q.stage2WalletInboundCny)),
                      h('td', null, money(q.stage3BankReceivedCny)),
                      h('td', { style: { color: (q.p0Count > 0 || q.missingMonths?.length > 0) ? 'var(--ftx-p1-fg)' : 'var(--ftx-ok)' } }, `P0: ${q.p0Count || 0} / 缺 ${q.missingMonths?.length || 0} 月`),
                    )
                  }),
                  summary.annual &&
                    h(
                      'tr',
                      { style: { fontWeight: 700, background: 'var(--ftx-card-sub)' } },
                      h('td', null, h('strong', null, `${year} 全年合计${summary.annual.referenceOnly ? '（参考）' : ''}`)),
                      h('td', null, money(summary.annual.grossCny)),
                      h('td', null, money(summary.annual.netSalesCny)),
                      h('td', null, money(summary.annual.payoutCny)),
                      h('td', null, money(summary.annual.stage2WalletInboundCny)),
                      h('td', null, money(summary.annual.stage3BankReceivedCny)),
                      h('td', null, `P0: ${summary.annual.p0Count || 0} / 缺 ${summary.annual.missingMonthCount || 0} 月`),
                    ),
                ),
              ),
            ),
          ),
        // 全球三地报送自检卡
        cards.length > 0 &&
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, `${summary?.deadlineDate || `${(Number(year) || 2026) + 1}-01-31`} 全球三地报送自检卡`), h('span', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '中国 810 号令、欧盟 DAC7、美国 1099-K')),
            h(
              'div',
              { className: 'ftx-juris-grid' },
              ...cards.map((card) => {
                const st = STATUS_BADGE[card.status] || STATUS_BADGE.pending
                const queryHint = card.jurisdiction === 'CN' ? '810号令 四层口径' : card.jurisdiction === 'EU' ? 'DAC7 欧盟报送' : '1099-K W-8BEN-E'
                const cardAlerts = Array.isArray(card.alerts) ? card.alerts : []
                const cardGaps = Array.isArray(card.dataGaps) ? card.dataGaps : []
                const showStateBadge = card.id === 'us_1099k' && card.metrics?.stateThresholdWarning === true
                return h(
                  'article',
                  { key: card.id, className: `ftx-juris-card${card.status === 'danger' ? ' danger' : card.status === 'ok' ? ' ok' : ''}` },
                  h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 } }, h('strong', { style: { fontSize: 14 } }, card.title), h('span', { className: `ftx-sev ${st.cls}` }, isZh ? st.zh : st.en)),
                  h('div', { className: 'ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `${card.policyRef || ''}，截止 ${card.deadline || `${(Number(year) || 2026) + 1}-01-31`}`),
                  h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)' } }, card.summary),
                  cardGaps.length > 0 && h('div', { className: 'ftx-tip', style: { background: 'var(--ftx-p1-bg)', borderColor: 'var(--ftx-p1-line)', color: 'var(--ftx-p1-fg)', fontSize: 12 } }, h('strong', null, '资料缺口：'), cardGaps.join('；')),
                  showStateBadge && h('div', { style: { fontSize: 12, fontWeight: 600, color: 'var(--ftx-p1-fg)' } }, '州级提醒：美国部分州 1099-K 门槛低至 $600（MD/MA/VT/VA）或 $1,000（IL/NJ），建议逐州核对。'),
                  cardAlerts.length > 0 && h('ul', { style: { margin: 0, paddingInlineStart: 18, fontSize: 12, color: 'var(--ftx-p0-fg)' } }, ...cardAlerts.map((item, idx) => h('li', { key: `a-${idx}` }, item))),
                  Array.isArray(card.checklist) && card.checklist.length > 0 && h('ul', { style: { margin: 0, paddingInlineStart: 18, fontSize: 12, color: 'var(--ftx-mut)' } }, ...card.checklist.map((item, idx) => h('li', { key: `c-${idx}` }, item))),
                  typeof onOpenIma === 'function' && h('button', { type: 'button', className: 'ftx-link', style: { alignSelf: 'flex-start', marginTop: 'auto' }, onClick: () => onOpenIma(queryHint) }, t.imaQuickBtn, h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, t.netTag)),
                )
              }),
            ),
            summary?.crossEntityMixed && byEntity.length > 1 &&
              h(
                'div',
                { style: { overflowX: 'auto' } },
                h(
                  'table',
                  { className: 'ftx-tbl' },
                  h('thead', null, h('tr', null, h('th', null, '独立法人主体（分主体判定）'), h('th', null, '全年净额'), h('th', null, '中国 810'), h('th', null, '欧盟 DAC7'), h('th', null, '美国 1099-K'))),
                  h(
                    'tbody',
                    null,
                    ...byEntity.map((ent) => {
                      const cnSt = STATUS_BADGE[ent.threeJurisdictions?.china810?.status] || STATUS_BADGE.pending
                      const euSt = STATUS_BADGE[ent.threeJurisdictions?.euDac7?.status] || STATUS_BADGE.not_applicable
                      const usSt = STATUS_BADGE[ent.threeJurisdictions?.us1099k?.status] || STATUS_BADGE.not_applicable
                      return h('tr', { key: ent.entityKey }, h('td', null, h('strong', null, ent.entityLabel), h('span', { style: { fontSize: 12, color: 'var(--ftx-mut)', marginLeft: 6 } }, `[${ent.entityKey}]`)), h('td', null, money(ent.annual?.netSalesCny)), h('td', null, isZh ? cnSt.zh : cnSt.en), h('td', null, isZh ? euSt.zh : euSt.en), h('td', null, isZh ? usSt.zh : usSt.en))
                    }),
                  ),
                ),
              ),
          ),
        // 主体重分配与 SHA-256 备份恢复
        h(
          'div',
          { className: 'ftx-lower' },
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, t.annualReassignTitle), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `${displayArchives.length} 份`)),
            reassignTarget &&
              h(
                'div',
                { className: 'ftx-stage3-panel', role: 'region', 'aria-label': '主体重分配表单' },
                h('div', { style: { fontSize: 13, fontWeight: 600 } }, `重分配快照：${reassignTarget.month}，${reassignTarget.entityLabel || reassignTarget.entityName || '待认领'}，${reassignTarget.storeScope || ''}`),
                h(
                  'div',
                  { style: { display: 'flex', flexWrap: 'wrap', gap: 8 } },
                  h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 150px' }, value: reassignEntity, placeholder: '目标法人/公司主体名称', onChange: (e) => { setReassignEntity(e.target.value); setReassignConflict(null) } }),
                  h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 140px' }, value: reassignEntityKey, 'aria-label': '目标主体唯一编码', placeholder: '主体唯一编码/信用代码（可选）', onChange: (e) => { setReassignEntityKey(e.target.value); setReassignConflict(null) } }),
                  h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 130px' }, value: reassignShop, placeholder: '店铺/范围（可选）', onChange: (e) => { setReassignShop(e.target.value); setReassignConflict(null) } }),
                  h('input', { type: 'number', min: 0, step: 1, className: 'ftx-input', style: { flex: '1 1 120px' }, value: reassignEuOrders, 'aria-label': '补录欧盟订单笔数', placeholder: '补录欧盟订单数（可选）', onChange: (e) => setReassignEuOrders(e.target.value) }),
                  h('input', { type: 'number', min: 0, step: 1, className: 'ftx-input', style: { flex: '1 1 120px' }, value: reassignUsTxns, 'aria-label': '补录美国交易笔数', placeholder: '补录美国交易笔数（可选）', onChange: (e) => setReassignUsTxns(e.target.value) }),
                ),
                reassignConflict
                  ? isRevisionConflict
                    ? h(
                        'div',
                        { className: 'ftx-notice' },
                        h('div', null, '该归档快照版本已过期（可能已在别处更新），请刷新最新数据后再提交。'),
                        h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: busy, onClick: async () => { setReassignConflict(null); setReassignTarget(null); await loadAnnual(year, entityKey) } }, '刷新最新数据'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setReassignConflict(null) }, '取消')),
                      )
                    : h(
                        'div',
                        { className: 'ftx-notice' },
                        h('div', null, `目标主体、店铺和月份已存在冲突归档（${reassignConflict.conflicts?.length || 1} 份）。确认覆盖现有归档吗？`),
                        h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: reassignBusy, onClick: () => submitReassign(true) }, '确认强制覆盖 (force)'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => setReassignConflict(null) }, '取消')),
                      )
                  : h('div', { style: { display: 'flex', gap: 8 } }, h('button', { type: 'button', className: 'ftx-btn-sm on', disabled: reassignBusy || !reassignEntity.trim(), onClick: () => submitReassign(false) }, reassignBusy ? '提交中…' : '提交认领 / 重分配'), h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => { setReassignTarget(null); setReassignConflict(null) } }, '取消')),
              ),
            displayArchives.length === 0
              ? h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `当前筛选范围（${year} 年${entityKey ? `，${entityKey}` : ''}）尚无历史归档，可在「账单体检」页核对完成后归档。`)
              : h(
                  'div',
                  { style: { display: 'flex', flexDirection: 'column', gap: 4, maxHeight: 240, overflowY: 'auto' } },
                  ...displayArchives.map((it) => {
                    const ent = it.entityLabel || it.entityName || '待认领'
                    const isUnclaimed = it.ownershipStatus === 'unclaimed' || ent === '待认领'
                    return h(
                      'div',
                      { key: it.id, className: 'ftx-kv', style: { alignItems: 'center' } },
                      h('div', { className: 'ftx-hist-text', style: { display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' } }, h('span', { className: 'ftx-sev ftx-num' }, String(it.month || '')), h('span', { className: `ftx-sev ${isUnclaimed ? 'p0' : ''}` }, ent), h('strong', null, it.shopLabel || it.storeScope || it.label), h('b', { className: 'ftx-num' }, money(it.netSalesCny))),
                      h('button', { type: 'button', className: `ftx-btn-sm${isUnclaimed ? ' on' : ''}`, onClick: () => openReassign(it) }, t.annualReassignBtn),
                    )
                  }),
                ),
          ),
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, t.annualBackupTitle)),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, '导出带 SHA-256 完整性校验的归档 JSON 备份；导入时自动校验防损坏，支持跳过或覆盖合并恢复。'),
            h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' } },
              h('button', { type: 'button', className: 'ftx-btn-sec', disabled: backupBusy, onClick: handleExportBackup }, h(Icon, { kind: 'download', size: 15 }), t.annualBackupExport),
              h(
                'select',
                { value: importMode, onChange: (e) => setImportMode(e.target.value), className: 'ftx-input', 'aria-label': '备份导入模式' },
                h('option', { value: 'merge_skip' }, '合并并跳过已有归档'),
                h('option', { value: 'merge_overwrite' }, '合并并覆盖同档归档'),
              ),
              h(
                'label',
                { className: 'ftx-btn-sec' },
                h(Icon, { kind: 'upload', size: 15 }),
                h('span', null, backupBusy ? '处理中…' : t.annualBackupImport),
                h('input', { type: 'file', accept: '.json,application/json', 'aria-label': '选择备份文件', style: { display: 'none' }, onChange: (e) => { const f = e.target.files?.[0]; if (f) handleImportBackupFile(f); e.target.value = '' } }),
              ),
            ),
            backupMsg && h('div', { style: { fontSize: 13, fontWeight: 600, color: 'var(--ftx-ok)' } }, backupMsg),
          ),
        ),
        h(
          'div',
          { className: 'ftx-foot' },
          h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), '归档与备份均存于本机 · 不同主体不自动混算'),
          h('span', { className: 'ftx-num' }, '结果供人工核查'),
        ),
        sourceCard &&
          h(
            SideDrawer,
            { open: true, title: `${sourceCard.label} · 来源`, onClose: () => setSourceCard(null) },
            h('div', { className: 'ftx-kv' }, h('span', null, '当前数值'), h('strong', { className: 'ftx-num' }, sourceCard.val)),
            h('div', { className: 'ftx-kv' }, h('span', null, '口径类型'), h(ConfidenceBadge, { kind: sourceCard.badge, isZh })),
            h('div', { className: 'ftx-kv' }, h('span', null, '统计范围'), h('span', null, `${year} 年 · ${summary?.scopeLabel || '全部主体'}`)),
            h('div', { className: 'ftx-kv' }, h('span', null, '已归档月份'), h('span', { className: 'ftx-num' }, `${12 - (summary?.missingMonthsCount ?? 0)} / 12 个月`)),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-ink)', lineHeight: 1.6 } }, h('strong', null, '口径说明：'), sourceCard.note),
          ),
      )
    }

    // ── module: src/client/settings.js ──
    // Settings tab (Scheme C): Step 1 Read-only IMA Credentials -> Step 2 Default Knowledge Base -> Network boundary & updates.


    function SettingsTab({ t, isZh, status, refreshStatus, marketUpdate, onUpdateProbe, onLocalDataCleared }) {
      const [clientId, setClientId] = useState('')
      const [apiKey, setApiKey] = useState('')
      const [manualKbId, setManualKbId] = useState('')
      const [kbs, setKbs] = useState([])
      const [saving, setSaving] = useState(false)
      const [confirmClear, setConfirmClear] = useState(false)
      const [testing, setTesting] = useState(false)
      const [probingUpdate, setProbingUpdate] = useState(false)
      const [updateMsg, setUpdateMsg] = useState('')
      const [msg, setMsg] = useState(null)

      const onSaveCreds = async () => {
        setSaving(true); setMsg(null)
        try {
          const data = await callApi('/credentials', { method: 'POST', body: JSON.stringify({ clientId, apiKey }) })
          setClientId(''); setApiKey('')
          setMsg({ ok: true, text: t.savedOk })
          await refreshStatus(data)
        } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setSaving(false) }
      }

      const onClearCreds = async () => {
        setSaving(true); setMsg(null)
        try {
          const data = await callApi('/credentials', { method: 'DELETE' })
          setKbs([]); setMsg({ ok: true, text: t.clearedOk })
          await refreshStatus(data)
        } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setSaving(false) }
      }

      const onTestAndLoadKbs = async () => {
        setTesting(true); setMsg(null)
        try {
          if (clientId.trim() || apiKey.trim()) {
            await callApi('/credentials', { method: 'POST', body: JSON.stringify({ clientId, apiKey }) })
            setClientId(''); setApiKey(''); await refreshStatus()
          }
          const data = await callApi('/kbs?refresh=1')
          setKbs(Array.isArray(data.kbs) ? data.kbs : [])
          setMsg({ ok: true, text: `连接成功，已读取 ${data.kbs?.length || 0} 个知识库` })
        } catch (err) { setMsg({ ok: false, text: err.message }) } finally { setTesting(false) }
      }

      const onBindKb = async (kbId, kbName) => {
        setMsg(null)
        try {
          const data = await callApi('/settings', { method: 'POST', body: JSON.stringify({ defaultKbId: kbId, defaultKbName: kbName }) })
          setManualKbId('')
          setMsg({ ok: true, text: kbId ? `${t.kbBoundOk}：${kbName || kbId}` : '已取消默认知识库绑定' })
          await refreshStatus(data)
        } catch (err) { setMsg({ ok: false, text: err.message }) }
      }

      const onCheckMarketUpdate = async () => {
        setProbingUpdate(true)
        setUpdateMsg('')
        try {
          const ver = status?.version || CLIENT_VERSION
          const res = await probeMarketUpdate(ver)
          if (typeof onUpdateProbe === 'function') onUpdateProbe(res)
          if (!res) setUpdateMsg(isZh ? '当前宿主未启用 dsh-market Update API v1（不影响离线功能）' : 'dsh-market Update API v1 not available on this host')
          else if (res.hasUpdate) setUpdateMsg(isZh ? `有新版本 v${res.latestVersion}（当前 v${ver}），可在 DSH 插件市场更新` : `New version v${res.latestVersion} available (current v${ver})`)
          else if (!res.latestVersion) setUpdateMsg(isZh ? '已连接更新服务，暂未返回 dsh-fintax 版本目录' : 'Connected, no version catalog returned')
          else setUpdateMsg(isZh ? `当前已是最新版本 v${ver}` : `Already on latest version v${ver}`)
        } finally {
          setProbingUpdate(false)
        }
      }

      const verText = status?.version || CLIENT_VERSION
      const channelsCount = status?.supportedChannels || 17
      const enginesCount = status?.calcEngineCount || 14

      if (status?.browserStandalone) {
        const onClearLocalWebData = async () => {
          if (!confirmClear) { setConfirmClear(true); return }
          setConfirmClear(false)
          setSaving(true); setMsg(null)
          try {
            const data = await callApi('/browser/clear-local', { method: 'POST', body: '{}' })
            if (typeof onLocalDataCleared === 'function') onLocalDataCleared()
            setMsg({ ok: true, text: isZh ? '已清除本机浏览器归档、汇率、核对勾选及当前页未导出的内存账单。' : 'Cleared local browser archives, FX rates, and in-memory statements.' })
            await refreshStatus(data?.status || undefined)
          } catch (err) {
            setMsg({ ok: false, text: err.message })
          } finally {
            setSaving(false)
          }
        }
        return h(
          'div',
          { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '1. 纯浏览器本地离线模式' : '1. Browser Local Offline Mode'), h('span', { className: 'ftx-badge ok' }, isZh ? '全程不上传' : 'Zero Upload')),
            status.storagePersistent === false &&
              h('div', { className: 'ftx-notice' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, isZh ? '当前浏览器限制了本地存储：归档与汇率仅留在当前标签页内存，刷新即清空，建议及时在「年度汇总与归档」导出备份。' : 'Local storage is restricted in this session. Export a JSON backup promptly.'))),
            h('div', { style: { fontSize: 14, color: 'var(--ftx-ink)' } }, isZh ? '账单解析、报告导出、14 项算税与年度汇总全部在浏览器本机执行，原始账单不会离开你的电脑。' : 'Parsing, reports, tax calculators, and annual summaries all run locally in your browser.'),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '本地存储仅保存月度汇总、主体标签与默认汇率，绝不写入原始账单明细。' : 'Local storage keeps monthly summaries, entity labels, and default FX only.'),
            h(
              'div',
              { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
              h('button', { type: 'button', className: 'ftx-btn-sm danger', style: { height: 36, padding: '0 14px' }, disabled: saving, onBlur: () => setConfirmClear(false), onClick: onClearLocalWebData }, saving ? (isZh ? '清理中…' : 'Clearing…') : confirmClear ? (isZh ? '再点一次，清除后无法恢复' : 'Click again to clear permanently') : (isZh ? '清除本机浏览器归档与汇率' : 'Clear Browser Storage')),
              msg && h('span', { style: { fontSize: 13, fontWeight: 600, color: msg.ok ? 'var(--ftx-ok)' : 'var(--ftx-p0-fg)' } }, msg.text),
            ),
          ),
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '2. 腾讯 IMA 知识库（桌面端能力）' : '2. Tencent IMA Knowledge Base (Desktop)')),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? '纯静态网页不保存外部凭证。如需在工作台内直接查政策出处，请在 DeepSeek Harness 桌面端安装插件：' : 'Install the desktop plugin in DeepSeek Harness for local credential storage and IMA lookup:'),
            h('div', { className: 'ftx-tip ftx-num' }, 'dsh plugin --profile desktop add dsh-fintax'),
          ),
          h(
            'section',
            { className: 'ftx-card' },
            h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '3. 本机版本信息' : '3. Version Info'), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `v${verText}`)),
            h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, isZh ? `支持 ${channelsCount} 个跨境通道与国内对公银行回单，内置 ${enginesCount} 项确定性算税。` : `${channelsCount} channels + bank receipts, ${enginesCount} tax calculators.`),
          ),
        )
      }

      return h(
        'div',
        { style: { display: 'flex', flexDirection: 'column', gap: 14 } },
        h(
          'div',
          { className: 'ftx-scope' },
          h(
            'div',
            { className: 'ftx-scope-fields' },
            h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '知识库' : 'KB'), h('span', null, status.defaultKbName || status.defaultKbId || t.defaultKbNone)),
            h('span', { className: 'ftx-chip', style: { cursor: 'default' } }, h('small', null, isZh ? '版本' : 'Ver'), h('span', { className: 'ftx-num' }, `v${verText}`)),
          ),
        ),
        h(
          'section',
          { className: 'ftx-card' },
          h('div', { className: 'ftx-card-hd' }, h('h2', null, t.credTitle), h('span', { className: 'ftx-badge net' }, isZh ? '按需联网' : 'On-demand network')),
          h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.credDesc),
          h(
            'div',
            { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12 } },
            h('label', { style: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, fontWeight: 500 } }, t.cidLabel, h('input', { type: 'password', autoComplete: 'off', className: 'ftx-input', value: clientId, placeholder: status.clientIdSet ? t.savedPlaceholder : t.emptyCidPlaceholder, onChange: (e) => setClientId(e.target.value) })),
            h('label', { style: { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13, fontWeight: 500 } }, t.keyLabel, h('input', { type: 'password', autoComplete: 'off', className: 'ftx-input', value: apiKey, placeholder: status.apiKeySet ? t.savedPlaceholder : t.emptyKeyPlaceholder, onChange: (e) => setApiKey(e.target.value) })),
          ),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' } },
            h('button', { type: 'button', className: 'ftx-btn-pri', disabled: saving || (!clientId.trim() && !apiKey.trim()), onClick: onSaveCreds }, saving ? t.savingBtn : t.saveBtn),
            h('button', { type: 'button', className: 'ftx-btn-sec', disabled: testing, onClick: onTestAndLoadKbs }, testing ? t.testingBtn : t.testBtn),
            status.configured && !status.envOverride && h('button', { type: 'button', className: 'ftx-btn-sec', disabled: saving, onClick: onClearCreds }, t.clearBtn),
          ),
          msg && h('div', { style: { fontSize: 13, fontWeight: 600, color: msg.ok ? 'var(--ftx-ok)' : 'var(--ftx-p0-fg)' } }, msg.text),
        ),
        h(
          'section',
          { className: 'ftx-card' },
          h('div', { className: 'ftx-card-hd' }, h('h2', null, t.kbTitle)),
          h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.kbDesc),
          kbs.length > 0
            ? h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 8 } },
                ...kbs.map((kb) => {
                  const isDef = status.defaultKbId && status.defaultKbId === kb.id
                  return h(
                    'div',
                    { key: kb.id, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '10px 14px', borderRadius: 8, border: `1px solid ${isDef ? 'var(--ftx-ink)' : 'var(--ftx-line)'}`, background: 'var(--ftx-card-sub)' } },
                    h('div', null, h('div', { style: { fontSize: 14, fontWeight: 600 } }, kb.name), h('div', { className: 'ftx-num', style: { fontSize: 12, color: 'var(--ftx-mut)' } }, `ID: ${kb.id}${kb.count ? `，${kb.count} 篇` : ''}`)),
                    isDef ? h('span', { className: 'ftx-badge ok' }, t.kbCurrentBadge) : h('button', { type: 'button', className: 'ftx-btn-sm', onClick: () => onBindKb(kb.id, kb.name) }, t.kbSetDefault),
                  )
                }),
              )
            : h('div', { style: { fontSize: 13, color: 'var(--ftx-mut)' } }, t.kbEmptyHint),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', borderTop: '1px solid var(--ftx-line-in)', paddingTop: 12 } },
            h('input', { type: 'text', className: 'ftx-input', style: { flex: '1 1 200px', minWidth: 0 }, value: manualKbId, placeholder: t.kbManualPlaceholder, onChange: (e) => setManualKbId(e.target.value) }),
            h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, disabled: !manualKbId.trim(), onClick: () => onBindKb(manualKbId.trim(), '') }, t.kbSaveManual),
            status.defaultKbId && status.defaultKbSource !== 'env' && h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, onClick: () => onBindKb('', '') }, t.kbClearDefault),
          ),
        ),
        h(
          'section',
          { className: 'ftx-card' },
          h('div', { className: 'ftx-card-hd' }, h('h2', null, isZh ? '3. 联网说明与版本更新' : '3. Network Scope & Updates'), h('span', { className: 'ftx-num', style: { fontSize: 13, color: 'var(--ftx-mut)' } }, `v${verText}`)),
          h('div', { className: 'ftx-kv' }, h('span', null, isZh ? '全程本机离线' : 'Always Offline'), h('span', null, isZh ? '账单体检、14 项算税、导出核对单、年度归档与备份' : 'Statement check, 14 calculators, exports, archives')),
          h('div', { className: 'ftx-kv' }, h('span', null, isZh ? '会联网的操作' : 'Online Actions'), h('span', null, isZh ? '「查出处」（只发关键词）、「测试连接」、「检查插件更新」' : 'Citation search (keywords only), test connection, update check')),
          h(
            'div',
            { style: { display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', paddingTop: 4 } },
            h('button', { type: 'button', className: 'ftx-btn-sec', style: { height: 34 }, disabled: probingUpdate, onClick: onCheckMarketUpdate }, probingUpdate ? (isZh ? '检查中…' : 'Checking…') : (isZh ? '检查插件更新' : 'Check plugin updates')),
            marketUpdate?.hasUpdate && h('span', { className: 'ftx-badge net' }, `${t.updateAvailable} v${marketUpdate.latestVersion}`),
            updateMsg && h('span', { style: { fontSize: 13, color: marketUpdate?.hasUpdate ? 'var(--ftx-info-fg)' : 'var(--ftx-mut)' } }, updateMsg),
          ),
        ),
        h(
          'div',
          { className: 'ftx-foot' },
          h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } }, h('i', { className: 'ftx-dot' }), isZh ? '凭证仅存于本机配置文件，原始账单不出本机' : 'Credentials stored locally only'),
          h('span', { className: 'ftx-num' }, `v${verText}`),
        ),
      )
    }

    // ── module: src/client/main.js ──
    // Main workbench shell (Scheme C), dynamic locale subscription, IMA drawer host, and DSH slot registration.


    function FinTaxWorkbench({ lang, ctx, surface = 'settings', externalResetNonce = 0 }) {
      const [activeLang, setActiveLang] = useState(() => lang || getLang(ctx))
      useEffect(() => {
        if (lang) setActiveLang(lang)
      }, [lang])
      useEffect(() => {
        if (!ctx) return undefined
        return subscribeLang(ctx, (nextLang) => setActiveLang(nextLang))
      }, [ctx])

      const isZh = activeLang !== 'en'
      const t = COPY[isZh ? 'zh' : 'en']
      const [tab, setTab] = useState(surface === 'sidebar' ? 'radar' : 'settings')
      const [status, setStatus] = useState({ loading: true, configured: false, source: 'none', defaultKbId: '', defaultKbName: '', version: '' })
      const [marketUpdate, setMarketUpdate] = useState(null)
      const [copiedKey, setCopiedKey] = useState('')
      const [copyErrorMsg, setCopyErrorMsg] = useState('')
      const [calcSeed, setCalcSeed] = useState(null)
      const [localResetNonce, setLocalResetNonce] = useState(0)
      const [batchResetNonce, setBatchResetNonce] = useState(0)
      const effectiveResetNonce = localResetNonce + (Number(externalResetNonce) || 0)
      const [imaDrawer, setImaDrawer] = useState({ open: false, query: '', nonce: 0 })
      const [startStatus] = useLatestRequest()
      const [startCopy] = useLatestRequest()
      const [startUpdateProbe] = useLatestRequest()

      useEffect(retainStyles, [])

      const onJumpToCalc = useCallback((scenario, values, autoRun = true) => {
        setCalcSeed({ scenario, values, autoRun, nonce: Date.now() })
        setTab('calc')
      }, [])

      const onOpenIma = useCallback((queryText) => {
        setImaDrawer({ open: true, query: String(queryText || '').trim(), nonce: Date.now() })
      }, [])

      const refreshStatus = useCallback(async (direct) => {
        const request = startStatus()
        try {
          const data = direct || (await callApi('/status', { signal: request.signal }))
          if (request.isCurrent()) setStatus({ loading: false, ...data })
        } catch {
          if (request.isCurrent()) setStatus((prev) => ({ ...prev, loading: false }))
        }
      }, [startStatus])

      useEffect(() => { refreshStatus() }, [refreshStatus])
      useEffect(() => {
        if (externalResetNonce) refreshStatus()
      }, [externalResetNonce, refreshStatus])

      useEffect(() => {
        if (!status?.capabilities?.dshMarketUpdateV1) return
        const req = startUpdateProbe()
        probeMarketUpdate(status.version || CLIENT_VERSION, req.signal).then((res) => {
          if (req.isCurrent() && res) setMarketUpdate(res)
        }).catch(() => { /* silent */ })
      }, [status?.capabilities?.dshMarketUpdateV1, status?.version, startUpdateProbe])

      const copyTimerRef = useRef(null)
      useEffect(() => () => { if (copyTimerRef.current) clearTimeout(copyTimerRef.current) }, [])

      const onCopyText = async (key, text) => {
        const request = startCopy()
        setCopyErrorMsg('')
        const showCopyFailure = () => {
          if (!request.isCurrent()) return
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
          setCopiedKey('')
          setCopyErrorMsg(isZh ? '当前浏览器不允许自动复制，请手动选中文本复制。' : 'Clipboard unavailable — please select and copy manually.')
          copyTimerRef.current = setTimeout(() => { if (request.isCurrent()) setCopyErrorMsg('') }, 3200)
        }
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          showCopyFailure()
          return
        }
        try {
          await navigator.clipboard.writeText(text)
          if (!request.isCurrent()) return
          if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
          setCopiedKey(key)
          copyTimerRef.current = setTimeout(() => { if (request.isCurrent()) setCopiedKey('') }, 1800)
        } catch {
          showCopyFailure()
        }
      }

      const onSendToChat = useCallback((promptText) => {
        try {
          if (typeof ctx?.conversation?.insertInput === 'function') {
            ctx.conversation.insertInput(promptText)
            return
          }
          if (typeof ctx?.chat?.send === 'function') {
            ctx.chat.send(promptText)
            return
          }
        } catch { /* fallback to clipboard */ }
        onCopyText('drawer-chat', promptText)
      }, [ctx])

      const imaTitle = status.configured
        ? (status.defaultKbId ? `${t.defaultKbBound}${status.defaultKbName || status.defaultKbId}` : t.statusReadyFile)
        : t.statusMissing
      const verLabel = `v${status.version || CLIENT_VERSION}`

      return h(
        'div',
        { className: 'ftx-host-wrap' },
        h(
          'div',
          {
            className: 'ftx-root',
            style: {
              maxWidth: surface === 'sidebar' ? 'min(100%, 1160px)' : 'min(100%, 920px)',
              width: '100%',
              margin: surface === 'sidebar' ? '0 auto' : 0,
              padding: surface === 'sidebar' ? '18px 20px 26px' : '16px 18px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
              minHeight: surface === 'sidebar' ? '100%' : 'auto',
            },
          },
          h(
            'header',
            { className: 'ftx-top' },
            h('h1', { className: 'ftx-h1' }, t.title, h('span', null, verLabel)),
            h(
              'div',
              { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', maxWidth: '100%' } },
              !status.browserStandalone &&
                h(
                  'span',
                  { className: 'ftx-pill', title: imaTitle },
                  h('i', { className: 'ftx-dot', style: { background: status.configured ? 'var(--ftx-ok-bar)' : 'var(--ftx-weak)' } }),
                  h('span', { className: 'ftx-pill-txt' }, status.configured ? t.imaConnected : t.imaUnset),
                ),
              h(
                'span',
                { className: 'ftx-pill', title: isZh ? '原始账单留在本机内存计算，不上传' : 'Statements stay local in memory' },
                h('i', { className: 'ftx-dot' }),
                h('span', { className: 'ftx-pill-txt' }, status.browserStandalone ? (isZh ? '本地离线（纯浏览器）' : 'Local Offline (Browser)') : t.localPill),
              ),
            ),
          ),
          h(
            'nav',
            { className: 'ftx-tabs', role: 'tablist', 'aria-label': t.title },
            h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'radar', className: `ftx-tab${tab === 'radar' ? ' is-active' : ''}`, onClick: () => setTab('radar') }, t.tabRadar),
            h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'calc', className: `ftx-tab${tab === 'calc' ? ' is-active' : ''}`, onClick: () => setTab('calc') }, t.tabCalc),
            h('button', { type: 'button', role: 'tab', 'aria-selected': tab === 'annual', className: `ftx-tab${tab === 'annual' ? ' is-active' : ''}`, onClick: () => setTab('annual') }, t.tabAnnual),
            h(
              'button',
              { type: 'button', role: 'tab', 'aria-selected': tab === 'settings', className: `ftx-tab${tab === 'settings' ? ' is-active' : ''}`, onClick: () => setTab('settings'), title: marketUpdate?.hasUpdate ? `${t.updateAvailable} v${marketUpdate.latestVersion}` : '' },
              t.tabSettings,
              marketUpdate?.hasUpdate && h('span', { className: 'ftx-badge net', style: { marginLeft: 4 } }, `${t.updateAvailable} v${marketUpdate.latestVersion}`),
            ),
          ),
          copyErrorMsg && h('div', { className: 'ftx-notice', role: 'status', 'aria-live': 'polite' }, h('div', { className: 'ftx-notice-row' }, h(Icon, { kind: 'alert', size: 16 }), h('span', null, copyErrorMsg))),
          h('div', { style: { display: tab === 'radar' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(StatementRadarTab, { active: tab === 'radar', localResetNonce: effectiveResetNonce, t, isZh, status, refreshStatus, onCopyText, copiedKey, onJumpToCalc, onOpenIma, onJumpToAnnual: () => setTab('annual'), onBatchChanged: () => { setCalcSeed(null); setBatchResetNonce((n) => n + 1) } })),
          h('div', { style: { display: tab === 'calc' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(CalculatorTab, { localResetNonce: effectiveResetNonce + batchResetNonce, t, isZh, onCopyText, copiedKey, calcSeed, onOpenIma })),
          h('div', { style: { display: tab === 'annual' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(AnnualArchiveTab, { active: tab === 'annual', localResetNonce: effectiveResetNonce, t, isZh, onOpenIma })),
          h('div', { style: { display: tab === 'settings' ? 'block' : 'none', minWidth: 0, maxWidth: '100%' } }, h(SettingsTab, { t, isZh, status, refreshStatus, marketUpdate, onUpdateProbe: setMarketUpdate, onLocalDataCleared: () => { setCalcSeed(null); setLocalResetNonce((n) => n + 1) } })),
          h(ImaQuickDrawer, {
            open: imaDrawer.open,
            initialQuery: imaDrawer.query,
            status,
            t,
            isZh,
            onClose: () => setImaDrawer((prev) => ({ ...prev, open: false })),
            onGoSettings: () => setTab('settings'),
            onCopyText,
            copiedKey,
            onSendToChat,
          }),
        ),
      )
    }

    function createPluginEntry() {
      const apply = (ctx) => {
        try {
          const t = ctx.locale.bind(NS)
          ctx.effect(() => ctx.locale.register(NS, { zh: COPY.zh, en: COPY.en }), 'fintax: dictionaries')

          ctx.slots.inject('sidebar.panellist', () => {
            const offPanel = ctx.slots.register(
              { name: 'main', key: PANEL_ID, locale: NS },
              () => h('div', { style: { height: '100%', width: '100%', maxWidth: '100%', minWidth: 0, flex: '1 1 0%', overflowY: 'auto', overflowX: 'hidden', boxSizing: 'border-box' } }, h(FinTaxWorkbench, { ctx, lang: getLang(ctx), surface: 'sidebar' })),
            )
            const offRow = ctx.slots.register(
              { name: 'sidebar.panellist', id: PANEL_ID, order: 22, label: () => t('nav'), locale: NS },
              (owner = {}) => h(FinTaxMark, { size: owner?.size ?? 16 }),
            )
            return () => {
              if (typeof offRow === 'function') offRow()
              if (typeof offPanel === 'function') offPanel()
            }
          })

          ctx.slots.inject('settings.section.icon', () => {
            const off = ctx.slots.register(
              { name: 'settings.section.icon', id: 'fintax' },
              (owner = {}) => h(FinTaxMark, { size: owner?.size ?? 16 }),
            )
            return typeof off === 'function' ? off : () => {}
          })

          ctx.slots.inject('settings.section', () =>
            ctx.slots.register(
              { name: 'settings.section', id: 'fintax', order: 38, label: () => t('nav'), locale: NS },
              (props) => h(FinTaxWorkbench, { ...props, ctx, lang: getLang(ctx), surface: 'settings' }),
            ),
          )
        } catch (err) {
          console.error('[dsh-fintax] client mount failed cleanly without crashing host:', err)
        }
      }
      return {
        name: 'fintax',
        inject,
        apply,
        activate(ctx) { return apply(ctx) },
      }
    }

    return createPluginEntry()
  },
})
