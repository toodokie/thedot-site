import { redirect } from 'next/navigation'
import { getClientSession } from '@/lib/portal/auth'
import { getReports } from '@/lib/portal/reports'
import ReportsView from './ReportsView'
import { novemberComparisonLabel, novemberMeasurementNotes, novemberMetricLabels, novemberOverviewDescription } from './november-2026/metadata'
import { octoberComparisonLabel, octoberMeasurementNotes, octoberMetricLabels, octoberOverviewDescription } from './october-2026/metadata'

export default async function Reports({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await getClientSession(slug)
  if (!session) redirect('/client/login')
  const rows = await getReports(session.clientId)
  const november = slug === 'kanset' && rows.some(row => row.period_start === '2026-11-01' && row.period_end === '2026-11-30' && row.schema_version >= 1)
  const october = slug === 'kanset' && rows.some(row => row.period_start === '2026-10-01' && row.period_end === '2026-10-31' && row.schema_version >= 1)
  return <ReportsView slug={slug} rows={rows}
    {...(november ? {
      featured: { month: 'November 2026', href: `/client/${encodeURIComponent(slug)}/reports/november-2026`, description: novemberOverviewDescription },
      comparisonLabel: novemberComparisonLabel, measurementNotes: novemberMeasurementNotes, latestMetricLabels: novemberMetricLabels,
    } : october ? {
      featured: { month: 'October 2026', href: `/client/${encodeURIComponent(slug)}/reports/october-2026`, description: octoberOverviewDescription },
      comparisonLabel: octoberComparisonLabel,
      measurementNotes: octoberMeasurementNotes,
      latestMetricLabels: octoberMetricLabels,
    } : {})} />
}
