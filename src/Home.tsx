import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { SAMPLE_CODE, createOrder, num } from './store'
import { href, scrollToSection, type Section } from './router'
import heroPhoto from './hero-dark.jpg'
import step1 from './step-1.jpg'
import step2 from './step-2.jpg'
import step3 from './step-3.jpg'
import step4 from './step-4.jpg'
import step5 from './step-5.jpg'
import power from './power.jpg'
import screen from './screen.jpg'
import hoverPower from './hover-power.jpg'
import hoverFan from './hover-fan.jpg'
import hoverOther from './hover-other.jpg'
import toolsPhoto from './tools.jpg'
import cooling from './cooling.jpg'

/* У каждой поломки своё фото, оно появляется в первом экране при наведении */
const TROUBLES = [
  { title: 'Не заряжается', photo: hoverPower },
  { title: 'Греется и шумит', photo: hoverFan },
  { title: 'Разбит экран', photo: screen },
  { title: 'Что-то другое', photo: hoverOther },
]
const HAS_HOVER = window.matchMedia('(hover: hover) and (min-width: 960px)').matches

const WORKS = [
  {
    title: 'Не заряжается', photo: power, alt: 'Разъём питания на боку ноутбука',
    text: 'Чаще всего дело в разъёме или блоке питания, реже в аккумуляторе или плате. Захватите свою зарядку, её тоже проверим.',
    price: 'Например, замена разъёма на Lenovo IdeaPad 5 стоит 3 500 ₽ вместе с деталью.',
  },
  {
    title: 'Разбит экран', photo: screen, alt: 'Ноутбук с трещинами в углу экрана',
    text: 'Подберём матрицу под вашу модель и поставим. Заодно посмотрим, целы ли петли и шлейф.',
    price: 'Новый экран на HP Pavilion 14 стоит 6 600 ₽ вместе с работой.',
  },
  {
    title: 'Греется и шумит', photo: cooling, alt: 'Вентилятор и плата внутри ноутбука',
    text: 'Почистим от пыли и поменяем термопасту. Если вентилятор не крутится, поставим новый.',
    price: 'На ASUS VivoBook 15 чистка и новый вентилятор стоят 2 500 ₽.',
  },
]

const STEPS = [
  { title: 'Вы оставляете заявку', text: 'Пишете модель и что случилось. Сразу получаете номер заказа.', photo: step1, pos: '46% 50%' },
  { title: 'Мастер ищет причину', text: 'Разбираем ноутбук и смотрим, что именно сломалось.', photo: step2, pos: '12% 50%' },
  { title: 'Вы узнаёте цену', text: 'Она появится на странице заказа. Там же можно согласиться или отказаться.', photo: step3, pos: '25% 50%' },
  { title: 'Мы чиним', text: 'Меняем детали и проверяем, что всё работает.', photo: step4, pos: '30% 50%' },
  { title: 'Вы забираете ноутбук', text: 'Когда всё готово, на странице заказа будет написано «Можно забирать».', photo: step5, pos: '50% 50%' },
]

/** Слева стоит фото, справа едут шаги. Фото меняется вместе с шагом. */
function Steps() {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const items = [...list.current!.children]
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(items.indexOf(e.target))),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    items.forEach((el) => seen.observe(el))
    return () => seen.disconnect()
  }, [])

  return (
    <section className="steps" id="steps">
      <div className="steps-photo" aria-hidden="true">
        {STEPS.map((s, i) => (
          <img key={s.title} className={i <= active ? 'on' : ''} src={s.photo} alt="" loading="lazy" style={{ objectPosition: s.pos }} />
        ))}
      </div>
      <div className="steps-text">
        <h2 className="h2">Как проходит ремонт</h2>
        <ol ref={list}>
          {STEPS.map((s, i) => (
            <li key={s.title} className={i === active ? 'on' : ''}>
              <img src={s.photo} alt="" loading="lazy" style={{ objectPosition: s.pos }} />
              <b aria-hidden="true">{i + 1}</b>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Home({ section }: { section?: Section }) {
  const [view, setView] = useState(-1)
  const [device, setDevice] = useState('')
  const [problem, setProblem] = useState('')
  const [errors, setErrors] = useState<{ device?: string; problem?: string }>({})
  const [created, setCreated] = useState<string | null>(null)
  const problemField = useRef<HTMLTextAreaElement>(null)

  // Поле начинается с одной строки и растёт вместе с текстом
  useLayoutEffect(() => {
    const fit = () => {
      const el = problemField.current
      if (!el) return
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`
    }
    fit()
    document.fonts.ready.then(fit)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [problem, created])

  useEffect(() => {
    if (section) scrollToSection(section)
  }, [section])

  function pick(title: string) {
    setCreated(null)
    setProblem(title === 'Что-то другое' ? '' : title)
    setErrors({})
    scrollToSection('request')
    setTimeout(() => document.getElementById('device')?.focus({ preventScroll: true }))
  }

  function submit(ev: FormEvent) {
    ev.preventDefault()
    const next = {
      device: device.trim() ? undefined : 'Напишите модель, например Acer Aspire 5',
      problem: problem.trim() ? undefined : 'Опишите, что случилось с ноутбуком',
    }
    setErrors(next)
    if (next.device || next.problem) {
      document.getElementById(next.device ? 'device' : 'problem')?.focus()
      return
    }
    setCreated(createOrder(device.trim(), problem.trim()))
    setDevice('')
    setProblem('')
  }

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <img className="hero-main" src={heroPhoto} width="2200" height="1467" alt="Разобранный ноутбук на тёмном столе" />
          {HAS_HOVER && TROUBLES.map((t, i) => <img key={t.title} className={`hero-alt${i === view ? ' on' : ''}`} src={t.photo} alt="" />)}
        </div>
        <div className="frame hero-in">
          <h1 className="h1">Ремонт ноутбуков в&nbsp;Москве</h1>
          <p className="lead">Посмотрим, что сломалось, и назовём цену до&nbsp;начала ремонта. Если она вам не подойдёт, чинить не будем.</p>
          <div className="actions">
            <a className="btn light" href={href.request} onClick={() => scrollToSection('request')}>Оставить заявку</a>
            <a className="btn glass" href={href.lookup}>Проверить ремонт</a>
          </div>
          <a className="link" href={href.order(SAMPLE_CODE)}>Посмотреть пример заказа</a>
          <div className="troubles" onMouseLeave={() => setView(-1)}>
            <p>Что с ноутбуком?</p>
            {TROUBLES.map((t, i) => (
              <button key={t.title} onClick={() => pick(t.title)} onMouseEnter={() => setView(i)} onFocus={() => setView(i)} onBlur={() => setView(-1)}>
                {t.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="frame section" id="works">
        <h2 className="h2">Что мы чиним</h2>
        <div className="works">
          {WORKS.map((w) => (
            <article key={w.title}>
              <img src={w.photo} alt={w.alt} loading="lazy" />
              <div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <p className="ex">{w.price}</p>
                <button className="btn dark" onClick={() => pick(w.title)}>Оставить заявку</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="price-band">
        <div className="frame">
          <h2 className="h2">Цену узнаете до&nbsp;ремонта</h2>
          <div>
            <p>Мастер напишет, что сломалось, сколько стоит деталь и сколько работа. Чинить начнём, только если вы согласитесь.</p>
            <p>Бывает, что при разборке находится ещё одна поломка. Тогда посчитаем заново и снова спросим вас.</p>
          </div>
        </div>
      </section>

      <Steps />

      <section className="request" id="request">
        <div className="request-photo">
          <img src={toolsPhoto} alt="" loading="lazy" />
          <h2 className="h2">Расскажите, что&nbsp;случилось</h2>
        </div>
        <div className="request-form">
          {created ? (
            <div className="created" role="status">
              <h3>Заявка принята</h3>
              <p className="created-code">{num(created)}</p>
              <p>Это номер вашего заказа, запишите его. По нему можно посмотреть, что с ноутбуком и сколько стоит ремонт.</p>
              <div className="actions">
                <a className="btn dark" href={href.order(created)}>Открыть заказ</a>
                <button className="btn" onClick={() => setCreated(null)}>Оставить ещё одну</button>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <label className="field">
                <span>Какой у вас ноутбук?</span>
                <input id="device" value={device} maxLength={80} autoComplete="off" placeholder="Например, Acer Aspire 5"
                  onChange={(e) => setDevice(e.target.value)} aria-invalid={!!errors.device} aria-describedby="device-err" />
                <em id="device-err">{errors.device}</em>
              </label>
              <label className="field">
                <span>Что с ним?</span>
                <textarea ref={problemField} id="problem" rows={1} value={problem} maxLength={500} placeholder="Например, перестал заряжаться"
                  onChange={(e) => setProblem(e.target.value)} aria-invalid={!!errors.problem} aria-describedby="problem-err" />
                <em id="problem-err">{errors.problem}</em>
              </label>
              <button className="btn dark">Отправить заявку</button>
              <p>Сразу покажем номер заказа. По нему можно следить за ремонтом на сайте. <a href={href.privacy}>Какие данные мы храним</a></p>
            </form>
          )}
        </div>
      </section>
    </>
  )
}
