// Platform-agnostic byte, text codec, and path helpers (zero Node.js dependencies).
// Works identically on Uint8Array and ArrayBuffer across Node.js and modern browsers.

const UTF8_ENCODER = new TextEncoder()
const UTF8_DECODER = new TextDecoder('utf-8')
const LATIN1_DECODER = new TextDecoder('iso-8859-1')

export function isByteBuffer(value) {
  return value instanceof Uint8Array
}

export function toUint8Array(value) {
  if (value instanceof Uint8Array) return value
  if (value instanceof ArrayBuffer) return new Uint8Array(value)
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
  throw new TypeError('Expected Uint8Array or ArrayBuffer')
}

export function utf8Encode(text) {
  return UTF8_ENCODER.encode(String(text ?? ''))
}

export function utf8Decode(bytes) {
  return UTF8_DECODER.decode(toUint8Array(bytes))
}

export function latin1Decode(bytes) {
  return LATIN1_DECODER.decode(toUint8Array(bytes))
}

export function readUInt16LE(bytes, offset) {
  return (bytes[offset] | (bytes[offset + 1] << 8)) >>> 0
}

export function readUInt32LE(bytes, offset) {
  return (
    bytes[offset] |
    (bytes[offset + 1] << 8) |
    (bytes[offset + 2] << 16) |
    (bytes[offset + 3] << 24)
  ) >>> 0
}

export function bytesEqual(a, b) {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false
  }
  return true
}

const B64_LUT = (() => {
  const lut = new Int16Array(128).fill(-1)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
  for (let i = 0; i < chars.length; i++) lut[chars.charCodeAt(i)] = i
  return lut
})()

export function base64ToUint8Array(base64) {
  const clean = String(base64 ?? '').replace(/\s+/g, '')
  if (!clean.length) return new Uint8Array(0)
  if (clean.length % 4 !== 0) throw new TypeError('Invalid base64 length')
  const pad = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0
  const outLen = (clean.length >>> 2) * 3 - pad
  const out = new Uint8Array(outLen)
  let o = 0
  for (let i = 0; i < clean.length; i += 4) {
    const c0 = clean.charCodeAt(i)
    const c1 = clean.charCodeAt(i + 1)
    const c2 = clean.charCodeAt(i + 2)
    const c3 = clean.charCodeAt(i + 3)
    const v0 = c0 < 128 ? B64_LUT[c0] : -1
    const v1 = c1 < 128 ? B64_LUT[c1] : -1
    const v2 = c2 === 61 ? 0 : (c2 < 128 ? B64_LUT[c2] : -1)
    const v3 = c3 === 61 ? 0 : (c3 < 128 ? B64_LUT[c3] : -1)
    if (v0 < 0 || v1 < 0 || v2 < 0 || v3 < 0) throw new TypeError('Invalid base64 character')
    const triple = (v0 << 18) | (v1 << 12) | (v2 << 6) | v3
    if (o < outLen) out[o++] = (triple >>> 16) & 0xff
    if (o < outLen) out[o++] = (triple >>> 8) & 0xff
    if (o < outLen) out[o++] = triple & 0xff
  }
  return out
}

export function pathBasename(filePath, suffix = '') {
  const normalized = String(filePath ?? '').replace(/[\\/]+$/g, '')
  const idx = Math.max(normalized.lastIndexOf('/'), normalized.lastIndexOf('\\'))
  const base = idx >= 0 ? normalized.slice(idx + 1) : normalized
  if (suffix && base.endsWith(suffix)) return base.slice(0, base.length - suffix.length)
  return base
}

export function pathExtname(filePath) {
  const base = pathBasename(filePath)
  const dot = base.lastIndexOf('.')
  if (dot <= 0) return ''
  return base.slice(dot)
}
