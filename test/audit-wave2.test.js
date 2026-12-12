// Wave 2 | 银行回单、钱包、金额和 XLSX，全部使用合成数据。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import * as sc from '../lib/statement_core.js'
import * as br from '../lib/bank_receipt.js'
import * as rep from '../lib/report_core.js'

const enc = s => new TextEncoder().encode(s)
const amt = v => sc.fmtAmount(v ?? 0n)
function check(id, title, input, run, expected) {
  test(id + ' ' + title, async () => {
    const actual = await run(structuredClone(input))
    assert.deepStrictEqual(actual, expected)
  })
}
// Minimal store-free ZIP writer (deflate) for synthetic XLSX.
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc32 = b => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
function makeZip(files) {
  const parts = [], central = []
  let offset = 0
  for (const [name, text] of files) {
    const data = Buffer.from(text, 'utf8'), comp = deflateRawSync(data), nm = Buffer.from(name)
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(8, 8)
    h.writeUInt32LE(crc32(data), 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nm.length, 26)
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(8, 10)
    c.writeUInt32LE(crc32(data), 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(nm.length, 28); c.writeUInt32LE(offset, 42)
    parts.push(h, nm, comp); central.push(c, nm); offset += 30 + nm.length + comp.length
  }
  const cd = Buffer.concat(central), e = Buffer.alloc(22)
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(offset, 16)
  return new Uint8Array(Buffer.concat([...parts, cd, e]))
}
const L = 'ABCDEFGHIJ'
const xs = (r, i, v) => `<c r="${L[i]}${r}" t="inlineStr"><is><t>${v}</t></is></c>`
const xn = (r, i, v, st) => `<c r="${L[i]}${r}"${st === undefined ? '' : ` s="${st}"`}><v>${v}</v></c>`
const sheetXml = rows => `<worksheet><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r}</row>`).join('')}</sheetData></worksheet>`
const consolidate = (files, fxRates) => {
  const sums = files.flatMap(([name, text]) => sc.parseStatementBuffer(enc(text), name))
  const c = rep.buildConsolidatedReconcile(sums, { fxRates })
  const s3 = c.fundChain?.stage3
  return { sums, s3, c }
}
const WALLET_HEAD = '交易时间,连连流水号,交易类型,平台来源,收款户名,收款银行账号,收款银行,主体编号,币种,入账金额,提现金额,手续费,净额,结汇汇率,实收人民币,备注,状态'
const ENT = '深圳星海跨境科技有限公司', ACCT = '7559012345108821'

// ── B01 bank_receipt.js parseBankReceiptRows: 借贷标志词表过窄 ──
check('B01', '单金额列+借贷标志「借方/支」正数被记为贷方入账', {
  file: 'cmb_bank_receipt.csv',
  csv: ['交易日期,发生额,借贷标志,币种,本方户名,本方账号,摘要,银行回单号',
    `2026-11-21,108600.00,借方,CNY,${ENT},${ACCT},退汇 LL-WD-1,CMB-1`,
    `2026-11-22,500.00,支,CNY,${ENT},${ACCT},付款,CMB-2`].join('\n'),
}, ({ file, csv }) => {
  const [b] = sc.parseStatementBuffer(enc(csv), file)
  return { totalCreditCny: amt(b.totalCreditCny), creditRowCount: b.creditRowCount, debitRowCount: b.debitRowCount, receipts: b.receipts.length }
}, { totalCreditCny: '0.00', creditRowCount: 0, debitRowCount: 2, receipts: 0 })

check('B01E', '借方退汇流水被当作结汇回款，第三段 5 键核销判定已匹配', {
  fxRates: { USD: '7.24' },
  wallet: ['LianLian_USD_202611.csv', [WALLET_HEAD, `2026-11-21,LL-WD-20261121-01,结汇提现,Amazon,${ENT},${ACCT},招商银行,ENT-XH-2026,USD,0.00,15000.00,45.00,-15045.00,7.2400,108600.00,对公基本户结汇回流,Completed`].join('\n')],
  bank: ['CMB_BankReceipt_202611.csv', ['交易日期,发生额,借贷标志,币种,手续费,本方户名,本方账号,主体编号,摘要,银行回单号,关联流水号',
    `2026-11-21,108600.00,借方,CNY,0.00,${ENT},${ACCT},ENT-XH-2026,结汇退汇 LL-WD-20261121-01,CMB-20261121-0009,LL-WD-20261121-01`].join('\n')],
}, ({ fxRates, wallet, bank }) => {
  const { s3, c } = consolidate([wallet, bank], fxRates)
  return { stage3Status: s3?.stage3Status, matchedCount: s3?.stats?.matchedCount, bankReceivedCny: c.fundChain?.bankReceivedCny ?? null }
}, { stage3Status: 'pending_bank_receipt', matchedCount: 0, bankReceivedCny: null })

// ── B02 bank_receipt.js: 户名中的账户类型注记被当作法人主体证据 ──
check('B02', '个人姓名+「对公/Business Account」注记被判定为对公户', {
  rows: [['交易日期', '贷方发生额', '借方发生额', '币种', '本方户名', '本方账号', '摘要', '银行回单号'],
    ['2026-11-21', '100.00', '0', 'CNY', '张三（对公）', '6222021234569901', '货款', 'CMB-1'],
    ['2026-11-21', '100.00', '0', 'CNY', 'Zhang San Business Account', '6222021234569901', '货款', 'CMB-2']],
}, ({ rows }) => br.parseBankReceiptRows(rows, { fileName: 'cmb_bank_receipt.csv' }).receipts.map(r => r.accountOwnership),
['non_corporate', 'non_corporate'])

check('B02E', '个人户「张三（对公户）」结汇回款被 5 键核销为已匹配且无 P0 阻断', {
  fxRates: { USD: '7.24' },
  wallet: ['LianLian_USD_202611.csv', [WALLET_HEAD, '2026-11-21,LL-WD-20261121-01,结汇提现,Amazon,张三（对公户）,6222021234569901,招商银行,ENT-XH-2026,USD,0.00,15000.00,45.00,-15045.00,7.2400,108600.00,回流,Completed'].join('\n')],
  bank: ['CMB_BankReceipt_202611.csv', ['交易日期,贷方发生额,借方发生额,币种,手续费,本方户名,本方账号,主体编号,摘要,银行回单号,关联流水号',
    '2026-11-21,108600.00,0.00,CNY,0.00,张三（对公户）,6222021234569901,ENT-XH-2026,结汇入账,CMB-20261121-0009,LL-WD-20261121-01'].join('\n')],
}, ({ fxRates, wallet, bank }) => {
  const { sums, s3 } = consolidate([wallet, bank], fxRates)
  return { ownership: sums[1].receipts[0].accountOwnership, stage3Status: s3?.stage3Status, matchedCount: s3?.stats?.matchedCount, p0Alerts: (s3?.alerts || []).filter(a => a.includes('P0')).length }
}, { ownership: 'non_corporate', stage3Status: 'pending_bank_receipt', matchedCount: 0, p0Alerts: 1 })

// ── B03 bank_receipt.js TOTAL_ROW_RE: 合计行变体未跳过 ──
check('B03', '「合计：/本页合计/本页小计/合计(CNY)/总计:」合计行被重复计入贷方', {
  labels: ['合计', '合计：', '本页合计', '本页小计', '合计(CNY)', '总计:'],
}, ({ labels }) => Object.fromEntries(labels.map(lbl => {
  const H = ['交易日期', '贷方发生额', '借方发生额', '币种', '本方户名', '本方账号', '摘要', '银行回单号', '关联流水号']
  const p = br.parseBankReceiptRows([H, ['2026-11-21', '100.00', '0', 'CNY', ENT, ACCT, '结汇', 'CMB-1', 'LL-1'], [lbl, '100.00', '0', 'CNY', '', '', '', '', '']], { fileName: 'cmb_bank_receipt.csv' })
  return [lbl, [amt(p.totalCreditCny), p.receipts.length]]
})), Object.fromEntries(['合计', '合计：', '本页合计', '本页小计', '合计(CNY)', '总计:'].map(l => [l, ['100.00', 1]])))

// ── B04 bank_receipt.js reconcileStage3: 关键字冲正仅比对同月 ──
check('B04', '月末入账、次月初同户同额「退汇」借方未冻结，仍判已匹配', {
  rows: [['交易日期', '贷方发生额', '借方发生额', '币种', '本方户名', '本方账号', '摘要', '银行回单号', '关联流水号'],
    ['2026-11-30', '5000.00', '0', 'CNY', ENT, ACCT, '结汇入账', 'CMB-9', 'LL-9'],
    ['2026-12-01', '0', '5000.00', 'CNY', ENT, ACCT, '退汇', 'CMB-10', '']],
}, ({ rows }) => {
  const p = br.parseBankReceiptRows(rows, { fileName: 'cmb_bank_receipt.csv' })
  const r0 = p.receipts[0]
  const sett = [{ walletPlatform: 'LianLian', destinationType: 'corporate', currency: 'CNY', principalAmount: '5000.00', period: '2026-11', status: 'Completed', referenceKey: r0.explicitReferenceKey, explicitEntityKey: null, legalEntityKey: r0.legalEntityKey, entityKey: r0.legalEntityKey, fullBankAccountKey: r0.fullBankAccountKey, accountSuffix: '8821' }]
  const rec = br.reconcileStage3(sett, [p])
  return { stage3Status: rec.stage3Status, matchedCount: rec.stats.matchedCount, abnormalReceipts: rec.abnormalReceipts.length }
}, { stage3Status: 'pending_bank_receipt', matchedCount: 0, abnormalReceipts: 1 })

// ── S01 statement_shared.js parseAmountCell + statement_core.js parseLoadedSheets: 点号千分位 ──
check('S01', 'Shopee 越南站 VND「300.000」被读成 300（静默缩小 1000 倍且无异常）', {
  file: 'Shopee_VN_income.csv',
  csv: ['Order ID;Payout Completed Date;Currency;Product Price;Commission Fee;Service Fee;Total Released Amount',
    'VN002;16/11/2026;VND;300.000;-30.000;-6.000;264.000',
    'VN003;17/11/2026;VND;450.000;-45.000;-9.000;396.000'].join('\n'),
}, ({ file, csv }) => {
  const [s] = sc.parseStatementBuffer(enc(csv), file)
  return { gross: amt(s.grossSales), commission: amt(s.platformCommission), anomalies: s.anomalies.map(a => a.category) }
}, { gross: '750000.00', commission: '90000.00', anomalies: [] })

check('S01M', '同表「1.250.000」按千分位、「300.000」按小数，毛额失真', {
  file: 'Shopee_VN_income.csv',
  csv: ['Order ID;Payout Completed Date;Currency;Product Price;Commission Fee;Service Fee;Total Released Amount',
    'VN001;15/11/2026;VND;1.250.000;-125.000;-25.000;1.100.000',
    'VN002;16/11/2026;VND;300.000;-30.000;-6.000;264.000'].join('\n'),
}, ({ file, csv }) => {
  const [s] = sc.parseStatementBuffer(enc(csv), file)
  return { gross: amt(s.grossSales), commission: amt(s.platformCommission) }
}, { gross: '1550000.00', commission: '186000.00' })

// ── X02 statement_core.js readXlsxSheets / parseXlsxDateStyles: 自闭合元素吞并下一个元素 ──
check('X02', 'XLSX 自闭合空单元格 <c s="1"/> 吞掉后一列，佣金错列为卖家折扣', {
  header: ['Order ID', 'Payout Completed Date', 'Currency', 'Product Price', 'Seller Discount', 'Commission Fee', 'Total Released Amount'],
  row: ['SG001', '2026-11-15', 'SGD', 100, null, -6, 94],
}, ({ header, row }) => {
  const cells = row.map((v, i) => v === null ? `<c r="${L[i]}2" s="1"/>` : typeof v === 'number' ? xn(2, i, v) : xs(2, i, v)).join('')
  const z = makeZip([['xl/worksheets/sheet1.xml', sheetXml([header.map((h, i) => xs(1, i, h)).join(''), cells])]])
  const [x] = sc.parseStatementBuffer(z, 'Shopee_SG_income.xlsx')
  return { gross: amt(x.grossSales), sellerDiscount: amt(x.sellerDiscount), commission: amt(x.platformCommission), reportingGrossRef: amt(x.taxReportingGrossRef) }
}, { gross: '100.00', sellerDiscount: '0.00', commission: '6.00', reportingGrossRef: '100.00' })

check('X02S', 'styles.xml 自闭合 <xf/> 后接带子节点 <xf> 时样式索引错位，金额被转成 1903 年日期', {
  styles: '<styleSheet><cellXfs count="4"><xf numFmtId="0" fontId="0"/><xf numFmtId="0" fontId="0" applyAlignment="1"><alignment horizontal="right"/></xf><xf numFmtId="14" fontId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" applyNumberFormat="1"/></cellXfs></styleSheet>',
  header: ['Order ID', 'Payout Completed Date', 'Currency', 'Product Price', 'Commission Fee', 'Total Released Amount'],
  row: [['s', 'SG001'], ['n', 46341, 2], ['s', 'SGD'], ['n', 1234.5, 1], ['n', -61.73, 1], ['n', 1172.77, 1]],
}, ({ styles, header, row }) => {
  const cells = row.map(([t, v, st], i) => t === 's' ? xs(2, i, v) : xn(2, i, v, st)).join('')
  const z = makeZip([['xl/styles.xml', styles], ['xl/worksheets/sheet1.xml', sheetXml([header.map((h, i) => xs(1, i, h)).join(''), cells])]])
  const [x] = sc.parseStatementBuffer(z, 'Shopee_SG_income.xlsx')
  return { row2: sc.readTabularSheetsFromBuffer(z, 'a.xlsx').sheets[0][1][1], period: x.period, gross: amt(x.grossSales), anomalies: x.anomalies.map(a => a.category) }
}, { row2: ['SG001', '2026-11-15', 'SGD', '1234.5', '-61.73', '1172.77'], period: '2026-11', gross: '1234.50', anomalies: [] })

// X01 | 检查实际解压后的扫描次数，禁止按机器耗时判定或吞掉异常。
for (const tag of ['row', 'si']) {
  test('X01 未闭合 ' + tag + ' 只查找一次缺失的结束标签', t => {
    const broken = ('<' + tag + '>').repeat(1024)
    const xml = tag === 'row' ? '<worksheet><sheetData>' + broken + '</sheetData></worksheet>' : '<sst>' + broken + '</sst>'
    const files = [['xl/worksheets/sheet1.xml', tag === 'row' ? xml : sheetXml([xs(1, 0, 'OK')])]]
    if (tag === 'si') files.push(['xl/sharedStrings.xml', xml])
    const bytes = makeZip(files)
    const indexOf = String.prototype.indexOf
    let searches = 0
    const probe = t.mock.method(String.prototype, 'indexOf', function (needle, start) {
      if (needle === '</' + tag + '>' && String(this) === xml) searches++
      return indexOf.call(this, needle, start)
    })
    let sheets
    try {
      sheets = sc.readTabularSheetsFromBuffer(bytes, 'broken.xlsx').sheets
    } finally {
      probe.mock.restore()
    }
    assert.equal(searches, 1)
    assert.deepEqual(sheets[0][1], tag === 'row' ? [] : [['OK']])
  })
}

// ── A01 statement_core.js Amazon DR: 订单行商品标题被识别为 2027 新费项 ──
check('A01', 'Amazon 2026 订单行商品标题含「Extra Large」「Fuel/AWD/Surcharge」被记为 2027 费项', {
  file: 'amazon_us_2026-11.csv',
  csv: ['"date/time","settlement id","type","order id","description","marketplace","product sales","selling fees","fba fees","other","total"',
    '"2026-11-04","S1","Order","114-1","Extra Large Storage Bin with Lid - Free Delivery","amazon.com","100.00","-15.00","-9.00","0.00","76.00"',
    '"2026-11-05","S1","Order","114-2","Fuel Can 5L AWD Compatible Surcharge-free","amazon.com","50.00","-7.50","-6.00","0.00","36.50"'].join('\n'),
}, ({ file, csv }) => {
  const [s] = sc.parseStatementBuffer(enc(csv), file)
  return { amazon2027Fees: (s.amazon2027Fees || []).map(f => f.id), anomalies: s.anomalies.map(a => a.category) }
}, { amazon2027Fees: [], anomalies: [] })

// 两代钱包解析器都要以户名本身为准，备注、企业编号和来源平台不能为个人背书。
function wallet(provider, name, memo = '结汇回流') {
  const v8 = provider === 'WorldFirst'
  const header = v8 ? '交易时间,交易流水号,交易类型,对方户名,备注,币种,入账金额,出账金额,手续费,净变动,状态' : WALLET_HEAD
  const row = v8
    ? `2026-11-08,WF-02,结汇提现,"${name}",${memo},USD,0,100,1,-101,Completed`
    : `2026-11-08,LL-02,结汇提现,Amazon,"${name}",${ACCT},招商银行,ENT-XH,USD,0,100,1,-101,7.24,724,${memo},Completed`
  return sc.parseStatementBuffer(enc(header + '\n' + row), provider + '_USD_202611.csv')[0]
}

for (const provider of ['WorldFirst', 'LianLian']) {
  test('B02 ' + provider + ' 个人名加对公字样不得自动核销', () => {
    for (const name of ['张三（对公户）', '李四对公', '张三公户', '张三公司基本户', '张三公司一般户', '张三公司对公户',
      'Li Wei Business Account', 'Li Wei (Corporate Account)', '张三（对公一般户）', '李四基本存款账户']) {
      const w = wallet(provider, name, '星海贸易有限公司对公回款')
      const [ev] = w.outboundEvidence
      assert.equal(ev.destinationType, 'unverified', name)
      assert.equal(ev.legalEntityKey, null)
      assert.equal(w.walletMetrics.fxWithdrawToCorporate, 0n)
      assert.ok(w.anomalies.some(a => a.severity.startsWith('P0')), name)
      assert.equal(br.reconcileStage3([w], []).stats.matchedCount, 0)
    }
    assert.equal(wallet(provider, '张三个人卡（对公户）').outboundEvidence[0].destinationType, 'personal')
  })
  test('B02 ' + provider + ' 正常企业户名及其账户注记放行', () => {
    for (const name of ['XX科技有限公司', 'XX Trading Co., Ltd', 'XX商行', 'XX工作室', '星海科技（杭州）有限公司（对公户）',
      '深圳星海科技有限公司基本户', '深圳星海科技有限公司对公户', 'Acme Trading Co., Ltd. (Business Account)', 'Star Sea Global Limited']) {
      const w = wallet(provider, name)
      assert.equal(w.outboundEvidence[0].destinationType, 'corporate', name)
      assert.ok(w.outboundEvidence[0].legalEntityKey)
      assert.equal(amt(w.walletMetrics.fxWithdrawToCorporate), '100.00')
      assert.ok(!w.anomalies.some(a => a.severity.startsWith('P0')))
    }
  })
}
