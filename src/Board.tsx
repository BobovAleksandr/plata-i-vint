import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { current, money, num, total, useOrders, type Order } from './store'
import { href } from './router'
import { Progress, StatusIcon, StatusText } from './ui'

export function Mark({ order }: { order: Order }) {
  const d = current(order)?.decision
  if (d === 'pending') return <span className="mark wait">Ждёт ответа</span>
  if (d === 'approved') return <span className="mark yes">Согласовано</span>
  if (d === 'declined') return <span className="mark no">Отказ</span>
  return <span className="mark">Нет сметы</span>
}

const FILTERS: { id: string; label: string; test: (o: Order) => boolean }[] = [
  { id: 'all', label: 'Все заказы', test: () => true },
  { id: 'wait', label: 'Ждут ответа', test: (o) => o.status === 'waiting' },
  { id: 'work', label: 'Можно работать', test: (o) => ['accepted', 'diagnostics', 'approved', 'repair'].includes(o.status) },
  { id: 'ready', label: 'К выдаче', test: (o) => o.status === 'ready' },
]

/** Список заказов мастера */
export function Board() {
  const orders = [...useOrders()].sort((a, b) => b.createdAt - a.createdAt)
  const [filter, setFilter] = useState('all')
  const shown = orders.filter(FILTERS.find((f) => f.id === filter)!.test)
  return (
    <div className="board">
      <div className="board-head">
        <h1 className="board-title">Заказы</h1>
      </div>
      <div className="filters" role="group" aria-label="Фильтр заказов">
        {FILTERS.map((f) => (
          <button key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            <span>{f.label}</span>
            <b>{orders.filter(f.test).length}</b>
          </button>
        ))}
      </div>
      <ul className="orders">
        {shown.map((o) => {
          const e = current(o)
          return (
            <li key={o.code}>
              <a href={href.masterOrder(o.code)}>
                <StatusIcon status={o.status} />
                <span className="o-name"><b>{o.device}</b><small>{num(o.code)}</small></span>
                <span className="o-ticks"><Progress status={o.status} bare /></span>
                <span className="o-status"><StatusText status={o.status} /></span>
                <span className="o-mark"><Mark order={o} /></span>
                <span className="o-sum">{e ? money(total(e)) : ''}</span>
                <ChevronRight className="o-arrow" size={17} aria-hidden="true" />
              </a>
            </li>
          )
        })}
        {!shown.length && <li className="empty">Таких заказов сейчас нет</li>}
      </ul>
    </div>
  )
}
