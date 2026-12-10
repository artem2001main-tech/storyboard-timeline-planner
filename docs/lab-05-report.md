# Звіт до лабораторної роботи № 5
**Тема:** JavaScript і DOM: інтерактивність інтерфейсу  
**Наскрізний проєкт:** Вебплатформа для інтерактивного планування розкадровок / таймлайну

## Посилання
- **Репозиторій GitHub:** https://github.com/artem2001main-tech/storyboard-timeline-planner
- **Головна сторінка (GitHub Pages):** https://artem2001main-tech.github.io/storyboard-timeline-planner/
- **Сторінка таймлайну і сцен:** https://artem2001main-tech.github.io/storyboard-timeline-planner/scenes.html
- **Сторінка форми зворотного зв’язку:** https://artem2001main-tech.github.io/storyboard-timeline-planner/feedback.html

## Реалізована клієнтська логіка (`scripts/app.js`)
- **Підключення сценарію:** файл `scripts/app.js` підключено в `<head>` усіх сторінок із атрибутом `defer`, що гарантує виконання скрипту після побудови DOM без блокування рендерингу.
- **Перемикач теми:** функція `initThemeToggle()` зчитує збережену тему з `localStorage` або системні налаштування (`prefers-color-scheme`), перемикає атрибут `data-theme` на `<html>` та оновлює `aria-pressed`.
- **Пошук і фільтрація зі збереженням в URL:** реалізовано фільтрацію сцен за категорією (`intro`, `main`, `outro`) і пошук за назвою, описом або типом плану без перезавантаження сторінки, із синхронізацією параметрів `?category=...&q=...` через `history.replaceState`.
- **Модальне вікно (`<dialog>`):** відкривається через `showModal()`, закривається натисканням `Esc`, кнопкою «Закрити» або клацанням поза межами вікна (`event.target === dialog`), а подія `close` автоматично повертає фокус на кнопку картки, яка його відкрила.
- **Безпечна побудова DOM:** усі вузли карток і повідомлень створюються через `document.createElement()` і заповнюються через `textContent` без використання `innerHTML`, що виключає ризик XSS.

![Порожній результат](./screenshots/state-empty.png)
![Стан помилки](./screenshots/state-error.png)
![Стан очікування](./screenshots/state-loading.png)

## Делегування подій
Замість навішування окремого обробника `click` на кожну кнопку картки встановлено єдиний слухач на батьківський контейнер `#scenes-cards`:
```javascript
cardsContainer.addEventListener("click", (event) => {
  const actionBtn = event.target.closest("[data-action='open-details']");
  if (!actionBtn || !cardsContainer.contains(actionBtn)) return;

  const targetId = actionBtn.dataset.sceneId;
  const foundScene = loadedScenes.find((item) => item.id === targetId);
  if (foundScene) {
    openSceneModal(foundScene, actionBtn);
  }
})
