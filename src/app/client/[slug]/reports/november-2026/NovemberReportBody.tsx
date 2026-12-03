import styles from '@/app/client/[slug]/reports/july-2026/report.module.css'
import oct from '@/app/client/[slug]/reports/october-2026/october.module.css'
import nov from './november.module.css'
import sept from '@/app/client/[slug]/reports/september-2026/september.module.css'

// Shared report body used by the client route and private agency preview.
const headlineMetrics = [
  ['Instagram views', '4,102', '2,840', '-31%'],
  ['Facebook views', '5,203', '2,665', '-49%'],
  ['YouTube views', '4,466', '1,366', '-69%'],
  ['LinkedIn impressions', '686', '368', '-46%'],
]
const channels = [
  { name: 'Instagram', rows: [['Viewers', '1,353', '907'], ['Interactions', '249', '163'], ['Profile visits', '88', '49']], note: 'November: 8 follows and 4 unfollows, a net gain of 4.' },
  { name: 'Facebook', rows: [['Viewers', '2,809', '1,162'], ['Interactions', '139', '77'], ['Messaging contacts', '1', '1']], note: 'November: 5 follows and 2 unfollows, a net gain of 3.' },
  { name: 'YouTube', rows: [['Full-video views', '221', '369'], ['Hours watched', '18.3', '11.2'], ['Net new subscribers', '4', '2']], note: 'Full-video views rose 67% and supplied 72% of November watch time.' },
  { name: 'LinkedIn', rows: [['Content clicks', '136', '28'], ['Page views', '88', '35'], ['Unique visitors', '21', '16']], note: '7 public interactions and 2 net new followers. The custom button received no clicks.' },
  { name: 'Website', rows: [['Visits', '472', '596'], ['Form submissions', '10', '9'], ['Site button clicks', '16', '27']], note: 'Forms are site-wide submissions, not verified consultations or social-attributed leads.' },
]
const septemberComparison = [
  { platform: 'Instagram', posts: '26 → 16', postDrop: '-38.5%', viewing: '3,723 → 2,840', viewDrop: '-23.7%', measure: 'Views' },
  { platform: 'Facebook', posts: '26 → 16', postDrop: '-38.5%', viewing: '6,604 → 2,665', viewDrop: '-59.6%', measure: 'Views' },
  { platform: 'YouTube', posts: '25 → 16', postDrop: '-36.0%', viewing: '2,804 → 1,366', viewDrop: '-51.3%', measure: 'Views' },
  { platform: 'LinkedIn', posts: '5 → 3', postDrop: '-40.0%', viewing: '496 → 368', viewDrop: '-25.8%', measure: 'Impressions' },
]
const audienceGrowth = [
  ['Instagram', '+4', '8 follows · 4 unfollows'],
  ['Facebook', '+3', '5 follows · 2 unfollows'],
  ['YouTube', '+2', 'Net new subscribers'],
  ['LinkedIn', '+2', 'Net new followers'],
]

export default function NovemberReportBody({ strategyHref, backHref }: { strategyHref?: string; backHref?: string }) { return (<article className={`${styles.page} ${oct.wide} ${sept.lists} ${nov.report}`}>
{backHref && <nav className={styles.back} aria-label="Report navigation"><a href={backHref}>← Performance reports</a></nav>}
<header className={styles.masthead}>
<span>Kanset Immigration Services</span>
<span>Performance · November 2026</span>
</header>
<section className={styles.hero}>
<p className={styles.eyebrow}>November review</p>
<h1>Social views fell. Full episodes and website visits grew.</h1>
</section>
<section className={styles.section}>
<h2>November at a glance</h2>
<div className={styles.summaryGrid}>
<article>
<h3>Less social viewing</h3>
<p>Instagram views fell 31%, Facebook 49% and YouTube 69%.</p>
</article>
<article>
<h3>Longer videos grew</h3>
<p>YouTube full-video views rose 67% and supplied 72% of November watch time.</p>
</article>
<article>
<h3>More visits from social</h3>
<p>29 website visits came from social, up from 19. This is the highest monthly total in our June–November record.</p>
</article>
</div>
</section>
<section className={styles.section} aria-labelledby="nov-channels">
  <h2 id="nov-channels">Your channels · October → November</h2>
  <p className={styles.pathIntro}>Each pair reads October → November: October 1–31 and November 1–30, 2026. The totals include activity on older posts and videos. November has one fewer day.</p>
  <aside className={nov.publishingContext} aria-label="Publishing context for the channel comparison">
    <div>
      <h3>A smaller publishing programme</h3>
      <span className={styles.metricLabel}>Feed posts per Instagram / Facebook account</span>
      <span className={styles.metricValues}><span className={styles.before}>22</span><span aria-hidden="true">→</span><strong>16</strong><span className={nov.volumeChange}>-27%</span></span>
    </div>
    <div className={nov.mix}>
      <p><strong>The mix changed too.</strong> Filmed posts: 11 → 15. Animated graphic Reels: 9 → 0. Static/carousel posts: 2 → 1.</p>
      <p className={nov.note}>The view totals below cover a smaller publishing programme. Lower monthly totals alone do not show whether individual posts performed worse. These posting counts apply to Instagram and Facebook.</p>
    </div>
  </aside>
  <div className={styles.metricGrid}>
    {headlineMetrics.map(([label, before, after, change]) => <div className={styles.metricCell} key={label}>
      <span className={styles.metricLabel}>{label}</span>
      <span className={styles.metricValues}>
<span className={styles.before}>{before}</span>
<span aria-hidden="true">→</span>
<strong>{after}</strong>
</span>
      <span className={styles.neutral}>{change}</span>
    </div>)}
    <div className={styles.bridgeMetric}>
      <span>
<span className={styles.metricLabel}>Website visits from social media</span>
<span className={styles.bridgeRead}>19 → <strong>29</strong>
</span>
</span>
      <span className={styles.neutral}>Highest monthly total in the June–November record</span>
    </div>
  </div>
  <div className={`${styles.channelGrid} ${sept.gapTop}`}>
    {channels.map(channel => <article className={styles.channelCard} key={channel.name}>
      <header className={styles.channelHead}>
<strong>{channel.name}</strong>
</header>
      <div>{channel.rows.map(([label, before, after]) => <div className={styles.channelRow} key={label}>
<span>{label}</span>
<span>
<small>{before}</small> → <strong>{after}</strong>
</span>
</div>)}</div>
      <p className={styles.channelNote}>{channel.note}</p>
    </article>)}
  </div>
</section>
<section className={styles.section} aria-labelledby="nov-september-comparison">
  <h2 id="nov-september-comparison">September → November · posts versus viewing</h2>
  <p className={styles.pathIntro}>Why compare with September? October had 2 personal Shorts that supplied 44% of YouTube views, and posting slowed in the final week. Those features make October an unusual comparison month. September provides an additional full-month reference for the drop in publishing and viewing; the October comparison remains above. Both September and November have 30 days.</p>
  <div className={nov.comparisonGrid}>
    {septemberComparison.map(item => <article className={styles.channelCard} key={item.platform}>
      <header className={styles.channelHead}><strong>{item.platform}</strong></header>
      <div className={nov.comparisonMetrics}>
        <div><span className={styles.metricLabel}>Posts</span><span className={styles.metricValues}><strong>{item.postDrop}</strong></span><span className={styles.neutral}>{item.posts}</span></div>
        <div><span className={styles.metricLabel}>{item.measure}</span><span className={styles.metricValues}><strong>{item.viewDrop}</strong></span><span className={styles.neutral}>{item.viewing}</span></div>
      </div>
    </article>)}
  </div>
  <p className={nov.note}>Instagram and LinkedIn viewing fell less than publishing volume. Facebook and YouTube viewing fell more. Counts cover feed posts on Instagram and Facebook, all published YouTube videos, and LinkedIn company posts. Stories are excluded. Viewing totals include older content, so this comparison provides context rather than measuring individual post performance.</p>
</section>
<section className={styles.section} aria-labelledby="nov-growth">
  <h2 id="nov-growth">Follower and subscriber growth</h2>
  <p className={styles.pathIntro}>All 4 social platforms added followers or subscribers in November, after allowing for unfollows and unsubscribes.</p>
  <div className={styles.metricGrid}>
    {audienceGrowth.map(([platform, net, detail]) => <div className={styles.metricCell} key={platform}>
      <span className={styles.metricLabel}>{platform}</span>
      <span className={styles.metricValues}>
<strong>{net}</strong>
</span>
      <span className={styles.neutral}>{detail}</span>
    </div>)}
  </div>
  <p className={nov.note}>
<strong>+11 net subscriptions across accounts.</strong> November 1–30. The total counts platform subscriptions, not 11 distinct people. These are net additions, not end-of-month audience totals; exact November closing totals remain unverified.</p>
</section>
<section className={styles.section}>
<h2>What changed in publishing</h2>
<p>Each Meta platform had 16 feed posts in November, compared with 22 in October, a 27% reduction. Filmed posts rose from 11 to 15. Animated graphic Reels fell from 9 to 0; static/carousel posts fell from 2 to 1.</p>
<p>The reduced mix coincided with lower viewing and a smaller audience. This is an early warning that the current operation may offer fewer opportunities for discovery. The figures cannot isolate how much of the decline came from publishing volume, subject mix or October’s exceptional personal clips.</p>
</section>
<section className={styles.section}>
<h2>October showed the value of both graphics and personal stories</h2>
<p>9 graphic videos supplied <strong>1,117 YouTube views, 25% of October channel viewing</strong>. Maria’s 2 personal Shorts supplied <strong>1,967 views, 44%</strong>. These personal stories were October’s standout contributors.</p>
<p>Those same 2 personal clips received only 14 views combined in November. Their October distribution spikes did not repeat. Graphics made a material contribution, but their absence cannot explain the entire November decline.</p>
<h3>Timely information can bring discovery. Conversations can build familiarity.</h3>
<p>News and practical updates give people a reason to discover Kanset when they need an answer. Personal stories and conversations can help that audience get to know the people behind the advice. A timely filmed answer can also bring discovery: topic and format are separate choices.</p>
<p>Our working hypothesis is that the two approaches complement each other. We should measure new viewers alongside follows, returning viewers and inquiries to see whether discovery becomes sustained audience growth.</p>
</section>
<section className={styles.section}>
<h2>Website growth had two different patterns</h2>
<p>The strongest website week was November 1–7, with <strong>242 visits, 41% of the monthly total</strong>. Interest surrounding the early-November Express Entry changes is a possible explanation. Of that week’s visits, 202 were labelled Direct, 34 Search, 3 Social and 3 Referral. Daily traffic and landing pages are needed to test the connection to November 3.</p>
<p>Social referrals were concentrated later: <strong>18 of November’s 29 visits from social occurred November 22–28</strong>. Across the month, Facebook supplied 22, Instagram 4, YouTube 2 and LinkedIn 1. These are visits, not distinct people or confirmed bookings.</p>
</section>
<section className={styles.section}>
<h2>LinkedIn: fewer impressions and content clicks</h2>
<p>LinkedIn recorded <strong>368 impressions, compared with 686 in October</strong>, a 46% decline. Content clicks fell from 136 to 28, a 79% decline. The Page received 35 views from 16 unique visitors, compared with 88 views and 21 unique visitors in October.</p>
<p>5 reactions and 2 comments made 7 public interactions, compared with 6 in October. There were no reposts. Net follower growth was 2, compared with 0, and the custom button received no clicks in either month.</p>
<p>These are calendar-month results from LinkedIn analytics. Content clicks include interactions with the post itself and do not establish website visits or inquiries. The current follower total of 1,775 was captured in December and is not presented as the November month-end total.</p>
</section>
<section className={styles.section}>
<h2>Carry forward</h2>
<ul>
<li>
<strong>Measurement practice:</strong> evaluate Shorts and full videos separately; their November results moved differently.</li>
<li>
<strong>Strategy hypothesis:</strong> consider a mix of timely answers and personal stories, with any production scope agreed separately.</li>
<li>
<strong>Selected December action:</strong> measure the Tuesday/Thursday Stories trial separately from feed posts.</li>
</ul>
</section>
{strategyHref && <section className={styles.section}><h2>Next steps</h2><p><a href={strategyHref}>Read the updated Strategy page →</a></p></section>}
<footer className={styles.footer}>
<h2>Measurement notes</h2>
<p>LinkedIn November content, visitor and follower-change metrics were collected from the authorized Safari admin session. A comparable all-content views total was not available. Exact month-end follower totals and comparable fixed-age post results are still pending. October YouTube format detail has a 6-view gap against the channel total.</p>
</footer>
</article>) }
