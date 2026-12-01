import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ReportsView from './ReportsView'
import type { ReportRow } from '@/lib/portal/reports'
vi.mock('@/lib/supabase/server', () => ({ createSupabaseServer: vi.fn() }))

describe('TikTok monthly report', () => {
  it('shows TikTok and real zero counts, without turning an unavailable reach figure into zero', () => {
    const row: ReportRow = { id: 'tiktok-report', period: '2026-12', period_start: '2026-12-01',
      period_end: '2026-12-31', platform: 'tiktok', schema_version: 1,
      metrics: { followers: { value: null }, reach: { value: null }, views: { value: 12 },
        interactions: { value: null }, comments: { value: 0 }, shares: { value: 0 } },
      summary: 'Reach is not available.', collected_at: '2027-01-01T12:00:00Z',
      created_at: '2027-01-01T12:00:00Z', updated_at: '2027-01-01T12:00:00Z' }
    render(<ReportsView slug="test-client" rows={[row]} />)
    expect(screen.getAllByText('TikTok').length).toBeGreaterThan(0)
    expect(screen.getAllByText('12').length).toBeGreaterThan(0)
    expect(screen.getAllByText('0').length).toBeGreaterThan(0)
    expect(screen.queryByText('Reach', { exact: true })).toBeNull()
  })
})
