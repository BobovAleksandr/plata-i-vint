import type { ReactNode } from 'react'
import { href } from './router'
import inside from './step-3.jpg'
import fan from './hover-fan.jpg'
import tools from './tools.jpg'

/* Вымышленные контакты: номер с несуществующим префиксом 000, почта на зарезервированном домене .example */
export const CONTACTS = {
  address: 'Москва, Винтовой переулок, 7',
  phone: '+7 (495) 000-10-42',
  mail: 'master@plata-i-vint.example',
}

const Page = ({ title, lead, children }: { title: string; lead: string; children: ReactNode }) => (
  <article className="frame page">
    <header className="page-head">
      <h1 className="h1 small">{title}</h1>
      <p className="lead">{lead}</p>
    </header>
    {children}
  </article>
)

const Terms = ({ items }: { items: [string, ReactNode][] }) => (
  <div className="terms">
    {items.map(([t, body]) => (
      <section key={t}><h2 className="h3">{t}</h2><p>{body}</p></section>
    ))}
  </div>
)

export const Contacts = () => (
  <Page title="Контакты" lead="Можно прийти без записи. Если ноутбук не заряжается, возьмите с собой зарядку.">
    <div className="cards">
      <section className="card wide dark photo">
        <img src={tools} alt="" />
        <h2>Москва,<br />Винтовой переулок, 7</h2>
        <p>Пн–Пт 10:00–20:00<br />Сб 11:00–17:00</p>
      </section>
      <section className="card sand">
        <h2>Позвонить или написать</h2>
        <p className="card-big">{CONTACTS.phone}</p>
        <p>{CONTACTS.mail}</p>
      </section>
      <section className="card gray">
        <h2>Ноутбук уже у нас?</h2>
        <p>Что с ним сейчас, видно на сайте по номеру заказа.</p>
        <a className="btn dark" href={href.lookup}>Проверить ремонт</a>
      </section>
      <section className="card wide gray">
        <h2>Перед визитом</h2>
        <p>Если ноутбук включается, сохраните важные файлы на флешку или в облако. Иногда мастеру нужен пароль от входа, чтобы проверить систему после ремонта.</p>
      </section>
    </div>
  </Page>
)

export const Warranty = () => (
  <Page title="Гарантия" lead="Даём гарантию на деталь и на работу. Срок пишем в акте, который вы получите вместе с ноутбуком.">
    <div className="cards">
      <section className="card wide light photo">
        <img src={inside} alt="" />
        <h2>Поломка вернулась? Исправим без доплаты</h2>
        <p>Приносите ноутбук. Это касается детали, которую мы ставили, и нашей работы.</p>
      </section>
      <section className="card dark">
        <h2>Когда гарантия не&nbsp;действует</h2>
        <ul>
          <li>Ноутбук уронили или залили</li>
          <li>После нас его вскрывали в другом месте</li>
          <li>Сломалось то, что мы не трогали</li>
        </ul>
      </section>
      <section className="card sand">
        <h2>Как обратиться</h2>
        <p>Назовите номер заказа. По нему мастер увидит, что делали в прошлый раз.</p>
        <a className="btn dark" href={href.contacts}>Адрес и часы работы</a>
      </section>
      <section className="card wide dark photo">
        <img src={fan} alt="" />
        <h2>Если нашли другую поломку</h2>
        <p>Посчитаем её отдельно и сначала спросим вас, чинить или нет.</p>
      </section>
    </div>
  </Page>
)

export const Privacy = () => (
  <Page title="Политика конфиденциальности" lead="Здесь написано, какие данные сохраняет сайт и как их удалить.">
    <Terms items={[
      ['Что сохраняем', 'Модель ноутбука, описание поломки, сметы и ваши ответы на них. Имя, телефон и почту сайт не спрашивает.'],
      ['Где это хранится', 'В вашем браузере, на этом устройстве. Если открыть сайт с другого телефона или компьютера, заказов там не будет.'],
      ['Кому передаём', 'Никому. Счётчиков и рекламы на сайте нет.'],
      ['Как удалить', 'Очистите данные сайта в настройках браузера.'],
    ]} />
  </Page>
)

export const NotFound = () => (
  <section className="frame page nf">
    <p className="nf-code">404</p>
    <h1 className="h1 small">Такой страницы нет</h1>
    <p className="lead">Проверьте адрес или вернитесь на главную. Свой заказ можно найти по номеру.</p>
    <div className="actions">
      <a className="btn dark" href={href.home}>На главную</a>
      <a className="btn" href={href.lookup}>Проверить ремонт</a>
    </div>
  </section>
)
