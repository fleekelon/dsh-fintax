// Wave 1 | 归档、年报、税额和界面。合成记录、内存存储、固定时钟。
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { calculate as calc } from '../lib/calc.js'
import { CalcInputError, checkedRoom, taxProduct } from '../lib/calc_shared.js'
import * as H from '../lib/history_core.js'
import { buildArchiveKpis as kpis } from '../lib/archive_kpis.js'
import { renderAnnualSummaryHtml as html } from '../lib/annual_report.js'
import { BASE_CALC_SCENARIOS as specs } from '../src/client/calc_specs_base.js'
import { buildInitialValues, fieldApplies } from '../src/client/calc_specs.js'

const src = name => readFileSync(new URL('../src/client/' + name + '.js', import.meta.url), 'utf8')
const row = (entityKey='a', extra={}) => ({month:'2026-01',entityKey,platforms:['Amazon'],...extra})
const summary = (rows,opts={}) => H.buildAnnualSummary(rows,{year:2026,...opts})
const cards = (rows,opts) => summary(rows,opts).threeJurisdictions
const store = rows => ({load:()=>rows, save:x=>{rows=x}})
const backup = records => ({schemaVersion:H.BACKUP_SCHEMA,records,checksum:H.computeBackupChecksum(records)})
const pick = (o,...ks) => Object.fromEntries(ks.map(k=>[k,o[k]]))
const attempt = fn => {try{return fn()}catch(e){if(!e.code) throw e;return e.code}}
function check(id, title, input, run, expected) {
  test(id + ' ' + title, async () => {
    assert.deepStrictEqual(await run(structuredClone(input)), expected)
  })
}

const pair=[row('a',{id:'A',grossCny:100}),row('b',{id:'B',grossCny:200})]
check('R01','主键与业务键命中不同记录时拒绝覆盖',pair, rows=>{
  const db=store(rows)
  const rec={...rows[0],entityKey:'b'}
  const result=attempt(()=>H.importArchiveBackup(db,backup([rec]),{mode:'merge_overwrite'}).overwritten)
  return [result,db.load().map(x=>x.entityKey).sort(),summary(db.load(),{entityKey:'b'}).annual.grossCny]
},['BACKUP_ID_SOURCE_CONFLICT',['a','b'],200])
check('R02','确认覆盖前目标档被另一操作更改',pair, rows=>{
  const db=store(rows)
  const preview=H.reassignArchiveEntity(db,'A',{entityKey:'b'})
  assert.equal(preview.reason,'source_key_collision')
  const latest=H.reassignArchiveEntity(db,'B',{euOrderCount:31})
  assert.equal(latest.conflict,false)
  const commit=H.reassignArchiveEntity(db,'A',{entityKey:'b',expectedRevision:preview.target.revision,force:true,
    expectedCollisions:preview.conflicts.map(x=>({id:x.id,revision:x.revision}))})
  return [commit.conflict,commit.statusCode??200,db.load().length,db.load().find(x=>x.legacyId==='B')?.euOrderCount??null]
},[true,409,2,31])
check('R03','跨主体明细禁止生成合并平台判定',['a','b'].map(k=>row(k,{sites:['DE','US'],euSalesEur:1100,usSalesUsd:11000,usTransactionCount:101})),rows=>{
  const {euDac7:e,us1099k:u}=cards(rows)
  return [e.metrics.exceedsThreshold,u.metrics.meetsFederalDualThreshold,e.metrics.platformVerdicts.map(v=>v.exceedsThreshold),u.metrics.platformVerdicts.map(v=>v.meetsFederalDualThreshold)]
},[null,false,[],[]])
check('R04','混合站点缺少拆分不能把店铺全部人民币计入欧盟',row('a',{sites:['DE','UK'],currencies:['EUR','GBP'],grossCny:15601,euOrderCount:1}),r=>{
 const e=cards([r]).euDac7
 return [e.metrics.euSalesEur,e.status]
},[null,'pending_data'])
check('R05','明确加拿大站不能因平台名称计入美国',row('a',{platforms:['Walmart'],sites:['CA'],currencies:['CAD'],grossCny:150000,platformBreakdown:[{platform:'Walmart',site:'CA',currency:'CAD',grossCny:150000,transactionCount:201}]}),r=>{
 const u=cards([r]).us1099k
 return [u.triggered,u.metrics.usSalesUsd,u.status]
},[false,null,'not_applicable'])
const sales=(currency,grossOrig,grossCny)=>({role:'sales_platform',platform:'Amazon',site:'DE',currency,grossOrig,grossCny,orderCount:1})
const archive=rs=>kpis(rs,{breakdown:rs,totals:{grossCny:rs.reduce((s,x)=>s+x.grossCny,0)}})
check('R06','归档原币缺失不能当作实录零', [sales('EUR',null,15678)], rs=>{
 const a=archive(rs)
 return [a.euSalesEur,a.currencySource,a.platformBreakdown[0].grossOrig]
},[2010,'estimated_from_cny',null])
check('R07','一分折算额在归档重读时只累计一次',[sales('EUR',1999.99,15599.92),sales('CNY',0.08,0.08)],rs=>{
 const a=archive(rs),e=cards([row('a',a)]).euDac7.metrics
 return [a.euSalesEur,e.euSalesEur,e.exceedsThreshold===true]
},[2000,2000,false])
check('R08','无效基准日拒绝而非透传',['2027-02-29','2027-02-30','2026-13-01'],ds=>ds.map(asOfDate=>attempt(()=>summary([],{asOfDate}).asOfDate)),Array(3).fill('INVALID_AS_OF_DATE'))
check('R09','有正确校验和的越界金额不能恢复为零',[{month:'2026-01',grossCny:1e16}],rs=>{
 const db=store([]);return [attempt(()=>H.importArchiveBackup(db,backup(rs)).imported),db.load().map(x=>x.grossCny)]
},['INVALID_BACKUP_RECORD',[]])
check('R10','非法恢复时间戳不得自动移到三月',[{month:'2027-02',savedAt:'2027-02-29T00:00:00Z'}],rs=>attempt(()=>H.importArchiveBackup(store([]),backup(rs)).history[0].savedAt),'INVALID_BACKUP_RECORD')

// 算税与政策日期边界
check('R11','超限进口停止给出限额内优惠应纳额',{price:5000.01},p=>pick(calc('cross_border_import',p),'withinLimit','taxPayable'),{withinLimit:false,taxPayable:null})
check('R12','九个百分点半分舍入与价税合计',{amount:26.5,rate:0.09,inclusive:false},p=>{
 const v=calc('vat',p),e=calc('export_rebate',{purchaseAmount:p.amount,rebateRate:p.rate})
 return [v.taxAmount,v.grossAmount,e.taxRefund]
},[2.39,28.89,2.39])
check('R13','年终奖按两方案可见税额比较',{bonus:1000.01,annualComprehensiveTaxableIncome:35000.04},p=>pick(calc('annual_bonus_iit',p).dualTrack,'totalTaxSeparate','totalTaxCombined','recommendedMethod','taxSaving'),{totalTaxSeparate:1080,totalTaxCombined:1080.01,recommendedMethod:'separate',taxSaving:0.01})
check('R14','小微剩余收入空间不能少一分',{revenue:1,annualTaxableIncome:2999999.99},p=>calc('cbec_assessed_cit',p).cliffComparison.remainingRevenueToCliff,0.25)
check('R15','极小所得率反推不得返回无限金额',{revenue:1,taxableIncomeRate:1e-320},p=>attempt(()=>calc('cbec_assessed_cit',p).cliffComparison.cliffRevenueEquiv),'INVALID_CALC_INPUT')
check('R16','两条开票路径税后优势等于两路径净利之差',{barePurchaseAmount:100,supplierMarkupRate:0.08,exportRevenue:100.38},p=>{
 const d=calc('export_invoice_breakeven',p).citComparison
 return [d.invoicedAfterTaxProfit,d.noInvoiceAfterTaxProfit,d.afterTaxAdvantageOfInvoice]
},[4.56,0.18,4.38])
check('R17','加点恰等临界时不能声称少花',{barePurchaseAmount:100,supplierMarkupRate:0.13},p=>{
 const d=calc('export_invoice_breakeven',p)
 const tiny=calc('export_invoice_breakeven',{barePurchaseAmount:1,supplierMarkupRate:0.131})
 return [d.cashSavingWithInvoice,/持平/.test(d.steps[6]),/持平/.test(d.summaryLine),tiny.cashSavingWithInvoice]
},[0,true,true,0])
check('R18','免抵退留抵去向守恒',{exportFobCny:0.5,totalInputVat:1},p=>{
 const r=calc('export_rebate_manufacturer',p)
 return [r.endingCredit,r.taxRefund,r.nextCarryover]
},[1,0.07,0.93])
check('R19','无进项时不存在成本占比平衡点',{rolling12mTaxableSales:5000000,inputVatRate:0},p=>{
 const r=calc('vat_taxpayer_threshold',p)
 return [r.breakevenInputPct,r.breakevenInputRatio,r.summaryLine.includes('null')]
},[null,null,false])
const ct={purchaseGrossCny:113,exportFobCny:135.6,isConsumptionTaxItem:true,hasValidCmaReport:true,meetsNationalStandard:true,cmaScopeCovered:true,exportConsumptionTaxExempt:false}
const impact=p=>calc('export_rebate_cancel_impact',p)
check('R20','常规光伏开征前不扣消费税',{...ct,productCategory:'pv_general',exportDate:'2027-03-31'},p=>{
 const r=impact(p)
 return [r.stageStatus.pvGeneralExciseStarted,r.domesticProductionConsumptionTaxCny,r.newGrossProfit]
},[false,0,20])
check('R21','常规光伏四个百分点生效后零税率不能绕过',{...ct,productCategory:'pv_general',exportDate:'2028-04-01',consumptionTaxRate:0},p=>{
 const r=impact(p)
 return [r.stageStatus.pvGeneral4PctEffective,r.applicableConsumptionTaxRate,r.domesticProductionConsumptionTaxCny]
},[true,0.04,4])
check('R22','明确品类时默认按生效档，显式冲突标注模拟',[
 {productCategory:'nev_67',exportDate:'2027-04-01',},
 {productCategory:'battery_22',exportDate:'2027-01-01',newRebateRate:0.06},
 {productCategory:'bamboo_ecig_24',exportDate:'2027-04-01',oldRebateRate:0.13,newRebateRate:0.09}
],ps=>ps.map(p=>{const r=impact({purchaseGrossCny:113,exportFobCny:135.6,...p});return [r.newRebateRate,r.newVatRefund,r.summaryLine.includes('模拟')] }),[[0.09,9,false],[0.06,6,true],[0.09,9,true]])
check('R23','退运截止日不能越过四位年份后截断',{exportValueCny:100,customsCode:'1210',exportDate:'2026-12-31',zoneExitDate:'9999-12-31'},p=>attempt(()=>calc('cbec_return_duty_exempt',p).returnDeadline),'INVALID_CALC_INPUT')

// Render the actual exported components with in-memory hooks and a deterministic clock.
class Clock extends Date { constructor(...args){super(...(args.length?args:[2026,11,12]))} }
function mount(name,fn,values={},extra={}) {
 let index=0
 const context={Date:Clock,h:(type,props,...children)=>({type,props,children}),Icon:0,ConfidenceBadge:0,SideDrawer:0,
   useCallback:f=>f,useEffect:()=>{},useRef:current=>({current}),useLatestRequest:()=>[()=>({isCurrent:()=>true}),()=>{}],
   useState:v=>{const i=index++;return [Object.hasOwn(values,i)?values[i]:typeof v==='function'?v():v,()=>{}]},
   money:String,CALC_SCENARIOS:specs,buildInitialValues,fieldApplies,...extra}
 const deadline=src('api').split('export function getNextFilingDeadline')[1].split('export function downloadText')[0]
 const code='function getNextFilingDeadline'+deadline+'\n'+src(name).replace(/^import .*$/gm,'').replace(/^export /gm,'')
 return runInNewContext(code+'\n'+fn,context)
}
function flat(o){return typeof o==='object'&&o!==null?[o,...(o.children||[]).flatMap(flat)]:[]}
function words(o){return typeof o==='string'||typeof o==='number'?String(o):(o?.children||[]).map(words).join('')}
check('R24','前端账单来源与接口的代扣及补贴默认口径',{reportedGrossRevenue:100,reportedGrossSource:'statement_reference',marketplaceWithheldTax:10,subsidies:5,actualPayout:105},async p=>{
 let params
 const code='platform_tax_reconcile'
 const component=mount('tab_calc','CalculatorTab',{2:{[code]:{...buildInitialValues(specs.find(s=>s.code===code)),...p,refunds:0,platformFees:0,cutoffAndFxDiff:0}}},{callApi:async(_,req)=>{params=JSON.parse(req.body).params;return {result:{}}}})
 const tree=component({t:{},isZh:true})
 await flat(tree).find(x=>x.type==='button'&&words(x)==='立即计算').props.onClick()
 assert.ok(params)
 return [params,p].map(x=>calc(code,x).payoutReconciliation.theoreticalPayout)
},[105,105])
function annualView(s,year='2025',isZh=true) {
 return mount('tab_annual','AnnualArchiveTab',{0:year,2:s})({active:true,t:{},isZh})
}
check('R25','过期年报标题不得跳到下一年度',{year:2025,deadlineDate:'2026-01-31'},s=>{
 const title=words(flat(annualView(s)).find(x=>x.props?.className==='ftx-hero-title'))
 return [title.match(/\d{4}-\d\d-\d\d/)[0],title.includes('已过')]
},['2026-01-31',true])
check('R26','无归档资料不计作通过',{year:2026},p=>{
 const s=summary([],p)
 const sub=words(flat(annualView(s,'2026')).find(x=>x.props?.className==='ftx-hero-sub'))
 return sub.match(/\d+ \/ 3/)[0]
},'0 / 3')
check('R27','切换筛选时不展示上一年的合计',{year:2025,scopeLabel:'A_OLD',deadlineDate:'2026-01-31'},s=>words(annualView(s,'2027')).includes('A_OLD'),false)
check('R28','零值和空值在算税标题分离',[null,0],xs=>xs.map(taxPayable=>{
 const view=mount('tab_calc','CalculatorTab',{0:'cross_border_import',8:{taxPayable}})({t:{},isZh:true})
 const title=words(flat(view).find(x=>x.props?.style?.fontSize===18&&x.props.className==='ftx-num'))
 return title.match(/应纳税额 ([^ （]+)/)?.[1]??title
}),['待核','0'])


// 年度提示、备份校验及金额展示
check('R29','平日到期不能输出周末顺延',row('a',{month:'2027-01',sites:['US'],usSalesUsd:20001,usTransactionCount:201}),r=>{
 const u=cards([r],{year:2027}).us1099k
 return [u.deadline,u.alerts[0].includes('周末顺延')]
},['2028-01-31',false])
check('R30','字符串假值不能使不完整银行链路变为已验证',[{month:'2026-01',stage3Status:'matched',stage3BankReceivedCny:10,stage3CoverageComplete:'false'}],rs=>attempt(()=>H.importArchiveBackup(store([]),backup(rs)).history[0].stage3Verified),'INVALID_BACKUP_RECORD')
check('R31','英文模式增值税标题不得回落中文',{amount:0},p=>{
 const r=calc('vat',p)
 const view=mount('tab_calc','CalculatorTab',{0:'vat',8:r})({t:{},isZh:false})
 const title=words(flat(view).find(x=>x.props?.style?.fontSize===18&&x.props.className==='ftx-num'))
 return title
},'Net 0 CNY, VAT 0 CNY, gross 0 CNY')
check('R32','重分配只改笔数时保留稳定店铺键',row('a',{id:'A',shopKey:'S1',shopLabel:'Store'}),r=>{
 const db=store([r])
 return H.reassignArchiveEntity(db,'A',{entityKey:'a',shopLabel:'Store',euOrderCount:1}).entry.shopKey
},'s1')
check('R33','确认日期的常规光伏未确认国标与附表不能视作已确认',{purchaseGrossCny:113,exportFobCny:135.6,exportDate:'2027-04-01',productCategory:'pv_general',isConsumptionTaxItem:true,hasValidCmaReport:true,meetsNationalStandard:null,cmaScopeCovered:''},p=>pick(impact(p),'cmaGateBlocked','applicableConsumptionTaxRate'),{cmaGateBlocked:true,applicableConsumptionTaxRate:0.04})
check('R34','按自定义低基准税率推算的崖点示例不得固定为十五万元',{revenue:1,citRate:0.03,smallLowProfit:true},p=>{
 const r=calc('cbec_assessed_cit',p)
 return [r.cliffComparison.taxAt3mSmallLowProfit,r.steps.join('').includes('150,000')]
},[90000,false])

check('R35','附加参考值应以展示的应纳增值税为基数',{policySimulation:true,purchaseGrossCny:113,exportFobCny:113.37},p=>{
 const r=impact(p)
 return [r.newVatPayable,Number(r.warnings.join('').match(/约增税 ([\d.]+)/)[1])]
},[0.04,0])
check('R36','一家确认零收入不能覆盖另一家的全额退款',[row('a',{shopKey:'s1',zeroSalesConfirmed:true}),row('a',{shopKey:'s2',grossCny:100,refundCny:100})],rs=>[summary(rs).monthlySeries[0].status,H.computeRolling12m(rs,{entityKey:'a'}).zeroSalesMonthsCount],['recorded',0])
check('R37','年报月格零收入不能隐藏阻断项',row('a',{zeroSalesConfirmed:true,p0Count:1}),r=>{
 const cell=html(summary([r])).match(/<div class="mo-cell [^"]+"><div class="mo-id">01月<\/div><div class="mo-st">[^<]*/)[0]
 return [cell.includes('mo-p0'),cell.includes('P0:1')]
},[true,true])
check('R38','佣金净额预警包含恰好百分之十五的边界',{reportedGrossRevenue:1.61,platformFees:1.4,declaredVatSales:0},p=>calc('platform_tax_reconcile',p).declarationDiagnosis.nettingTrapDetected,true)


// 二次审查：独立核对写入前后状态、交互及计算边界。
test('R02 缺少、重复、过期或伪造任一版本凭据时拒绝覆盖，重新确认才允许保存', () => {
  const db = store(structuredClone(pair))
  const apply = patch => H.reassignArchiveEntity(db, 'A', { entityKey: 'b', ...patch })
  const preview = apply({})
  const expectedRevision = preview.target.revision
  const expectedCollisions = preview.conflicts.map(({ id, revision }) => ({ id, revision }))
  const valid = { force: true, expectedRevision, expectedCollisions }
  const [other] = expectedCollisions
  const before = structuredClone(db.load())
  for (const patch of [
    { force: true }, { force: true, expectedRevision }, { force: true, expectedCollisions },
    ...[null, 'bad', '', other.revision].map(expectedRevision => ({ ...valid, expectedRevision })),
    ...[null, {}, [], [null], [other, other], [{ id: other.id }], [{ ...other, id: 'bogus' }],
      [{ ...other, revision: expectedRevision }]].map(expectedCollisions => ({ ...valid, expectedCollisions })),
  ]) {
    const result = apply(patch)
    assert.equal(result.statusCode, 409)
    assert.equal(result.conflictType, 'revision_conflict')
    assert.deepEqual(db.load(), before)
  }
  assert.equal(apply(valid).overwrittenCount, 1)
  assert.equal(db.load().length, 1)
})

test('光伏零输入与归一税率等价，含税采购不重复扣减，CMA 只补差额', () => {
  for (const [exportDate, report, rate, extra, ref] of [
    [undefined, false, 0.04, 0, null],
    ['2027-04-01', false, 0.04, 2, 2],
    ['2028-03-31', true, 0.02, 0, null],
    ['2028-04-01', false, 0.04, 0, null],
  ]) {
    const p = { ...ct, policySimulation: !exportDate, productCategory: 'pv_general', exportDate, hasValidCmaReport: report,
      purchasePriceIncludesConsumptionTax: true, consumptionTaxRate: 0 }
    const r = impact(p)
    assert.deepEqual(r, impact({ ...p, consumptionTaxRate: exportDate ? 0.02 : 0.04 }))
    assert.deepEqual([r.applicableConsumptionTaxRate, r.cmaRiskExtraTax, r.conditionalCmaConsumptionTaxRef,
      r.unrefundedConsumptionTaxCostCny], [rate, extra, ref, extra])
    if (extra) assert.match(r.warnings.join(''), /2\.00% 条件参考值/)
  }
})

test('同年切换主体，加载中或失败均保留选项并隐藏上一主体，跨年清空', () => {
  const loaded = { year: 2026, filters: { entityKey: 'a' }, scopeLabel: 'OLD_SUMMARY',
    availableEntities: ['a', 'b'].map(entityKey => ({ entityKey, entityLabel: entityKey, snapshotCount: 1 })) }
  for (const [year, busy, err] of [['2026', true, ''], ['2026', false, 'error'], ['2027', true, '']]) {
    const view = mount('tab_annual', 'AnnualArchiveTab', { 0: year, 1: 'b', 2: loaded, 4: busy, 9: err })(
      { active: true, t: {}, isZh: true })
    const select = flat(view).find(x => x.props?.['aria-label'] === '筛选年度主体')
    assert.deepEqual(select.children.map(x => x.props.value), year === '2026' ? ['', 'a', 'b'] : [''])
    assert.ok(!words(view).includes('OLD_SUMMARY'))
  }
})

test('1099-K 归档与年报独立重算，站点优先于币种和平台，明确非美站时不猜测', () => {
  const line = (platform, site, grossOrig = 120) => ({
    role: 'sales_platform', platform, site, currency: 'USD', grossOrig, grossCny: grossOrig * 7.2, orderCount: 3,
  })
  const ca = line('Amazon', 'CA', 50000)
  const wm = line('Walmart', null)
  for (const [rows, amount, count] of [
    [[line('PayPal', null)], 120, 3], [[line('Stripe', 'GLOBAL')], 120, 3],
    [[line('Shopify', 'DTC')], 120, 3], [[wm], 120, 3],
    [[ca, wm], null, null], [[wm, ca], null, null], [[ca, line('PayPal', null)], null, null],
    [[ca, line('Amazon', 'US')], 120, 3], [[ca, line('Amazon', 'US'), wm], 240, 6],
  ]) {
    const a = archive(rows)
    assert.deepEqual([a.usSalesUsd, a.usTransactionCount], [amount, count])
    for (const entry of [a, { ...a, usSalesUsd: null, usTransactionCount: null }]) {
      const us = cards([row('a', entry)]).us1099k
      assert.deepEqual([us.triggered, us.metrics.usSalesUsd, us.metrics.usTransactionCount],
        [amount !== null, amount, count])
    }
  }
})

test('公共算术支持 E/e、半分进位、向下取分和合法年度亏损', () => {
  assert.equal(taxProduct('2.65E1', '9E-2'), 2.39)
  assert.equal(taxProduct(113, '1.3e-1', true), 13)
  assert.equal(checkedRoom('3E6', '2999999.99', 1, '4E-2'), 0.25)
  assert.equal(checkedRoom(1, 0.99, 1, 0.03), 0.33)
  assert.equal(checkedRoom(1, 2, 1, 0.04), 0)
  assert.equal(calc('cbec_assessed_cit', { revenue: 1, annualTaxableIncome: -0.01 })
    .cliffComparison.remainingRevenueToCliff, 75000000.25)
})

test('无效输入均报 CalcInputError，不允许负值、溢出或除零', () => {
  for (const bad of [-1, NaN, Infinity, -Infinity, '1E999999', '1E-99999', '1e', '0x10', null, false, {}, 1e30]) {
    for (const args of [[bad, 1], [1, bad], [1, 1, false, bad]]) {
      assert.throws(() => taxProduct(...args), CalcInputError)
    }
    for (const args of [[bad, 0, 1, 1], [1, bad, 1, 1], [1, 0, bad, 1], [1, 0, 1, bad]]) {
      assert.throws(() => checkedRoom(...args), CalcInputError)
    }
  }
  assert.throws(() => taxProduct(1, 0.02, false, 0.03), CalcInputError)
  for (const args of [[1, 2, 1, 0], [1.2, 0, 1, 1], [1, 0, 1, 1e-320]]) {
    assert.throws(() => checkedRoom(...args), CalcInputError)
  }
})

test('进口超限仅凭 withinLimit=false 即点亮标题预警', () => {
  for (const withinLimit of [false, true, undefined]) {
    const view = mount('tab_calc', 'CalculatorTab', { 0: 'cross_border_import', 8: { withinLimit, taxPayable: null } })(
      { t: {}, isZh: true })
    const title = flat(view).find(x => x.props?.style?.fontSize === 18 && x.props.className === 'ftx-num')
    assert.equal(title.props.style.color, withinLimit === false ? 'var(--ftx-p1-fg)' : 'var(--ftx-ink)')
  }
})

test('退税试算界面：待确认不出数，模拟结果在复制文本和横幅里都有标识', () => {
  const code = 'export_rebate_cancel_impact'
  const spec = specs.find((s) => s.code === code)
  assert.ok(['exportDate', 'policySimulation'].every((k) => spec.fields.some((f) => f.key === k)), '出口日期和政策模拟要在主表单里')
  const defaults = buildInitialValues(spec)
  assert.equal(defaults.policySimulation, false)
  const show = (extra) => {
    const r = calc(code, { purchaseGrossCny: 113, exportFobCny: 135.6, ...extra })
    let copied = ''
    const view = mount('tab_calc', 'CalculatorTab', { 0: code, 8: r })({ t: {}, isZh: true, onCopyText: (_, text) => { copied = text } })
    flat(view).find((x) => x.type === 'button' && words(x) === '复制结果去对话').props.onClick()
    return { page: words(view), copied }
  }
  const pending = show({})
  assert.match(pending.page, /待确认：必要信息没填齐，没有计算/)
  assert.match(pending.copied, /因信息未填齐没有出数/)
  const simulated = show({ policySimulation: true, productCategory: 'battery_22' })
  assert.match(simulated.page, /政策模拟，非实际业务结果。不能用于报价定稿/)
  assert.match(simulated.copied, /【政策模拟，非实际业务结果】未填出口日期，假设 2027-01-01/)
  const actual = show({ exportDate: '2027-01-05', productCategory: 'battery_22' })
  assert.doesNotMatch(actual.page + actual.copied, /待确认：|非实际业务结果。/)
})
