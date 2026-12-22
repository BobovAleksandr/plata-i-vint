import { useEffect, useRef, useState } from 'react'
import { Menu, RotateCcw, X } from 'lucide-react'
import { SAMPLE_CODE, findOrder, normalizeCode, resetOrders } from './store'
import { go, href, parse, scrollToSection, useHash, type Route, type Section } from './router'
import { Home } from './Home'
import { ClientOrder, Lookup } from './Client'
import { MasterList, MasterOrder } from './Master'
import { CONTACTS, Contacts, NotFound, Privacy, Warranty } from './Pages'
import { Logo } from './ui'

const TITLE: Record<Route['page'], string> = {
  home: 'Ремонт ноутбуков', lookup: 'Проверить ремонт', order: 'Заказ', master: 'Заказы', masterOrder: 'Мастер, заказ',
  contacts: 'Контакты', warranty: 'Гарантия', privacy: 'Конфиденциальность', notFound: 'Страница не найдена',
}

const inMaster = (r: Route) => r.page === 'master' || r.page === 'masterOrder'
const toSection = (s: Section) => ({ href: href[s], onClick: () => scrollToSection(s) })

function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const close = () => setOpen(false)
    window.addEventListener('hashchange', close)
    return () => window.removeEventListener('hashchange', close)
  }, [])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const cur = (p: Route['page']) => (route.page === p ? 'page' : undefined)
  return (
    <header className={open ? 'header open' : 'header'}>
      <div className="header-in">
        <a className="home-link" href={href.home} aria-label="Плата и Винт, на главную" onClick={() => setOpen(false)}><Logo /></a>
        {inMaster(route) ? (
          <nav className="nav keep" aria-label="Меню мастера">
            <a href={href.master} aria-current={cur('master')}>Все заказы</a>
          </nav>
        ) : (
          <>
            <nav className="nav" aria-label="Основное меню" id="menu" onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
              <a {...toSection('works')}>Что чиним</a>
              <a {...toSection('steps')}>Как проходит ремонт</a>
              <a href={href.warranty} aria-current={cur('warranty')}>Гарантия</a>
              <a href={href.contacts} aria-current={cur('contacts')}>Контакты</a>
              <a className="btn only-menu" href={href.lookup}>Проверить ремонт</a>
              <a className="btn dark only-menu" {...toSection('request')}>Оставить заявку</a>
            </nav>
            <div className="header-actions">
              <a className="btn sm" href={href.lookup}>Проверить ремонт</a>
              <a className="btn dark sm" {...toSection('request')}>Оставить заявку</a>
            </div>
            <button className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Закрыть меню' : 'Открыть меню'} onClick={() => setOpen(!open)}>
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </>
        )}
      </div>
    </header>
  )
}

/** Плавающий переключатель роли. На карточке заказа остаёмся в том же заказе. */
function RoleSwitch({ route }: { route: Route }) {
  const master = inMaster(route)
  const code = 'code' in route ? route.code : null
  const [asking, setAsking] = useState(false)
  function reset() {
    resetOrders()
    setAsking(false)
    if (code && !findOrder(normalizeCode(code))) go(master ? href.master : href.home)
  }
  return (
    <div className="switch">
      {asking && (
        <div className="switch-ask" role="dialog" aria-label="Исходные заказы">
          <p><b>Вернуть исходные заказы?</b> Новые заявки и решения пропадут.</p>
          <div>
            <button className="btn dark sm" autoFocus onClick={reset}>Вернуть</button>
            <button className="btn sm" onClick={() => setAsking(false)}>Отмена</button>
          </div>
        </div>
      )}
      <nav className="switch-in" aria-label="Режим просмотра">
        <a href={code ? href.order(code) : master ? href.lookup : location.hash || href.home} aria-current={!master || undefined}>Клиент</a>
        <a href={code ? href.masterOrder(code) : href.master} aria-current={master || undefined}>Мастер</a>
        <button aria-label="Вернуть исходные заказы" title="Вернуть исходные заказы" aria-expanded={asking} onClick={() => setAsking(!asking)}><RotateCcw size={17} /></button>
      </nav>
    </div>
  )
}

const Footer = () => (
  <footer className="footer">
    <div className="footer-in">
      <div className="footer-main">
        <Logo />
        <p>{CONTACTS.address}<br />Пн–Пт 10:00–20:00, Сб 11:00–17:00<br />{CONTACTS.phone}</p>
      </div>
      <nav aria-label="Ремонт">
        <p>Ремонт</p>
        <a {...toSection('works')}>Что чиним</a>
        <a {...toSection('steps')}>Как проходит ремонт</a>
        <a {...toSection('request')}>Оставить заявку</a>
      </nav>
      <nav aria-label="Клиентам">
        <p>Клиентам</p>
        <a href={href.lookup}>Проверить ремонт</a>
        <a href={href.order(SAMPLE_CODE)}>Пример заказа</a>
        <a href={href.warranty}>Гарантия</a>
      </nav>
      <nav aria-label="Мастерская">
        <p>Мастерская</p>
        <a href={href.contacts}>Контакты</a>
        <a href={href.privacy}>Конфиденциальность</a>
      </nav>
    </div>
    <div className="footer-end">
      <span>© {new Date().getFullYear()} Плата и Винт</span>
      <small>Демо-сайт: мастерская вымышлена, заявки никуда не отправляются.</small>
    </div>
  </footer>
)

export function App() {
  const hash = useHash()
  const route = parse(hash)
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)

  useEffect(() => {
    document.title = `${TITLE[route.page]}${'code' in route ? ` ${normalizeCode(route.code)}` : ''} | Плата и Винт`
    if (first.current) {
      first.current = false
      return
    }
    if (route.page === 'home' && route.section) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    main.current?.focus({ preventScroll: true })
  }, [hash])

  return (
    <>
      <Header route={route} />
      <main ref={main} tabIndex={-1}>
        {route.page === 'home' && <Home section={route.section} />}
        {route.page === 'lookup' && <Lookup />}
        {route.page === 'order' && <ClientOrder key={route.code} code={route.code} />}
        {route.page === 'master' && <MasterList />}
        {route.page === 'masterOrder' && <MasterOrder key={route.code} code={route.code} />}
        {route.page === 'contacts' && <Contacts />}
        {route.page === 'warranty' && <Warranty />}
        {route.page === 'privacy' && <Privacy />}
        {route.page === 'notFound' && <NotFound />}
      </main>
      <Footer />
      <RoleSwitch route={route} />
    </>
  )
}
