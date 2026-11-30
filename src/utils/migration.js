export const LEGACY_STORAGE_KEY = 'backend-hub-progress'
export const LEGACY_LEVEL_TO_TRACK = 'backend'

function extractLegacyKeys(raw) {
  if (!raw) return []
  let parsed = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      return []
    }
  }

  // Zustand persist shape: { state: { completed: [...] }, version: 0 }
  const candidate = parsed?.state?.completed ?? parsed?.completed ?? parsed
  if (Array.isArray(candidate)) {
    return candidate.filter((k) => typeof k === 'string')
  }
  if (candidate && typeof candidate === 'object') {
    return Object.keys(candidate).filter((k) => Boolean(candidate[k]))
  }
  return []
}

/**
 * Convert legacy "1:sql" -> "backend:sql" (deduplicated).
 */
export function migrateLegacyProgress(raw) {
  const keys = extractLegacyKeys(raw)
  const out = new Set()
  for (const key of keys) {
    const idx = key.indexOf(':')
    if (idx === -1) continue
    const prefix = key.slice(0, idx).trim()
    const slug = key.slice(idx + 1).trim()
    if (!slug) continue
    if (/^\d+$/.test(prefix)) {
      out.add(`${LEGACY_LEVEL_TO_TRACK}:${slug}`)
    } else if (prefix) {
      out.add(`${prefix}:${slug}`)
    }
  }
  return Array.from(out)
}
