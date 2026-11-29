// Node.js history entrypoint: re-exports browser-safe history_core.js and registers local filesystem store.

import { randomBytes, randomUUID } from 'node:crypto'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { registerCryptoRuntime } from './crypto_pure.js'
import { getImaConfigDir } from './ima.js'
import { readLocalJson, withLocalWriteLock, writeLocalJson } from './local_store.js'
import {
  HISTORY_FILE,
  HISTORY_SCHEMA,
  hydrateListStrict,
  registerHistoryPlatformAdapters,
  sortHistory,
} from './history_core.js'

registerCryptoRuntime({ randomBytes, randomUUID })

export * from './history_core.js'

export function getHistoryFilePath() {
  return join(getImaConfigDir(), HISTORY_FILE)
}

function loadHistoryFromPath(filePath) {
  const raw = readLocalJson(filePath)
  if (raw === undefined) return []
  const entries = Array.isArray(raw) ? raw : raw?.entries
  return hydrateListStrict(entries)
}

function persistHistoryToPath(filePath, list) {
  const history = sortHistory(list)
  writeLocalJson(filePath, { schema: HISTORY_SCHEMA, entries: history })
  return history
}

function buildFileStore(filePath) {
  return {
    kind: 'file',
    filePath,
    load: () => loadHistoryFromPath(filePath),
    withLock: (fn) => withLocalWriteLock(filePath, () => fn(() => loadHistoryFromPath(filePath), (list) => persistHistoryToPath(filePath, list))),
    clear: () => withLocalWriteLock(filePath, () => {
      loadHistoryFromPath(filePath)
      rmSync(filePath, { force: true })
    }),
  }
}

registerHistoryPlatformAdapters({
  defaultStore: () => buildFileStore(getHistoryFilePath()),
  resolveFileStore: (filePath) => buildFileStore(filePath),
})

export function createHistoryStore({ filePath, dir } = {}) {
  const resolvePath = () => filePath || (dir ? join(dir, HISTORY_FILE) : getHistoryFilePath())
  return {
    get filePath() { return resolvePath() },
    load: () => loadHistoryFromPath(resolvePath()),
    save: (entries) => withLocalWriteLock(resolvePath(), () => persistHistoryToPath(resolvePath(), entries)),
  }
}
