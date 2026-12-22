import { useSyncExternalStore } from 'react'

/* Адреса через #: обновление любой страницы работает на любом статическом хостинге без настройки. */
export type Section = 'works' | 'steps' | 'request'
export type Route =
  | { page: 'home'; section?: Section }
  | { page: 'lookup' }
  | { page: 'order'; code: string }
  | { page: 'master' }
  | { page: 'masterOrder'; code: string }
  | { page: 'contacts' | 'warranty' | 'privacy' | 'notFound' }

export const href = {
  home: '#/',
  works: '#/works',
  steps: '#/steps',
  request: '#/request',
  lookup: '#/order',
  contacts: '#/contacts',
  warranty: '#/warranty',
  privacy: '#/privacy',
  order: (code: string) => `#/order/${encodeURIComponent(code)}`,
  master: '#/master',
  masterOrder: (code: string) => `#/master/${encodeURIComponent(code)}`,
}

export const scrollToSection = (id: Section) => document.getElementById(id)?.scrollIntoView({ block: 'start' })

export function parse(hash: string): Route {
  const [page, param] = hash.replace(/^#\/?/, '').split('/')
  let code = param ?? ''
  try {
    code = decodeURIComponent(code)
  } catch {
    /* битый адрес: покажем как есть, заказ просто не найдётся */
  }
  if (page === 'order') return code ? { page: 'order', code } : { page: 'lookup' }
  if (page === 'master') return code ? { page: 'masterOrder', code } : { page: 'master' }
  if (page === 'request' || page === 'works' || page === 'steps') return { page: 'home', section: page }
  if (page === 'contacts' || page === 'warranty' || page === 'privacy') return { page }
  return page ? { page: 'notFound' } : { page: 'home' }
}

export const go = (to: string) => {
  location.hash = to
}

export const useHash = () =>
  useSyncExternalStore(
    (l) => {
      window.addEventListener('hashchange', l)
      return () => window.removeEventListener('hashchange', l)
    },
    () => location.hash,
  )
