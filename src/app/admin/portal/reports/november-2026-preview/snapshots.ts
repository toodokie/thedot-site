import type { ReportPlatform, ReportRow } from '@/lib/portal/reports'
// Native capture evidence: Kanset/content/receipts/2026-12/november-performance-review.
// Preview-only data, never persisted or notified from this route.
const v = (value: number | null, prev?: number) => ({ value, ...(prev === undefined ? {} : { prev }) })
const row = (platform: ReportPlatform, metrics: ReportRow['metrics'], summary: string): ReportRow => ({
 id: `preview-2026-11-${platform}`, platform, period: '2026-11', period_start: '2026-11-01', period_end: '2026-11-30', schema_version: 1,
 collected_at: '2026-12-02T12:00:00Z', created_at: '2026-12-02T12:00:00Z', updated_at: '2026-12-02T12:00:00Z', metrics, summary,
})
export const novemberSnapshots: ReportRow[] = [
 row('instagram', { followers:v(null), reach:v(null), viewers:v(907,1353), views:v(2840,4102), interactions:v(163,249), profile_visits:v(49,88), messaging_contacts:v(1,1), saves:v(null), comments:v(null), shares:v(null), views_reels:v(null), views_posts:v(null), views_stories:v(null) }, 'Views fell 31% and profile visits fell 44%. Each Meta platform had 16 feed posts compared with 22 in October. Fewer posts and a narrower mix coincided with lower viewing; their causal contribution is not isolated.'),
 row('facebook', { followers:v(null), reach:v(null), viewers:v(1162,2809), views:v(2665,5203), interactions:v(77,139), messaging_contacts:v(1,1), saves:v(null), comments:v(null), shares:v(null) }, 'Views fell 49% and viewers fell 59%. Facebook supplied 22 website referrals. Contacts remained at one; these are not verified consultations.'),
 row('youtube', { followers:v(null), reach:v(347,1433), views:v(1366,4466), watch_time_hours:v(11.2413,18.278), net_subscribers:v(2,4), comments:v(7,5), shares:v(4,16), interactions:v(43,79), views_shorts:v(997,4239), views_videos:v(369,221), avg_view_duration_seconds:v(11.2413*3600/1366,18.278*3600/4466) }, 'Total views fell 69%, while full-video views rose 67%. October graphics supplied 25% of channel views and two personal Shorts supplied 44%. Those two personal clips had only 14 views combined in November; their earlier spikes did not repeat.'),
 row('linkedin', { followers:v(null), impressions:v(368,686), clicks:v(28,136), page_views:v(35,88), reach:v(16,21), custom_button_clicks:v(0,0), interactions:v(7,6), net_followers:v(2,0), views:v(null), comments:v(2,3), shares:v(0,0) }, 'Impressions fell from 686 to 368 and content clicks from 136 to 28. The Page had 35 views from 16 unique visitors. Five reactions and two comments made seven public interactions, with no reposts. Net follower growth was two; the custom button received no clicks. Content clicks are not website visits or inquiries.'),
 row('website', { followers:v(null), interactions:v(null), comments:v(null), shares:v(null), sessions:v(596,472), reach:v(577,430), views:v(848,816), social_referral_visits:v(29,19), contact_page_views:v(85,97), news_article_views:v(19), form_submissions:v(9,10), button_clicks:v(27,16) }, 'Visits grew 26%. November 1–7 accounted for 242 visits, mostly Direct. Interest around the early-November Express Entry changes is a hypothesis pending daily landing-page checks. Social referrals rose from 19 to 29, the highest total in the June–November record; 18 occurred November 22–28.'),
]
export const comparisonLabel = 'October 1–31 → November 1–30, 2026. Previous values refer to October; November has one fewer day.'
export const measurementNotes = [
 'Exact month-end followers remain unverified. Current December totals are not substituted. Missing Meta comments, shares, saves and format detail remain blank.',
 'Meta Viewers retains its native label. Post exports report lifetime values and do not fill missing account-month fields.',
 'YouTube watch time per view divides watch hours by all views; this differs from Studio’s native average view duration. October Shorts/video rows leave a six-view gap against the total.',
 'LinkedIn figures cover November 1–30 and were collected from the authorized Safari admin session. Interactions are reactions plus comments plus reposts; clicks are separate. A comparable all-content views total and exact month-end follower count were not available. Website forms and buttons are site-wide actions, not verified social-attributed consultations.',
 'The November 3 Express Entry connection is a hypothesis about the early website spike. Direct traffic does not establish topic or visitor intent.',
]
