// Node.js statement entrypoint: re-exports browser-safe statement_core.js, attaches native node:zlib inflater,
// and provides local filesystem helpers (readTabularSheets, parsePlatformStatement).

import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync, statSync } from 'node:fs'
import { inflateRawSync } from 'node:zlib'
import { registerCryptoRuntime } from './crypto_pure.js'
import { setRawInflater } from './inflate_raw.js'
import {
  MAX_INPUT_BYTES,
  StatementInputError,
  createStatementBudget,
  parseDemoStatements,
  parseStatementBuffer,
  readTabularSheetsFromBuffer,
} from './statement_core.js'

registerCryptoRuntime({ randomBytes, randomUUID })
setRawInflater(inflateRawSync)

export * from './statement_core.js'

function readStatementFile(filePath, budget) {
  try {
    const st = statSync(filePath)
    if (!st.isFile()) throw new StatementInputError('STATEMENT_INVALID_FILE')
    if (st.size > MAX_INPUT_BYTES - budget.inputBytes) throw new StatementInputError('STATEMENT_LIMIT')
    return readFileSync(filePath)
  } catch (error) {
    if (error instanceof StatementInputError) throw error
    throw new StatementInputError('STATEMENT_INVALID_FILE')
  }
}

export function readTabularSheets(filePath) {
  const budget = createStatementBudget()
  return readTabularSheetsFromBuffer(readStatementFile(filePath, budget), filePath, budget)
}

/** Accept local statement paths or in-process synthetic demos. */
export function parsePlatformStatement(filePathOrPaths, platformHint = 'auto') {
  const list = Array.isArray(filePathOrPaths) ? filePathOrPaths : [filePathOrPaths]
  const cleanList = list.map((value) => String(value ?? '').trim()).filter(Boolean)
  if (!cleanList.length) throw new StatementInputError('STATEMENT_EMPTY')
  if (cleanList.length > 24) throw new StatementInputError('STATEMENT_LIMIT')
  const budget = createStatementBudget()
  const summaries = []
  for (const file of cleanList) {
    if (/^demo(?::|$)/i.test(file)) {
      summaries.push(...parseDemoStatements(file, platformHint, budget))
      continue
    }
    summaries.push(...parseStatementBuffer(readStatementFile(file, budget), file, platformHint, budget))
  }
  return summaries
}
