import { createHash } from 'node:crypto'
import { assertClientSafeContent } from './content-safety'
import { isAllowedClientVisibleHostname } from './public-contact-policy'

export function requiredText(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new Error(`${field} must be a non-empty string of at most ${max} characters`)
  }
  return value.trim()
}

export function optionalText(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null
  return requiredText(value, field, max)
}

export function assertClientSafeAgencyText(fields: Record<string, string | null>): void {
  const body = Object.entries(fields).filter(([, value]) => value).map(([key, value]) =>
    `## ${key}\n${value}`).join('\n\n')
  assertClientSafeContent({
    portal_kind: 'content', content_id: 'agency-write-preview', client: 'kanset',
    title: fields.title ?? 'Agency portal update', producer: null, calendar_note: null,
    format: null, pillar: null, platforms: [],
    scheduled_date: null, status: 'draft', canva_url: null, drive_url: null, version: 1,
    fact_check: 'confirmed', fact_check_scope: 'not_applicable',
    fact_check_exemption: 'Agency-owned client-safe surface update.', fact_check_ledger: [],
    client_body: body, copy_blocks: [], internal_notes: null, source_path: 'portal-write',
  }, 'portal-write')
}

export function assertReviewedHttpsUrl(value: unknown): string {
  const text = requiredText(value, 'url', 2048)
  const url = new URL(text)
  if (url.protocol !== 'https:' || url.username || url.password
      || !isAllowedClientVisibleHostname(url.hostname)) {
    throw new Error('url must use HTTPS on a reviewed client-visible host')
  }
  return text
}

// Provider evidence is narrower than general client-visible links. Keep TikTok's purpose
// boundary aligned with migration0107 without widening the content/citation host policy.
export function assertProviderEvidenceUrl(value: unknown, destination: unknown, purpose: 'live' | 'schedule'): string {
  if (destination !== 'tiktok') return assertReviewedHttpsUrl(value)
  const text = requiredText(value, 'url', 2048)
  const valid = purpose === 'live'
    ? /^https:\/\/(www\.)?tiktok\.com\/@[A-Za-z0-9._]+\/video\/[0-9]{10,25}([?#][^\s\x00-\x1f\x7f]*)?$/.test(text)
    : /^https:\/\/(www\.)?tiktok\.com\/(tiktokstudio|creator-center)(\/[^\s\x00-\x1f\x7f]*)?(\?[^\s\x00-\x1f\x7f]*)?$/.test(text)
      || /^https:\/\/business\.tiktok\.com\/[^\s\x00-\x1f\x7f]*$/.test(text)
  if (!valid || /[\s\x00-\x1f\x7f]/.test(text)) throw new Error('url must be a canonical TikTok video or the correct scheduling page')
  return text
}

export function assertReportMetrics(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('metrics must be an object')
  }
  for (const metric of Object.values(value)) {
    if (metric === null || typeof metric === 'number') continue
    if (!metric || typeof metric !== 'object' || Array.isArray(metric)) throw new Error('invalid metric value')
    const row = metric as Record<string, unknown>
    const keys = Object.keys(row).sort().join(',')
    if (!['value', 'prev,value'].includes(keys) || !['number', 'object'].includes(typeof row.value)
        || (row.value !== null && typeof row.value !== 'number')
        || (row.prev !== undefined && row.prev !== null && typeof row.prev !== 'number')) {
      throw new Error('schema v1 metrics must be numeric/null or { value, prev? }')
    }
  }
  return value as Record<string, unknown>
}

export function sha256(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}
