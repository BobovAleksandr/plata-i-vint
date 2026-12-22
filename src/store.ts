import { useSyncExternalStore } from 'react'

/* Единственный источник данных. Клиент и мастер читают и меняют одни и те же заказы. */

export type Status = 'accepted' | 'diagnostics' | 'waiting' | 'approved' | 'declined' | 'repair' | 'ready'
export type Decision = 'pending' | 'approved' | 'declined' | 'superseded'

export interface Estimate {
  version: number
  diagnosis: string
  part: number
  work: number
  sentAt: number
  decision: Decision
  decidedAt?: number
  /** Согласие было, но мастер прислал новую версию */
  revoked?: boolean
}

export interface HistoryEvent {
  at: number
  by: 'client' | 'master'
  text: string
}

export interface Order {
  code: string
  device: string
  problem: string
  status: Status
  createdAt: number
  estimates: Estimate[]
  history: HistoryEvent[]
}

export const STATUS_LABEL: Record<Status, string> = {
  accepted: 'Принят',
  diagnostics: 'Диагностика',
  waiting: 'Ждёт согласования',
  approved: 'Согласован',
  declined: 'Клиент отказался',
  repair: 'В ремонте',
  ready: 'Готов к выдаче',
}

export const SAMPLE_CODE = '1042'
export const num = (code: string) => `№\u00a0${code}`
const KEY = 'plata-i-vint:v3'

export const total = (e: Pick<Estimate, 'part' | 'work'>) => e.part + e.work
export const current = (o: Order): Estimate | undefined => o.estimates[o.estimates.length - 1]
export const money = (n: number) => `${n.toLocaleString('ru-RU').replace(/\s/g, '\u00a0')}\u00a0₽`

/* ---------- исходные данные ---------- */

function seed(): Order[] {
  const at = (daysAgo: number, h: number, m: number) => {
    const d = new Date()
    d.setDate(d.getDate() - daysAgo)
    d.setHours(h, m, 0, 0)
    return d.getTime()
  }
  const accepted = (t: number): HistoryEvent => ({ at: t, by: 'client', text: 'Заказ принят' })
  const started = (t: number): HistoryEvent => ({ at: t, by: 'master', text: 'Начата диагностика' })
  const sent = (t: number, sum: number): HistoryEvent => ({ at: t, by: 'master', text: `Отправлена смета на ${money(sum)}` })
  const agreed = (t: number, sum: number): HistoryEvent => ({ at: t, by: 'client', text: `Клиент согласовал ремонт за ${money(sum)}` })
  const repair = (t: number): HistoryEvent => ({ at: t, by: 'master', text: 'Начат ремонт' })
  const done = (t: number): HistoryEvent => ({ at: t, by: 'master', text: 'Ремонт закончен, ноутбук можно забирать' })
  return [
    {
      code: '1045', device: 'Acer Aspire 5', problem: 'Пролили чай, теперь не включается',
      status: 'accepted', createdAt: at(1, 18, 20), estimates: [], history: [accepted(at(1, 18, 20))],
    },
    {
      code: '1044', device: 'MSI Katana 15', problem: 'Сильно шумит в играх и сбрасывает частоты',
      status: 'diagnostics', createdAt: at(1, 16, 5), estimates: [],
      history: [accepted(at(1, 16, 5)), started(at(1, 17, 30))],
    },
    {
      code: '1043', device: 'Huawei MateBook D 14', problem: 'Не работает ряд клавиш',
      status: 'approved', createdAt: at(2, 15, 10),
      estimates: [{ version: 1, diagnosis: 'Клавиатура окислилась, нужна новая', part: 2600, work: 1400, sentAt: at(1, 12, 0), decision: 'approved', decidedAt: at(1, 13, 25) }],
      history: [accepted(at(2, 15, 10)), started(at(1, 11, 5)), sent(at(1, 12, 0), 4000), agreed(at(1, 13, 25), 4000)],
    },
    {
      code: '1040', device: 'MacBook Air 13', problem: 'Без зарядки работает меньше часа',
      status: 'waiting', createdAt: at(4, 13, 0),
      estimates: [
        { version: 1, diagnosis: 'Аккумулятор изношен', part: 4200, work: 1500, sentAt: at(3, 15, 40), decision: 'superseded', decidedAt: at(3, 16, 15), revoked: true },
        { version: 2, diagnosis: 'Аккумулятор изношен, под ним повреждён шлейф тачпада', part: 5100, work: 2200, sentAt: at(1, 14, 10), decision: 'pending' },
      ],
      history: [accepted(at(4, 13, 0)), started(at(3, 14, 20)), sent(at(3, 15, 40), 5700), agreed(at(3, 16, 15), 5700), sent(at(1, 14, 10), 7300)],
    },
    {
      code: '1038', device: 'Honor MagicBook 15', problem: 'Перестал видеть Wi-Fi',
      status: 'ready', createdAt: at(7, 12, 30),
      estimates: [{ version: 1, diagnosis: 'Неисправен модуль Wi-Fi', part: 1100, work: 900, sentAt: at(6, 13, 0), decision: 'approved', decidedAt: at(6, 13, 40) }],
      history: [accepted(at(7, 12, 30)), started(at(6, 12, 10)), sent(at(6, 13, 0), 2000), agreed(at(6, 13, 40), 2000), repair(at(5, 11, 0)), done(at(4, 16, 20))],
    },
    {
      code: '1037', device: 'Dell Inspiron 15', problem: 'Не включается после скачка напряжения',
      status: 'declined', createdAt: at(8, 17, 15),
      estimates: [{ version: 1, diagnosis: 'Сгорела материнская плата, нужна замена', part: 9500, work: 4000, sentAt: at(7, 14, 0), decision: 'declined', decidedAt: at(7, 19, 30) }],
      history: [accepted(at(8, 17, 15)), started(at(7, 11, 45)), sent(at(7, 14, 0), 13500), { at: at(7, 19, 30), by: 'client', text: `Клиент отказался от ремонта за ${money(13500)}` }],
    },
    {
      code: '1036', device: 'Lenovo Legion 5', problem: 'Сломалась петля крышки',
      status: 'repair', createdAt: at(9, 14, 50),
      estimates: [{ version: 1, diagnosis: 'Вырвано крепление левой петли', part: 1700, work: 2100, sentAt: at(8, 12, 30), decision: 'approved', decidedAt: at(8, 15, 0) }],
      history: [accepted(at(9, 14, 50)), started(at(8, 11, 20)), sent(at(8, 12, 30), 3800), agreed(at(8, 15, 0), 3800), repair(at(1, 12, 45))],
    },
    {
      code: SAMPLE_CODE,
      device: 'Lenovo IdeaPad 5',
      problem: 'Ноутбук не заряжается',
      status: 'waiting',
      createdAt: at(2, 11, 20),
      estimates: [
        { version: 1, diagnosis: 'Повреждён разъём питания', part: 1200, work: 2300, sentAt: at(1, 15, 15), decision: 'pending' },
      ],
      history: [
        { at: at(2, 11, 20), by: 'client', text: 'Заказ принят' },
        { at: at(1, 10, 40), by: 'master', text: 'Начата диагностика' },
        { at: at(1, 15, 15), by: 'master', text: `Отправлена смета на ${money(3500)}` },
      ],
    },
    {
      code: '1041',
      device: 'ASUS VivoBook 15',
      problem: 'Греется и выключается через полчаса работы',
      status: 'repair',
      createdAt: at(3, 12, 5),
      estimates: [
        { version: 1, diagnosis: 'Вентилятор не набирает обороты, термопаста высохла', part: 900, work: 1600, sentAt: at(2, 13, 30), decision: 'approved', decidedAt: at(2, 18, 10) },
      ],
      history: [
        { at: at(3, 12, 5), by: 'client', text: 'Заказ принят' },
        { at: at(2, 12, 15), by: 'master', text: 'Начата диагностика' },
        { at: at(2, 13, 30), by: 'master', text: `Отправлена смета на ${money(2500)}` },
        { at: at(2, 18, 10), by: 'client', text: `Клиент согласовал ремонт за ${money(2500)}` },
        { at: at(1, 11, 0), by: 'master', text: 'Начат ремонт' },
      ],
    },
    {
      code: '1039',
      device: 'HP Pavilion 14',
      problem: 'Разбит экран после падения',
      status: 'ready',
      createdAt: at(6, 16, 45),
      estimates: [
        { version: 1, diagnosis: 'Матрица разбита, шлейф и петли целы', part: 4800, work: 1800, sentAt: at(5, 12, 20), decision: 'approved', decidedAt: at(5, 13, 5) },
      ],
      history: [
        { at: at(6, 16, 45), by: 'client', text: 'Заказ принят' },
        { at: at(5, 11, 10), by: 'master', text: 'Начата диагностика' },
        { at: at(5, 12, 20), by: 'master', text: `Отправлена смета на ${money(6600)}` },
        { at: at(5, 13, 5), by: 'client', text: `Клиент согласовал ремонт за ${money(6600)}` },
        { at: at(3, 10, 30), by: 'master', text: 'Начат ремонт' },
        { at: at(1, 17, 50), by: 'master', text: 'Ремонт закончен, ноутбук можно забирать' },
      ],
    },
  ]
}

/* ---------- хранение ---------- */

let orders: Order[] = []
const listeners = new Set<() => void>()

function read(): Order[] | null {
  try {
    const raw = localStorage.getItem(KEY)
    const data = raw ? JSON.parse(raw) : null
    return Array.isArray(data?.orders) ? data.orders : null
  } catch {
    return null
  }
}

function write(next: Order[]) {
  orders = next
  try {
    localStorage.setItem(KEY, JSON.stringify({ orders: next }))
  } catch {
    /* хранилище недоступно: сайт работает до обновления страницы */
  }
}

function load(): Order[] {
  const saved = read()
  if (saved) return saved
  write(seed())
  return orders
}
orders = load()

const emit = () => listeners.forEach((l) => l())

window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  orders = load()
  emit()
})

export function useOrders(): Order[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => orders,
  )
}

export const findOrder = (code: string) => orders.find((o) => o.code === code)

/** Меняет заказ, только если переход разрешён. Сначала перечитывает хранилище: другая вкладка могла уйти вперёд. */
function change(code: string, fn: (o: Order, now: number) => Order | null): boolean {
  const fresh = read() ?? orders
  let ok = false
  const next = fresh.map((o) => {
    if (o.code !== code) return o
    const changed = fn(o, Date.now())
    if (changed) ok = true
    return changed ?? o
  })
  if (ok) write(next)
  else orders = fresh
  emit()
  return ok
}

const log = (o: Order, at: number, by: HistoryEvent['by'], text: string) => [...o.history, { at, by, text }]

/* ---------- действия ---------- */

export function createOrder(device: string, problem: string): string {
  const fresh = read() ?? orders
  const max = Math.max(1042, ...fresh.map((o) => Number(o.code.replace(/\D/g, '')) || 0))
  const code = String(max + 1)
  const now = Date.now()
  write([
    { code, device, problem, status: 'accepted', createdAt: now, estimates: [], history: [{ at: now, by: 'client', text: 'Заказ принят' }] },
    ...fresh,
  ])
  emit()
  return code
}

/** Решение относится к конкретной версии сметы, а не к заказу целиком. */
export function decide(code: string, version: number, decision: 'approved' | 'declined') {
  return change(code, (o, now) => {
    const e = current(o)
    if (o.status !== 'waiting' || !e || e.version !== version || e.decision !== 'pending') return null
    const sum = money(total(e))
    return {
      ...o,
      status: decision,
      estimates: [...o.estimates.slice(0, -1), { ...e, decision, decidedAt: now }],
      history: log(o, now, 'client', decision === 'approved' ? `Клиент согласовал ремонт за ${sum}` : `Клиент отказался от ремонта за ${sum}`),
    }
  })
}

export const startDiagnostics = (code: string) =>
  change(code, (o, now) =>
    o.status === 'accepted' ? { ...o, status: 'diagnostics', history: log(o, now, 'master', 'Начата диагностика') } : null,
  )

export const canSendEstimate = (o: Order) => o.status !== 'ready'

/** Отправленная смета не меняется: каждая отправка добавляет новую версию, которая ждёт своего решения. */
export function sendEstimate(code: string, input: { diagnosis: string; part: number; work: number }) {
  return change(code, (o, now) => {
    if (!canSendEstimate(o)) return null
    const prev = current(o)
    const version = (prev?.version ?? 0) + 1
    const closed = o.estimates.map((e): Estimate =>
      e === prev && (e.decision === 'pending' || e.decision === 'approved')
        ? { ...e, decision: 'superseded', revoked: e.decision === 'approved' }
        : e,
    )
    const sum = money(total(input))
    return {
      ...o,
      status: 'waiting',
      estimates: [...closed, { ...input, version, sentAt: now, decision: 'pending' }],
      history: log(o, now, 'master', version === 1 ? `Отправлена смета на ${sum}` : `Отправлена новая смета (версия ${version}) на ${sum}`),
    }
  })
}

export const startRepair = (code: string) =>
  change(code, (o, now) =>
    o.status === 'approved' && current(o)?.decision === 'approved'
      ? { ...o, status: 'repair', history: log(o, now, 'master', 'Начат ремонт') }
      : null,
  )

export const markReady = (code: string) =>
  change(code, (o, now) =>
    o.status === 'repair' && current(o)?.decision === 'approved'
      ? { ...o, status: 'ready', history: log(o, now, 'master', 'Ремонт закончен, ноутбук можно забирать') }
      : null,
  )

/** Перезаписывает только ключ этого сайта, остальное в localStorage не трогает. */
export function resetOrders() {
  write(seed())
  emit()
}

/** «1042», «№ 1042», «DEMO-1042», «демо 1042» → 1042 */
export function normalizeCode(raw: string): string {
  const s = raw.trim().toUpperCase()
  const m = s.match(/^(?:DEMO|ДЕМО)?[\s\-–—№#]*(\d+)$/)
  return m ? m[1] : s
}

export function formatDate(ts: number): string {
  const d = new Date(ts)
  const day = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  return `${day}, ${time}`
}
