import Link from 'next/link'
import { redirect } from 'next/navigation'
import { verifySession } from '@/lib/auth'
import ReportsView from '@/app/client/[slug]/reports/ReportsView'
import NovemberReportBody from '@/app/client/[slug]/reports/november-2026/NovemberReportBody'
import StrategyPreview from './StrategyPreview'
import { novemberSnapshots, comparisonLabel, measurementNotes } from './snapshots'
import styles from '../october-2026-preview/preview.module.css'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'November report preview · Kanset', robots: { index: false, follow: false } }
const base = '/admin/portal/reports/november-2026-preview'

export default async function NovemberReportPreview({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const session = await verifySession()
  if (!session || session.role !== 'admin') redirect('/admin/login')
  const view = (await searchParams).view
  const detail = view === 'report'
  return <>
    <aside className={styles.notice} aria-label="Agency preview">
      <p><strong>November draft for Anastasia.</strong> Private agency preview. Not released to Maria. LinkedIn analytics are included. Review-history reconciliation and prior-test follow-through remain open.</p>
      <nav className={styles.nav} aria-label="Preview pages">
        <Link href={base} aria-current={!detail ? 'page' : undefined}>Reports page</Link>
        <Link href={`${base}?view=report`} aria-current={detail ? 'page' : undefined}>November report</Link>
        <Link href={`${base}?view=strategy`} aria-current={view === 'strategy' ? 'page' : undefined}>November Strategy</Link>
        <Link href="/admin/portal/reports">Agency reports</Link>
      </nav>
    </aside>
    {view === 'strategy' ? <StrategyPreview backHref={base} /> : detail ? <NovemberReportBody backHref={base} strategyHref={`${base}?view=strategy`} /> : <ReportsView slug="kanset" rows={novemberSnapshots}
      comparisonLabel={comparisonLabel} measurementNotes={measurementNotes}
      latestMetricLabels={{ youtube: { subscribers_gained: 'Net new subscribers', avg_view_duration_seconds: 'Watch time per view (seconds)' } }}
      backHref="/admin/portal/reports" featured={{month: 'November 2026', href: `${base}?view=report`, description: 'Social views fell. Full episodes and website visits grew. Private draft pending completion.'}} />}
  </>
}
