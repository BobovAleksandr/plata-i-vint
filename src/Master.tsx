import { useState, type FormEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import {
  canSendEstimate, current, formatDate, markReady, money, normalizeCode, num, sendEstimate, startDiagnostics, startRepair, total, useOrders, type Order,
} from './store'
import { href } from './router'
import { Board, Mark } from './Board'
import { Breakdown, History, PastEstimates, Progress, StatusText } from './ui'

export function MasterList() {
  return <section className="frame master"><Board /></section>
}

const digits = (s: string) => s.replace(/\D/g, '').slice(0, 6)

function EstimateForm({ order, onDone }: { order: Order; onDone: () => void }) {
  const prev = current(order)
  const [diagnosis, setDiagnosis] = useState(prev?.diagnosis ?? '')
  const [part, setPart] = useState(prev ? String(prev.part) : '')
  const [work, setWork] = useState(prev ? String(prev.work) : '')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const sum = Number(part) + Number(work)
  const id = (n: string) => `est-${n}`

  function submit(ev: FormEvent) {
    ev.preventDefault()
    const next: Record<string, string> = {}
    if (!diagnosis.trim()) next.diagnosis = 'Напишите, что нашли'
    if (part === '') next.part = 'Если детали нет, укажите 0'
    if (work === '') next.work = 'Укажите сумму за работу'
    if (!next.part && !next.work && sum === 0) next.work = 'Итог должен быть больше нуля'
    if (!Object.keys(next).length && prev && prev.decision !== 'declined' &&
      prev.diagnosis === diagnosis.trim() && prev.part === Number(part) && prev.work === Number(work))
      next.form = 'Ничего не изменилось. Поправьте диагноз или суммы, чтобы отправить новую версию.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) return document.getElementById(id(first))?.focus()
    if (sendEstimate(order.code, { diagnosis: diagnosis.trim(), part: Number(part), work: Number(work) })) onDone()
  }

  return (
    <form className="form-card estimate" onSubmit={submit} noValidate>
      <h2 className="h3">{prev ? `Новая смета, версия ${prev.version + 1}` : 'Смета'}</h2>
      {prev?.decision === 'approved' && (
        <p className="warn">Согласие на {money(total(prev))} перестанет действовать. Клиент решит заново.</p>
      )}
      <label className="field">
        <span>Результат диагностики</span>
        <textarea id={id('diagnosis')} rows={3} maxLength={500} value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}
          placeholder="Что сломано и что нужно сделать" aria-invalid={!!errors.diagnosis} />
        <em>{errors.diagnosis}</em>
      </label>
      <div className="pair">
        <label className="field">
          <span>Деталь, ₽</span>
          <input id={id('part')} inputMode="numeric" autoComplete="off" value={part} onChange={(e) => setPart(digits(e.target.value))} placeholder="0" aria-invalid={!!errors.part} />
          <em>{errors.part}</em>
        </label>
        <label className="field">
          <span>Работа, ₽</span>
          <input id={id('work')} inputMode="numeric" autoComplete="off" value={work} onChange={(e) => setWork(digits(e.target.value))} placeholder="0" aria-invalid={!!errors.work} />
          <em>{errors.work}</em>
        </label>
      </div>
      <p className="live-total"><span>Итого для клиента</span><output>{money(sum)}</output></p>
      {errors.form && <p className="warn" role="alert">{errors.form}</p>}
      <div className="actions">
        <button className="btn dark">{prev ? 'Отправить новую смету' : 'Отправить смету'}</button>
        {prev && <button type="button" className="btn" onClick={onDone}>Отмена</button>}
      </div>
    </form>
  )
}

function masterNext(o: Order): { title: string; text: string } {
  const e = current(o)
  const sum = e ? money(total(e)) : ''
  const when = e?.decidedAt ? formatDate(e.decidedAt) : ''
  switch (o.status) {
    case 'accepted': return { title: 'Новый заказ', text: 'Начните диагностику или сразу отправьте смету, если причина ясна.' }
    case 'diagnostics': return { title: 'Идёт диагностика', text: 'Запишите результат и отправьте клиенту смету.' }
    case 'waiting': return { title: `Ждём ответа на ${sum}`, text: 'Начать ремонт можно будет после согласия клиента.' }
    case 'approved': return { title: `Клиент согласовал ${sum}`, text: `Решение получено ${when}. Можно чинить.` }
    case 'declined': return { title: `Клиент отказался от ${sum}`, text: `Решение получено ${when}. По этой смете чинить нельзя, но можно отправить новую.` }
    case 'repair': return { title: 'Ремонт идёт', text: `Клиент согласовал ${sum}. Когда закончите, отметьте готовность.` }
    case 'ready': return { title: 'Готов к выдаче', text: 'Клиент видит в карточке «Можно забирать».' }
  }
}

export function MasterOrder({ code }: { code: string }) {
  const order = useOrders().find((o) => o.code === normalizeCode(code))
  const [editing, setEditing] = useState(false)
  if (!order)
    return (
      <section className="frame master">
        <h1 className="h1 small">Заказа «{code}» нет</h1>
        <p className="lead">Проверьте номер или выберите заказ из списка.</p>
        <a className="btn dark" href={href.master}>Все заказы</a>
      </section>
    )
  const e = current(order)
  const next = masterNext(order)
  const showForm = !e || (editing && canSendEstimate(order))
  return (
    <div className="frame order">
      <a className="link back" href={href.master}><ArrowLeft size={17} aria-hidden="true" /> Все заказы</a>
      <section className="split status">
        <div className="split-a" aria-live="polite">
          <p className="order-code"><b>Заказ {num(order.code)}</b><StatusText status={order.status} /></p>
          <h1 className="h1 small">{next.title}</h1>
          <p className="lead">{next.text}</p>
          <Progress status={order.status} />
        </div>
        <div className={`split-b t-${order.status}`}>
          {e ? (
            <p className="price"><span>Смета, версия {e.version}</span><b>{money(total(e))}</b></p>
          ) : (
            <p className="price none"><span>Смета</span><b>Ещё не отправлена</b></p>
          )}
          <div className="actions">
            {order.status === 'accepted' && <button className="btn dark" onClick={() => startDiagnostics(order.code)}>Начать диагностику</button>}
            {order.status === 'approved' && <button className="btn dark" onClick={() => startRepair(order.code)}>Поставить «В&nbsp;ремонте»</button>}
            {order.status === 'repair' && <button className="btn dark" onClick={(ev) => ev.detail < 2 && markReady(order.code)}>Поставить «Готов к&nbsp;выдаче»</button>}
            {e && canSendEstimate(order) && !editing && (
              <button className={order.status === 'declined' ? 'btn dark' : 'btn'} onClick={(ev) => ev.detail < 2 && setEditing(true)}>Новая смета</button>
            )}
          </div>
        </div>
      </section>
      {showForm && <EstimateForm key={e?.version ?? 0} order={order} onDone={() => setEditing(false)} />}
      <div className="cells">
        <section className="cell">
            <h2 className="h3">Ноутбук</h2>
            <dl className="facts">
              <div><dt>Модель</dt><dd>{order.device}</dd></div>
              <div><dt>Со слов клиента</dt><dd>{order.problem}</dd></div>
              {e && <div><dt>Диагностика</dt><dd>{e.diagnosis}</dd></div>}
            </dl>
          </section>
          {e && (
            <section className="cell">
              <h2 className="h3 with-mark">Отправленная смета <Mark order={order} /></h2>
              <Breakdown e={e} />
              <p className="muted small-text">Версия {e.version}, отправлена {formatDate(e.sentAt)}</p>
            </section>
          )}
          <PastEstimates order={order} />
        <History order={order} />
      </div>
    </div>
  )
}
