// Platform-agnostic LocalStoreError shared by Node local_store.js and Browser history_core.js.

export class LocalStoreError extends Error {
  constructor(code) {
    super({
      LOCAL_DATA_CORRUPT: '本地数据文件损坏，请先备份并修复原文件。',
      LOCAL_DATA_UNAVAILABLE: '本地数据读写失败，请检查目录权限及文件状态。',
      LOCAL_DATA_BUSY: '本地数据正在更新，请稍后重试。',
    }[code])
    this.code = code
  }
}
