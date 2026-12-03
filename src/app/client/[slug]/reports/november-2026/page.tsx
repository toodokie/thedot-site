import { notFound, redirect } from 'next/navigation'
import { getClientSession } from '@/lib/portal/auth'
import MarkReportViewed from '../MarkReportViewed'
import NovemberReportBody from './NovemberReportBody'
import PageFeedback from '../../PageFeedback'

export const metadata = { title: 'Kanset November 2026 Performance Report | The Dot Creative', description: 'Kanset social media and website performance for November 2026.' }

export default async function NovemberReport({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await getClientSession(slug)
  if (!session) redirect('/client/login')
  if (slug !== 'kanset') notFound()
  return <>
    <MarkReportViewed slug={slug} reportKey="2026-11" />
    <NovemberReportBody backHref={`/client/${encodeURIComponent(slug)}/reports`} strategyHref={`/client/${encodeURIComponent(slug)}/strategy`} />
    <PageFeedback slug={slug} topic="Feedback on the November 2026 report" />
  </>
}
