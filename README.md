# Плата и Винт: сайт мастерской по ремонту ноутбуков

Клиент проверяет статус и согласует смету, мастер видит решение и ведёт заказ. Мастерская и заказы вымышлены, сервера нет: всё хранится в `localStorage` браузера.

Посмотреть: https://bobovaleksandr.github.io/plata-i-vint/

## Запуск

```
npm install
npm run dev
```

Сборка и просмотр собранной версии:

```
npm run build
npm run preview
```

Готовый сайт лежит в `dist/`. Его можно положить на любой статический хостинг, в том числе в подпапку: пути относительные, адреса страниц идут через `#`, поэтому обновление любой страницы работает без настройки сервера. Открыть `dist/index.html` двойным кликом нельзя, браузер не загрузит скрипт с `file://`.

## Адреса

| Экран | Адрес |
|---|---|
| Главная | `#/` |
| Что чиним, этапы, заявка | `#/works`, `#/steps`, `#/request` |
| Проверить ремонт | `#/order` |
| Карточка клиента | `#/order/1042` |
| Список мастера | `#/master` |
| Заказ у мастера | `#/master/1042` |
| Контакты, гарантия, конфиденциальность | `#/contacts`, `#/warranty`, `#/privacy` |
| 404 | любой неизвестный адрес |

## Где что лежит

- `src/store.ts`: заказы, статусы, правила переходов, хранение, исходные данные
- `src/Home.tsx`, `src/Client.tsx`, `src/Master.tsx`: три экрана
- `src/Board.tsx`: список заказов мастера
- `src/Pages.tsx`: контакты, гарантия, конфиденциальность, 404
- `src/App.tsx`: шапка, подвал, плавающий переключатель «Клиент / Мастер» и сброс
- `src/styles.css`: все стили и цвета

Правила: решение клиента привязано к версии сметы. Отправленная смета не редактируется, новая версия снова ждёт ответа. Ремонт начинается только по согласованной текущей версии.

## Права

- Фото с Unsplash, лицензия Unsplash (подпись на сайте не обязательна):
  - `hero-dark.jpg`: [Francesco Liotti](https://unsplash.com/photos/a-close-up-of-the-inside-of-a-cell-phone-nbML7C5qrkw)
  - `step-1.jpg`: [Maxim Hopman](https://unsplash.com/photos/Hin-rzhOdWs)
  - `step-2.jpg`, `step-3.jpg`, `step-4.jpg`: Nikolai Chernichenko ([1](https://unsplash.com/photos/silver-laptop-computer-on-white-surface-eqojpEtCkNI), [2](https://unsplash.com/photos/black-electronic-device-fE01RfgmN7o), [3](https://unsplash.com/photos/silver-macbook-4DLzZXyC8_k))
  - `step-5.jpg`: [Rubén Menárguez](https://unsplash.com/photos/v_1t1DzfAUA)
  - `power.jpg`: [dlxmedia.hu](https://unsplash.com/photos/a-black-laptop-with-a-blank-screen-R8TXMydfvz0)
  - `screen.jpg`: [Ashkan Forouzani](https://unsplash.com/photos/black-laptop-computer-on-white-table-U1dvzmbA22w)
  - `cooling.jpg`: [@zoshuacolah](https://unsplash.com/photos/close-up-of-a-computer-fan-and-circuit-board-xdzhM0LeTt8)
  - `hover-power.jpg`: [Andrey Matveev](https://unsplash.com/photos/k10a3PdimMg)
  - `hover-fan.jpg`: [maks_d](https://unsplash.com/photos/sP8RkoeGAUA)
  - `hover-other.jpg`: [Xingye Jiang](https://unsplash.com/photos/Zo2em55kDOk)
  - `tools.jpg`: [Cedrik Wesche](https://unsplash.com/photos/mVoGvZaP-OQ)
- Шрифты Manrope и Inter: SIL Open Font License
- Иконки Lucide: ISC. Логотип нарисован для этого проекта
