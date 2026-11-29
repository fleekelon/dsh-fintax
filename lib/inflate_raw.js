// Zero-dependency RFC 1951 Deflate-Raw synchronous decompressor with strict maxOutputLength guard.
// Used for browser-side .xlsx and .zip decompression without node:zlib.

const LEN_BASE = new Uint16Array([
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
])
const LEN_EXTRA = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
  3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
])
const DIST_BASE = new Uint16Array([
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
  257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
])
const DIST_EXTRA = new Uint8Array([
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
  7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
])
const CL_ORDER = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15])

function reverseBits(code, len) {
  let r = 0
  for (let i = 0; i < len; i++) {
    r = (r << 1) | (code & 1)
    code >>>= 1
  }
  return r
}

function buildHuffmanTable(lengths, count, kind = 'lit') {
  const blCount = new Int32Array(16)
  let maxBits = 0
  for (let i = 0; i < count; i++) {
    const l = lengths[i]
    if (l > 15) throw new Error('INFLATE_INVALID_CODE_LEN')
    if (l > 0) {
      blCount[l]++
      if (l > maxBits) maxBits = l
    }
  }
  if (maxBits === 0) {
    if (kind === 'cl') throw new Error('INFLATE_EMPTY_CL_TREE')
    return { table: null, maxBits: 0, mask: 0 }
  }

  let left = 1
  for (let bits = 1; bits <= maxBits; bits++) {
    left <<= 1
    left -= blCount[bits]
    if (left < 0) throw new Error('INFLATE_OVERSUBSCRIBED')
  }
  // Per RFC 1951 / zlib inftrees.c: code-length tree must be complete; lit/dist trees may only be
  // incomplete for the degenerate single-code (maxBits === 1, count === 1) case.
  if (left > 0) {
    if (kind === 'cl' || !(maxBits === 1 && blCount[1] === 1)) {
      throw new Error('INFLATE_INCOMPLETE_TREE')
    }
  }

  const nextCode = new Int32Array(16)
  let code = 0
  for (let bits = 1; bits <= maxBits; bits++) {
    code = (code + blCount[bits - 1]) << 1
    nextCode[bits] = code
  }

  const size = 1 << maxBits
  const table = new Int32Array(size)
  for (let sym = 0; sym < count; sym++) {
    const len = lengths[sym]
    if (!len) continue
    const rev = reverseBits(nextCode[len]++, len)
    const entry = (len << 16) | sym
    const step = 1 << len
    for (let idx = rev; idx < size; idx += step) {
      table[idx] = entry
    }
  }
  return { table, maxBits, mask: size - 1 }
}

const FIXED_LIT_TREE = (() => {
  const lens = new Uint8Array(288)
  lens.fill(8, 0, 144)
  lens.fill(9, 144, 256)
  lens.fill(7, 256, 280)
  lens.fill(8, 280, 288)
  return buildHuffmanTable(lens, 288)
})()

const FIXED_DIST_TREE = (() => {
  const lens = new Uint8Array(32)
  lens.fill(5)
  return buildHuffmanTable(lens, 32)
})()

export function inflateRawPure(src, options = {}) {
  if (!(src instanceof Uint8Array)) throw new Error('INFLATE_INVALID_INPUT')
  let maxOutputLength = 64 * 1024 * 1024
  if (options && options.maxOutputLength !== undefined) {
    if (!Number.isInteger(options.maxOutputLength) || options.maxOutputLength <= 0) {
      throw new RangeError('INFLATE_INVALID_MAX_OUTPUT')
    }
    maxOutputLength = options.maxOutputLength
  }

  let pos = 0
  let bitBuf = 0
  let bitCnt = 0

  const needBits = (n) => {
    while (bitCnt < n) {
      if (pos >= src.length) throw new Error('INFLATE_UNEXPECTED_EOF')
      bitBuf |= src[pos++] << bitCnt
      bitCnt += 8
    }
  }

  const readBits = (n) => {
    if (n === 0) return 0
    needBits(n)
    const val = bitBuf & ((1 << n) - 1)
    bitBuf >>>= n
    bitCnt -= n
    return val
  }

  const decodeSym = (tree) => {
    if (!tree.table) throw new Error('INFLATE_EMPTY_TREE')
    while (bitCnt < tree.maxBits && pos < src.length) {
      bitBuf |= src[pos++] << bitCnt
      bitCnt += 8
    }
    const entry = tree.table[bitBuf & tree.mask]
    const len = entry >>> 16
    if (!len || len > bitCnt) throw new Error('INFLATE_BAD_SYMBOL')
    bitBuf >>>= len
    bitCnt -= len
    return entry & 0xffff
  }

  let out = new Uint8Array(Math.min(maxOutputLength, Math.max(4096, src.length * 4)))
  let outLen = 0

  const ensureCap = (extra) => {
    const needed = outLen + extra
    if (needed > maxOutputLength) throw new Error('INFLATE_MAX_OUTPUT_EXCEEDED')
    if (needed <= out.length) return
    let nextCap = out.length
    while (nextCap < needed) nextCap = Math.min(maxOutputLength, nextCap * 2)
    const grown = new Uint8Array(nextCap)
    grown.set(out.subarray(0, outLen))
    out = grown
  }

  let bfinal = 0
  while (!bfinal) {
    bfinal = readBits(1)
    const btype = readBits(2)
    if (btype === 0) {
      // Rewind any full unread bytes already pulled into bitBuf by a prior Huffman block before byte-aligning.
      while (bitCnt >= 8) {
        pos--
        bitCnt -= 8
      }
      bitBuf = 0
      bitCnt = 0
      if (pos + 4 > src.length) throw new Error('INFLATE_BAD_STORED')
      const len = src[pos] | (src[pos + 1] << 8)
      const nlen = src[pos + 2] | (src[pos + 3] << 8)
      pos += 4
      if ((len ^ 0xffff) !== nlen || pos + len > src.length) throw new Error('INFLATE_BAD_STORED_LEN')
      ensureCap(len)
      out.set(src.subarray(pos, pos + len), outLen)
      pos += len
      outLen += len
      continue
    }

    let litTree
    let distTree
    if (btype === 1) {
      litTree = FIXED_LIT_TREE
      distTree = FIXED_DIST_TREE
    } else if (btype === 2) {
      const hlit = readBits(5) + 257
      const hdist = readBits(5) + 1
      const hclen = readBits(4) + 4
      if (hlit > 286 || hdist > 30) throw new Error('INFLATE_BAD_HEADER')

      const clLens = new Uint8Array(19)
      for (let i = 0; i < hclen; i++) clLens[CL_ORDER[i]] = readBits(3)
      const clTree = buildHuffmanTable(clLens, 19, 'cl')

      const total = hlit + hdist
      const lens = new Uint8Array(total)
      let i = 0
      while (i < total) {
        const sym = decodeSym(clTree)
        if (sym < 16) {
          lens[i++] = sym
        } else if (sym === 16) {
          if (i === 0) throw new Error('INFLATE_BAD_REPEAT')
          const rep = readBits(2) + 3
          if (i + rep > total) throw new Error('INFLATE_REPEAT_OVERFLOW')
          const prev = lens[i - 1]
          for (let r = 0; r < rep; r++) lens[i++] = prev
        } else if (sym === 17) {
          const rep = readBits(3) + 3
          if (i + rep > total) throw new Error('INFLATE_REPEAT_OVERFLOW')
          i += rep
        } else if (sym === 18) {
          const rep = readBits(7) + 11
          if (i + rep > total) throw new Error('INFLATE_REPEAT_OVERFLOW')
          i += rep
        } else {
          throw new Error('INFLATE_BAD_CL_SYM')
        }
      }
      if (lens[256] === 0) throw new Error('INFLATE_MISSING_EOB')
      litTree = buildHuffmanTable(lens.subarray(0, hlit), hlit, 'lit')
      distTree = buildHuffmanTable(lens.subarray(hlit, total), hdist, 'dist')
    } else {
      throw new Error('INFLATE_BAD_BTYPE')
    }

    for (;;) {
      const sym = decodeSym(litTree)
      if (sym < 256) {
        ensureCap(1)
        out[outLen++] = sym
      } else if (sym === 256) {
        break
      } else {
        const lenIdx = sym - 257
        if (lenIdx >= 29) throw new Error('INFLATE_BAD_LENGTH_SYM')
        const length = LEN_BASE[lenIdx] + readBits(LEN_EXTRA[lenIdx])
        const distSym = decodeSym(distTree)
        if (distSym >= 30) throw new Error('INFLATE_BAD_DIST_SYM')
        const dist = DIST_BASE[distSym] + readBits(DIST_EXTRA[distSym])
        if (dist > outLen) throw new Error('INFLATE_BAD_DISTANCE')
        ensureCap(length)
        for (let k = 0; k < length; k++) {
          out[outLen] = out[outLen - dist]
          outLen++
        }
      }
    }
  }

  return out.subarray(0, outLen)
}

let activeRawInflater = inflateRawPure

export function setRawInflater(fn) {
  activeRawInflater = typeof fn === 'function' ? fn : inflateRawPure
}

export function inflateRaw(src, options = {}) {
  return activeRawInflater(src, options)
}
