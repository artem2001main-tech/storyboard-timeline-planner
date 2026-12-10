# Звіт до лабораторної роботи № 7
**Тема:** Перебудова інтерфейсу на React із компонентною структурою, керуванням станом і маршрутизацією  
**Наскрізний проєкт:** Storyboard & Timeline Planner

## Посилання
- **Публічний репозиторій:** https://github.com/artem2001main-tech/storyboard-timeline-planner
- **Опублікований застосунок (GitHub Pages):** https://artem2001main-tech.github.io/storyboard-timeline-planner/

## Компонентна структура та маршрутизація
Застосунок реалізовано на React, TypeScript та React Router (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`) із такими компонентами та сторінками:
- `App` (`src/App.tsx`) — маршрутизація (`/`, `/scenes`, `/feedback`, редирект `*` на `/`) та стан теми (`theme`).
- `Layout` (`src/components/Layout.tsx`) — загальний каркас сторінок із шапкою, основною областю та футером.
- `Header` (`src/components/Header.tsx`) — навігація через `NavLink` і перемикач світлої/темної теми.
- `Footer` (`src/components/Footer.tsx`) — нижній колонтитул проєкту.
- `HomePage` (`src/pages/HomePage.tsx`) — головна сторінка проєкту з переходами на `/scenes` і `/feedback`.
- `ScenesPage` (`src/pages/ScenesPage.tsx`) — завантаження сцен через `fetchScenes`, обробка станів (`loading`, `error`, `empty`, `success`) та фільтрація через `useSearchParams`.
- `SceneFiltersBar` (`src/components/SceneFiltersBar.tsx`) — фільтрація за етапом таймлайну (`all`, `intro`, `main`, `outro`), пошук і скидання фільтрів.
- `SceneCard` (`src/components/SceneCard.tsx`) — елемент списку сцен зі стабільним ключем `key={scene.id}`.
- `SceneModal` (`src/components/SceneModal.tsx`) — модальне вікно `<dialog>` із деталями сцени.
- `FeedbackPage` (`src/pages/FeedbackPage.tsx`) та `FeedbackForm` (`src/components/FeedbackForm.tsx`) — контрольована форма зворотного зв’язку з валідацією та виведенням підтвердження.

## Підняття стану (Lifting State Up)
- Стан теми (`theme`) піднято до `App`, синхронізується з `data-theme` на `document.documentElement` та `localStorage`, а в `Header` передається через `props` разом із `onToggleTheme`.
- Стан вибраної сцени (`selectedScene`) зберігається у `ScenesPage`, оновлюється колбеком `onSelectScene` із `SceneCard` і передається у `SceneModal`.
- Параметри фільтрації (`category`, `query`) синхронізуються через `useSearchParams` у `ScenesPage` та передаються у `SceneFiltersBar`.