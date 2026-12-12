// 算税引擎公共参数校验与舍入内核（供 lib/calc.js、lib/calc_extra.js、lib/calc_crossborder.js 共享）。

export const MAX_MONETARY = 1e11 // 单项金额统一上限 1,000 亿，防止 IEEE-754 超安全整数精度失真

export class CalcInputError extends Error {
  constructor(message) {
    super(message)
    this.name = 'CalcInputError'
    this.code = 'INVALID_CALC_INPUT'
  }
}

function decimal(value, max = Number.MAX_SAFE_INTEGER / 100) {
  // 只允许十进制数，先限幅再做 BigInt 幂运算，避免超长指数及非零数下溢。
  if (typeof value === 'string') {
    const text = value.trim()
    if (text.length > 64 || !/^\+?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(text) ||
        (Number(text) === 0 && /[1-9]/.test(text.split(/[eE]/)[0]))) {
      throw new CalcInputError('须为有效的非负十进制数')
    }
    value = Number(text)
  }
  if (!Number.isFinite(value) || value < 0 || value > max) throw new CalcInputError('数值非有限、为负或超出范围')
  return value
}

// 用已经校验的数值的十进制表示构造精确分数。
function ratio(value) {
  const [mantissa, exp = '0'] = String(value).split(/[eE]/)
  const places = (mantissa.split('.')[1]?.length || 0) - Number(exp)
  return [BigInt(mantissa.replace('.', '')) * 10n ** BigInt(Math.max(0, -places)),
    10n ** BigInt(Math.max(0, places))]
}

function moneyFromCents(cents) {
  if (cents < 0n || cents > BigInt(Number.MAX_SAFE_INTEGER)) throw new CalcInputError('反推金额超出安全分位范围')
  return Number(cents) / 100
}

// Nonnegative tax bases. Round half a cent up once.
export function taxProduct(base, rate, inclusive = false, deductRate = 0) {
  const [a, b] = ratio(decimal(base))
  const [c, d] = ratio(decimal(rate, 1))
  const [offset, scale] = ratio(decimal(deductRate, 1))
  if (offset * d > c * scale || typeof inclusive !== 'boolean') throw new CalcInputError('扣减税率或含税标志无效')
  const denominator = b * (inclusive ? c + d : d) * scale
  return moneyFromCents((200n * a * (c * scale - offset * d) + denominator) / (2n * denominator))
}

export function checkedRoom(limit, base, rate, marginal, nearest = false) {
  return revenueRoom(limit, base, rate, marginal, nearest, false)
}

// 年度亏损增加剩余空间，调用方只传亏损的绝对值，普通计税基数仍禁止负数。
export function checkedLossRoom(limit, loss, marginal) {
  return revenueRoom(limit, loss, 1, marginal, false, true)
}

function revenueRoom(limit, base, rate, marginal, nearest, isLoss) {
  const [a, b] = ratio(decimal(base))
  const [c, d] = ratio(decimal(rate, 1))
  const [m, n] = ratio(decimal(marginal, 1))
  limit = decimal(limit)
  if (!Number.isSafeInteger(limit) || m === 0n || typeof nearest !== 'boolean') {
    throw new CalcInputError('限额须为非负整数，边际率须大于零，舍入标志须为布尔值')
  }
  const room = BigInt(limit) * b * d + (isLoss ? a : -a) * c
  if (room <= 0n) return 0
  const denominator = b * d * m
  return moneyFromCents((room * n * 100n + (nearest ? denominator / 2n : 0n)) / denominator)
}

export const round2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100

/** 解析必填数字参数：拒绝 null / undefined / 空字符串 / 布尔值 / 对象 / NaN / 超上限。 */
export function reqNum(raw, errMsg, { allowZero = true, max = MAX_MONETARY } = {}) {
  if (
    raw === undefined ||
    raw === null ||
    typeof raw === 'boolean' ||
    typeof raw === 'object' ||
    (typeof raw === 'string' && raw.trim() === '')
  ) {
    throw new CalcInputError(errMsg)
  }
  const n = Number(raw)
  if (!Number.isFinite(n) || (allowZero ? n < 0 : n <= 0)) {
    throw new CalcInputError(errMsg)
  }
  if (n > max) {
    throw new CalcInputError(`${errMsg}（不得超过 ${max}）`)
  }
  return n
}

/** 解析可选非负数字参数：undefined / null / 空字符串时回退到 fallback；其余非法值或超上限抛错。 */
export function optNum(raw, fallback, name, { max = MAX_MONETARY } = {}) {
  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    return fallback
  }
  if (typeof raw === 'boolean' || typeof raw === 'object') {
    throw new CalcInputError(`${name} 必须是非负数字`)
  }
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) {
    throw new CalcInputError(`${name} 必须是非负数字`)
  }
  if (n > max) {
    throw new CalcInputError(`${name} 超出合理数值上限（不得超过 ${max}）`)
  }
  return n
}

/** 解析可选带符号数字参数（允许正负调节项，如跨期调增/调减、准备金释放、负应纳税所得额）。 */
export function optSignedNum(raw, fallback, name, { max = MAX_MONETARY } = {}) {
  if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
    return fallback
  }
  if (typeof raw === 'boolean' || typeof raw === 'object') {
    throw new CalcInputError(`${name} 必须是有效数字`)
  }
  const n = Number(raw)
  if (!Number.isFinite(n)) {
    throw new CalcInputError(`${name} 必须是有效数字`)
  }
  if (Math.abs(n) > max) {
    throw new CalcInputError(`${name} 超出合理数值上限（绝对值不得超过 ${max}）`)
  }
  return n
}

export function optIsoDate(raw, name) {
  if (raw === undefined || raw === null) return null
  if (typeof raw === 'boolean' || typeof raw === 'object') {
    throw new CalcInputError(`${name} 必须是有效日期（YYYY-MM-DD）`)
  }
  const date = String(raw).trim()
  if (date === '') return null
  const parsed = new Date(`${date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new CalcInputError(`${name} 必须是有效日期（YYYY-MM-DD）`)
  }
  return parsed
}

export function optBoolean(value, name) {
  if (value === undefined || value === null || value === '') return null
  if (typeof value === 'object') throw new CalcInputError(`${name} 必须为 true 或 false`)
  if (value === true || value === 1) return true
  if (value === false || value === 0) return false
  if (typeof value === 'string') {
    const norm = value.trim().toLowerCase()
    if (norm === '') return null
    if (norm === 'true' || norm === '1' || norm === 'yes') return true
    if (norm === 'false' || norm === '0' || norm === 'no') return false
  }
  throw new CalcInputError(`${name} 必须为 true 或 false`)
}

export function boolOrDefault(value, fallback, name) {
  const parsed = optBoolean(value, name)
  return parsed === null ? fallback : parsed
}
