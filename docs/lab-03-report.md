# Звіт до лабораторної роботи № 3
**Тема:** Стилізація: блокова модель, Flexbox і Grid  
**Наскрізний проєкт:** Вебплатформа для інтерактивного планування розкадровок / таймлайну

## Посилання
- **Репозиторій GitHub:** https://github.com/artem2001main-tech/storyboard-timeline-planner
- **Головна сторінка (GitHub Pages):** https://artem2001main-tech.github.io/storyboard-timeline-planner/
- **Сторінка таймлайну і сцен:** https://artem2001main-tech.github.io/storyboard-timeline-planner/scenes.html
- **Сторінка форми зворотного зв’язку:** https://artem2001main-tech.github.io/storyboard-timeline-planner/feedback.html

## Обґрунтування вибору інструментів розкладки
- **Загальний макет сторінки (`.page-layout`) — CSS Grid з іменованими областями (`grid-template-areas`):** використано двовимірну сітку з областями `"header header"`, `"main sidebar"`, `"footer footer"`. Це дозволяє одночасно керувати колонками та рядками, тримати підвал притиснутим до низу екрана (`min-height: 100vh`) і легко перебудовувати макет в одну колонку на вузьких екранах.
- **Шапка та навігація (`.site-header`, `.nav-list`) — Flexbox:** елементи розташовані вздовж однієї горизонтальної осі (`justify-content: space-between`, `align-items: center`, `gap`), логотип притиснуто ліворуч, а список посилань навігації — праворуч.
- **Сітка карток (`.cards-grid` і `.card`) — поєднання Grid і Flexbox:** контейнер `.cards-grid` побудовано на CSS Grid із `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))` для автоматичної зміни кількості колонок без зайвих медіазапитів, а кожна картка `.card` використовує `display: flex; flex-direction: column` та `flex: 1` для тіла картки `.card-body`, щоб нижні блоки `.card-footer` усіх карток у ряду вирівнювалися на одній лінії.
- **Форма зворотного зв’язку (`.feedback-form`, `.form-group-box`, `.form-field`) — Grid і Flexbox:** блоки полів структуровано через Grid із `gap`, а кожна пара підпису, поля та підказки вирівняна вертикально через `flex-direction: column` із достатньою висотою натискання (`min-height: 44px`), чітким фокусом `:focus` та індикацією невалідного стану `:user-invalid`.

## Перевірка каскаду та розбір перекриття правил
- Усі стилі винесено в окремий файл `styles/main.css`, вбудовані атрибути `style="..."` у HTML та директива `!important` відсутні.
- Для підтримки однорідної низької специфічності використано селектори класів (`0-1-0`) і власні властивості в `:root`.
- **Приклад перекриття правил у панелі Styles (DevTools):** для посилання навігації `.nav-link` або кнопки-посилання `.btn` базове правило для тегу `a { color: var(--brand); }` має специфічність `0-0-1`, тоді як правило `.nav-link { color: var(--text-main); }` або `.btn { color: var(--bg-page); }` має вищу специфічність `0-1-0`, тому базовий колір посилання у панелі DevTools перекреслюється і застосовується колір класу.

## Знімки екрана
![Загальний макет сторінки](./screenshots/layout-desktop.png)
![Оформлення форми зворотного зв’язку](./screenshots/form-styled.png)
![Перекриття правил у панелі Styles DevTools](./screenshots/cascade-devtools.png)