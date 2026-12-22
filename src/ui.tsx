import { Check, CircleCheck, CircleDot, Clock, Cpu, Inbox, PackageCheck, Search, Wrench, X } from 'lucide-react'
import { STATUS_LABEL, formatDate, money, total, type Estimate, type Order, type Status } from './store'

export const Logo = () => (
  <span className="logo">
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <circle cx="16" cy="16" r="15" fill="currentColor" />
      <path d="M16 8v16M8 16h16" stroke="#fff" strokeWidth="4" strokeLinecap="round" transform="rotate(28 16 16)" />
    </svg>
    <span>Плата и Винт</span>
  </span>
)

export const StatusText = ({ status }: { status: Status }) => <span className={`status-text s-${status}`}>{STATUS_LABEL[status]}</span>

const ICON: Record<Status, typeof Check> = {
  accepted: Inbox, diagnostics: Search, waiting: Clock, approved: Check, declined: X, repair: Wrench, ready: PackageCheck,
}
export function StatusIcon({ status, size = 16 }: { status: Status; size?: number }) {
  const I = ICON[status]
  return <span className={`s-icon s-${status}`}><I size={size} strokeWidth={2} aria-hidden="true" /></span>
}

const STEPS = ['Приём', 'Диагностика', 'Согласование', 'Ремонт', 'Выдача']
const STEP_OF: Record<Status, number> = { accepted: 0, diagnostics: 1, waiting: 2, declined: 2, approved: 2, repair: 3, ready: 4 }

export function Progress({ status, bare }: { status: Status; bare?: boolean }) {
  const now = STEP_OF[status]
  if (bare)
    return (
      <span className={`ticks p-${status}`} aria-hidden="true">
        {STEPS.map((s, i) => <i key={s} className={i < now ? 'done' : i === now ? 'now' : ''} />)}
      </span>
    )
  return (
    <ol className={`progress p-${status}`} aria-label="Этапы ремонта">
      {STEPS.map((s, i) => (
        <li key={s} className={i < now ? 'done' : i === now ? 'now' : ''} aria-current={i === now ? 'step' : undefined}>
          <span>{s}</span>
        </li>
      ))}
    </ol>
  )
}

export const Breakdown = ({ e }: { e: Pick<Estimate, 'part' | 'work'> }) => (
  <dl className="sum">
    <div><dt><Cpu size={17} aria-hidden="true" />Деталь</dt><dd>{money(e.part)}</dd></div>
    <div><dt><Wrench size={17} aria-hidden="true" />Работа</dt><dd>{money(e.work)}</dd></div>
    <div className="sum-total"><dt>Итого</dt><dd>{money(total(e))}</dd></div>
  </dl>
)

export const History = ({ order }: { order: Order }) => (
  <section className="cell">
    <h2 className="h3">История</h2>
    <ol className="history">
      {[...order.history].reverse().map((h, i) => (
        <li key={order.history.length - i}>
          {i === 0 ? <CircleDot size={16} aria-hidden="true" /> : <CircleCheck size={16} aria-hidden="true" />}
          <span>{h.text}</span>
          <time dateTime={new Date(h.at).toISOString()}>{formatDate(h.at)}</time>
        </li>
      ))}
    </ol>
  </section>
)

export const decisionText = (e: Estimate) =>
  e.decision === 'approved' ? 'Согласована'
  : e.decision === 'declined' ? 'Клиент отказался'
  : e.decision === 'pending' ? 'Ждёт ответа'
  : e.revoked ? 'Была согласована, заменена новой'
  : 'Заменена новой до ответа'

export function PastEstimates({ order }: { order: Order }) {
  const past = order.estimates.slice(0, -1).reverse()
  if (!past.length) return null
  return (
    <section className="cell">
      <h2 className="h3">Прежние сметы</h2>
      <ul className="past">
        {past.map((e) => (
          <li key={e.version}>
            <span>Версия {e.version}. {decisionText(e)}<small>{e.diagnosis}</small></span>
            <b>{money(total(e))}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}
