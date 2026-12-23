import test from 'node:test'
import assert from 'node:assert/strict'
import { renderDiagnosticReportHtml, serializeSummary } from '../lib/report_core.js'
import { parseStatementBuffer } from '../lib/statement_core.js'

const HEAD = '订单号,结算时间,站点,币种,经营模式,商品零售价,商家优惠券,退款金额,平台佣金,尾程物流费,应结金额'
const parse = (...rows) => parseStatementBuffer(Buffer.from([HEAD, ...rows].join('\n')), 'temu_settlement.csv')[0]
const hit = (s) => s.anomalies.filter((a) => a.category.startsWith('Temu 账单混有多个币种'))

test('Temu 账单混币种时给出阻断提示，单币种不提示', () => {
  const mixed = parse('T1,2026-11-03,US,USD,半托管,100,0,0,10,5,85', 'T2,2026-11-04,DE,EUR,半托管,200,0,0,20,10,170')
  assert.equal(mixed.currency, 'UNKNOWN')
  assert.equal(hit(mixed).length, 1)
  assert.equal(hit(mixed)[0].severity, 'P0-阻断')
  assert.match(hit(mixed)[0].detail, /USD、EUR/)
  // 页面和报告只显示类别和下一步，两处都要说清是哪几种币、该怎么办
  const shown = serializeSummary(mixed).anomalies[0]
  assert.equal(shown.category, 'Temu 账单混有多个币种（USD、EUR）')
  assert.match(shown.detail, /按币种把账单拆成多份/)
  assert.match(renderDiagnosticReportHtml({ summaries: [mixed] }), /混有多个币种（USD、EUR）[\s\S]*按币种把账单拆成多份/)
  assert.equal(hit(parse('T1,2026-11-03,US,USD,半托管,100,0,0,10,5,85', 'T2,2026-11-04,US,USD,半托管,200,0,0,20,10,170')).length, 0)
})

const mixedHits = (s) => s.anomalies.filter((a) => /账单混有多个币种（.+）$/.test(a.category))

test('TikTok Shop 账单混币种时给出阻断提示，合计行币种留空不误报', () => {
  const head = 'statement id,statement date,type,order id,region,currency,gross sales,tiktok shop commission fee,total settlement amount'
  const parse = (...rows) => parseStatementBuffer(Buffer.from([head, ...rows].join('\n')), 'tiktok_orders.csv')[0]
  const mixed = mixedHits(parse('S1,2026-11-03,Order,O1,US,USD,100,-10,90', 'S2,2026-11-04,Order,O2,UK,GBP,200,-20,180'))
  assert.equal(mixed.length, 1)
  assert.equal(mixed[0].severity, 'P0-阻断')
  assert.match(mixed[0].detail, /USD、GBP/)
  assert.equal(mixedHits(parse('S1,2026-11-03,Order,O1,US,USD,100,-10,90', 'S2,2026-11-04,Order,O2,US,USD,200,-20,180', ',,Total,,,,300,-30,270')).length, 0)
})

test('Amazon 账单混币种时给出阻断提示：Flat File V2 看币种列，Date Range 看站点', () => {
  const v2Head = 'settlement-id\tsettlement-start-date\tsettlement-end-date\tdeposit-date\ttotal-amount\tcurrency\ttransaction-type\torder-id\tamount-type\tamount-description\tamount\tposted-date'
  const v2 = (second) => parseStatementBuffer(Buffer.from([v2Head,
    'S1\t2026-11-01\t2026-11-14\t2026-11-16\t100\tUSD\t\t\t\t\t\t', 'S1\t\t\t\t\t\tOrder\tO1\tItemPrice\tPrincipal\t100\t2026-11-03',
    `S2\t2026-11-01\t2026-11-14\t2026-11-16\t200\t${second}\t\t\t\t\t\t`, 'S2\t\t\t\t\t\tOrder\tO2\tItemPrice\tPrincipal\t200\t2026-11-04',
  ].join('\n')), 'amazon_v2.txt')[0]
  assert.match(mixedHits(v2('EUR'))[0].detail, /USD、EUR/)
  assert.equal(mixedHits(v2('USD')).length, 0)

  const range = (site, preamble = '"Includes Amazon Marketplace transactions"') => parseStatementBuffer(Buffer.from([preamble,
    '"date/time","settlement id","type","order id","description","quantity","marketplace","product sales","selling fees","fba fees","other","total"',
    '"Nov 3, 2026 1:00:00 AM PST","S1","Order","O1","x","1","amazon.com","100","-15","-5","0","80"',
    `"Nov 4, 2026 1:00:00 AM PST","S1","Order","O2","x","1","${site}","200","-30","-10","0","160"`,
  ].join('\n')), 'amazon_range.csv')[0]
  assert.match(mixedHits(range('amazon.ca'))[0].detail, /USD、CAD/)
  assert.equal(mixedHits(range('amazon.com')).length, 0)
  assert.equal(mixedHits(range('amazon.ca', 'Currency: USD')).length, 0, '说明行写明结算币种时不按站点推断')
})
