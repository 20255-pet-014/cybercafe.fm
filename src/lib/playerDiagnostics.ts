export type PlayerDiagnostic = {
  at: string
  provider: 'system' | 'youtube'
  event: string
  detail?: string
}

const entries: PlayerDiagnostic[] = []
const listeners = new Set<(items: PlayerDiagnostic[]) => void>()

export function logPlayerDiagnostic(provider: PlayerDiagnostic['provider'], event: string, detail?: unknown) {
  const entry: PlayerDiagnostic = {
    at: new Date().toISOString(),
    provider,
    event,
    detail: detail == null ? undefined : typeof detail === 'string' ? detail : JSON.stringify(detail),
  }
  entries.push(entry)
  if (entries.length > 80) entries.shift()
  listeners.forEach(listener => listener([...entries]))
  if (import.meta.env.DEV) console.info(`[Cybercafe.fm/${provider}] ${event}`, detail ?? '')
}

export function getPlayerDiagnostics() { return [...entries] }

export function subscribePlayerDiagnostics(listener: (items: PlayerDiagnostic[]) => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
