import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Check, X } from 'lucide-react'
import { SAMPLE_CODE, current, decide, findOrder, formatDate, money, normalizeCode, num, total, useOrders, type Order } from './store'
import { go, href } from './router'
import photo1 from './step-1.jpg'
import photo2 from './step-2.jpg'
import photo3 from './step-3.jpg'
import photo4 from './step-4.jpg'
import photo5 from './step-5.jpg'

export function Lookup({ missing }: { missing?: string }) {
  const [value, setValue] = useState(missing ?? '')
  const [error, setError] = useState(missing ? notFound(missing) : '')
  const input = useRef<HTMLInputElement>(null)

  function submit(e: FormEvent) {
    e.preventDefault()
    const code = normalizeCode(value)
    if (!code) setError(`Введите номер заказа, например ${SAMPLE_CODE}`)
    else if (!findOrder(code)) setError(notFound(code))
    else return go(href.order(code))
    input.current?.focus()
  }

  return (
    <section className="frame lookup">
      <div>
        <h1 className="h1 small">Проверить ремонт</h1>
        <p className="lead">Введите номер, который вы получили, когда оставляли заявку или сдавали ноутбук.</p>
      </div>
      <form className="form-card" onSubmit={submit} noValidate>
        <label className="field">
          <span>Номер заказа</span>
          <input ref={input} className="code-input" value={value} maxLength={40} autoComplete="off" inputMode="numeric" spellCheck={false}
            placeholder="0000" onChange={(e) => { setValue(e.target.value); setError('') }} aria-invalid={!!error} aria-describedby="code-err" />
          <em id="code-err" role="alert">{error}</em>
        </label>
        <button className="btn dark wide-btn">Показать заказ</button>
        <p className="hint">
          Нет номера? Посмотрите пример:{' '}
          <button type="button" className="link" onClick={() => { setValue(SAMPLE_CODE); setError(''); input.current?.focus() }}>
            заказ {SAMPLE_CODE}
          </button>
        </p>
      </form>
    </section>
  )
}

const notFound = (code: string) => `Заказа «${code}» нет. Проверьте номер, в нём четыре цифры, например ${SAMPLE_CODE}`

export function nextStep(o: Order): { title: string; text: string } {
  const past = o.estimates.length > 1 ? o.estimates[o.estimates.length - 2] : undefined
  switch (o.status) {
    case 'accepted': return { title: 'Заказ принят', text: 'Мастер посмотрит ноутбук и посчитает, сколько стоит ремонт. Цена появится на этой странице.' }
    case 'diagnostics': return { title: 'Идёт диагностика', text: 'Мастер разбирается, что сломалось. Когда закончит, здесь будет цена.' }
    case 'waiting': return past
      ? { title: 'Смета изменилась', text: past.revoked
          ? `Вы соглашались на ${money(total(past))}. Теперь цена другая, поэтому спрашиваем ещё раз.`
          : `Прежняя смета на ${money(total(past))} больше не действует. Посмотрите новую и ответьте, чинить ли.` }
      : { title: 'Согласуйте ремонт', text: 'Мастер нашёл причину и посчитал цену. Начнём, когда вы согласитесь.' }
    case 'approved': return { title: 'Скоро начнём ремонт', text: 'Мастер видит ваш ответ и возьмёт ноутбук в работу.' }
    case 'declined': return { title: 'Ремонт отменён', text: 'По этой смете чинить не будем. Если мастер предложит другой вариант, он появится здесь.' }
    case 'repair': return { title: 'Ноутбук в ремонте', text: 'Когда закончим, здесь появится, что его можно забирать.' }
    case 'ready': return { title: 'Можно забирать', text: 'Ремонт закончен. Приходите в часы работы и назовите номер заказа.' }
  }
}

function DecisionBox({ order }: { order: Order }) {
  const e = current(order)!
  const [asking, setAsking] = useState(false)
  const result = useRef<HTMLParagraphElement>(null)
  const acted = useRef(false)
  useEffect(() => setAsking(false), [e.version])
  useEffect(() => {
    if (acted.current && e.decision !== 'pending') result.current?.focus()
    acted.current = false
  }, [e.decision])
  const act = (d: 'approved' | 'declined') => { acted.current = true; decide(order.code, e.version, d) }

  if (e.decision !== 'pending') {
    const yes = e.decision === 'approved'
    return (
      <p className={`decision ${yes ? 'yes' : 'no'}`} ref={result} tabIndex={-1}>
        {yes ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
        <span>
          <b>{yes ? `Вы согласовали ремонт за ${money(total(e))}` : `Вы отказались от ремонта за ${money(total(e))}`}</b>
          {e.decidedAt && <time>{formatDate(e.decidedAt)}</time>}
        </span>
      </p>
    )
  }
  if (asking) return (
    <div className="confirm">
      <p><b>Отказаться от ремонта за {money(total(e))}?</b> Передумать потом не получится, только если мастер пришлёт новую смету.</p>
      <div className="actions">
        <button className="btn danger" autoFocus onClick={() => act('declined')}>Да, отказаться</button>
        <button className="btn" onClick={() => setAsking(false)}>Вернуться</button>
      </div>
    </div>
  )
  return (
    <div className="actions">
      <button className="btn dark" onClick={() => act('approved')}>Согласовать ремонт за {money(total(e))}</button>
      <button className="btn" onClick={() => setAsking(true)}>Отказаться</button>
    </div>
  )
}

/** История глазами клиента */
const forClient = (text: string) =>
  text.replace(/^Клиент согласовал/, 'Вы согласовали').replace(/^Клиент отказался/, 'Вы отказались').replace(/^Отправлена смета на/, 'Мастер назвал цену')

const AT: Record<Order['status'], number> = { accepted: 0, diagnostics: 1, waiting: 2, declined: 2, approved: 3, repair: 3, ready: 4 }

/** Пять шагов ремонта: что уже сделано, что идёт сейчас и что будет дальше */
function stages(o: Order) {
  const e = current(o)
  const when = (start: string) => [...o.history].reverse().find((h) => h.text.startsWith(start))?.at
  const now = AT[o.status]
  const list = [
    { title: 'Ноутбук принят', text: o.problem, at: o.createdAt, photo: photo1, pos: '50% 50%' },
    now > 1
      ? { title: 'Причина найдена', text: e!.diagnosis, at: e!.sentAt, photo: photo2, pos: '12% 50%' }
      : { title: now === 1 ? 'Мастер ищет причину' : 'Поиск причины', text: now === 1 ? 'Ноутбук разобран, идёт проверка' : 'Разберём ноутбук и проверим', at: when('Начата диагностика'), photo: photo2, pos: '12% 50%' },
    { ...(now < 2 ? { title: 'Цена', text: 'Назовём после проверки' }
      : o.status === 'waiting' ? { title: `Цена ${money(total(e!))}`, text: 'Ждём вашего ответа', at: e!.sentAt }
      : o.status === 'declined' ? { title: 'Вы отказались', text: `От ремонта за ${money(total(e!))}`, at: e!.decidedAt }
      : { title: 'Вы согласились', text: `На ремонт за ${money(total(e!))}`, at: e!.decidedAt }), photo: photo3, pos: '25% 50%' },
    { ...(o.status === 'ready' ? { title: 'Ремонт закончен', text: 'Всё проверили', at: when('Начат ремонт') }
      : o.status === 'repair' ? { title: 'Мастер чинит', text: 'Ноутбук на столе у мастера', at: when('Начат ремонт') }
      : o.status === 'approved' ? { title: 'Ремонт', text: 'Мастер скоро начнёт' }
      : o.status === 'declined' ? { title: 'Ремонт', text: 'Не начинаем' }
      : { title: 'Ремонт', text: 'Начнём, когда согласитесь' }), photo: photo4, pos: '30% 50%' },
    { ...(now === 4 ? { title: 'Можно забирать', text: 'Ждём вас в часы работы', at: when('Ремонт закончен') } : { title: 'Выдача', text: o.status === 'declined' ? 'Ноутбук можно забрать без ремонта' : 'Напишем здесь, когда приходить' }), photo: photo5, pos: '50% 50%' },
  ] as { title: string; text: string; at?: number; photo: string; pos: string }[]
  return { now, list }
}

export function ClientOrder({ code }: { code: string }) {
  const order = useOrders().find((o) => o.code === normalizeCode(code))
  if (!order) return <Lookup key={code} missing={code} />
  const e = current(order)
  const next = nextStep(order)
  const { now, list } = stages(order)
  return (
    <div className="ticket">
      <div className="frame ticket-top">
        <div aria-live="polite">
          <p className="ticket-code">Заказ {num(order.code)}, {order.device}</p>
          <h1 className="h1">{next.title}</h1>
          <p className="ticket-lead">{next.text}</p>
        </div>
        {e && (
          <section className="ticket-price">
            <p className="ticket-sum">{money(total(e))}</p>
            <p>{e.part > 0 ? <>Деталь {money(e.part)}, работа {money(e.work)}</> : <>Только работа, деталь не нужна</>}</p>
            <DecisionBox order={order} />
          </section>
        )}
      </div>
      <section className="frame stages">
        <h2 className="h2">Что с ноутбуком сейчас</h2>
        <ol style={{ '--cols': list.map((_, i) => (i === now ? '1.75fr' : '1fr')).join(' ') } as CSSProperties}>
          {list.map((s, i) => (
            <li key={i} className={i < now ? 'done' : i === now ? `now ${order.status}` : 'later'} aria-current={i === now ? 'step' : undefined}>
              <img src={s.photo} alt="" style={{ objectPosition: s.pos }} />
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {i <= now && s.at && <time dateTime={new Date(s.at).toISOString()}>{formatDate(s.at)}</time>}
              </div>
              {i < now && <Check className="stage-ok" size={18} strokeWidth={2.6} aria-label="Готово" />}
            </li>
          ))}
        </ol>
        <details>
          <summary>Вся история заказа</summary>
          <ul>
            {[...order.history].reverse().map((h, i) => (
              <li key={order.history.length - i}><time dateTime={new Date(h.at).toISOString()}>{formatDate(h.at)}</time>{forClient(h.text)}</li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  )
}
