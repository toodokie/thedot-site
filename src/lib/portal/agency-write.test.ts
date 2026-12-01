import { describe, expect, it } from 'vitest'
import { assertClientSafeAgencyText, assertReportMetrics, assertReviewedHttpsUrl, assertProviderEvidenceUrl } from './agency-write'

describe('agency write validation', () => {
  it('rejects raw email/PII before network access', () => {
    expect(() => assertClientSafeAgencyText({ title: 'Subject: case', summary: 'From: maria@example.com' })).toThrow()
  })
  it('accepts versioned numeric report metrics', () => {
    expect(assertReportMetrics({ reach: 12, saves: { value: 4, prev: 2 }, ctr: null })).toBeTruthy()
    expect(() => assertReportMetrics({ top_posts: [{ title: 'x' }] })).toThrow()
  })
  it('accepts TikTok evidence only for its actual purpose without widening general links', () => {
    const live = 'https://www.tiktok.com/@kanset/video/7714324333912522753'
    const studio = 'https://www.tiktok.com/tiktokstudio/content'
    expect(assertProviderEvidenceUrl(live, 'tiktok', 'live')).toBe(live)
    expect(assertProviderEvidenceUrl(studio, 'tiktok', 'schedule')).toBe(studio)
    expect(assertProviderEvidenceUrl('https://business.tiktok.com/manage', 'tiktok', 'schedule')).toContain('business.tiktok.com')
    expect(() => assertProviderEvidenceUrl(studio, 'tiktok', 'live')).toThrow()
    expect(() => assertProviderEvidenceUrl(live, 'tiktok', 'schedule')).toThrow()
    for (const bad of ['http://www.tiktok.com/tiktokstudio/content',
      'https://www.tiktok.com.evil.test/tiktokstudio/content',
      'https://business.tiktok.com@evil.test/manage',
      'https://business.tiktok.com/manage?x=bad\nvalue']) {
      expect(() => assertProviderEvidenceUrl(bad, 'tiktok', 'schedule')).toThrow()
    }
    expect(() => assertReviewedHttpsUrl(live)).toThrow()
    expect(() => assertProviderEvidenceUrl(live, 'instagram', 'live')).toThrow()
    for (const bad of ['https://vm.tiktok.com/short/', 'https://www.tiktok.com/@kanset',
      'https://www.tiktok.com.evil.test/@kanset/video/7714324333912522753',
      'https://www.tiktok.com@evil.test/@kanset/video/7714324333912522753',
      'https://www.tiktok.com/@kanset/video/7714324333912522753\nextra']) {
      expect(() => assertProviderEvidenceUrl(bad, 'tiktok', 'live')).toThrow()
    }
  })
  it('uses the reviewed client-link host boundary', () => {
    expect(assertReviewedHttpsUrl('https://drive.google.com/open?id=x')).toContain('drive.google.com')
    expect(() => assertReviewedHttpsUrl('https://evil.example/file')).toThrow()
  })
})
