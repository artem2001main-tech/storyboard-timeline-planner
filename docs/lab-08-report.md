# Звіт до лабораторної роботи № 8
**Тема:** REST API на Node.js та Express  
**Наскрізний проєкт:** Storyboard & Timeline Planner

## Посилання
- **Публічний репозиторій:** https://github.com/artem2001main-tech/storyboard-timeline-planner
- **Опублікований клієнтський застосунок:** https://artem2001main-tech.github.io/storyboard-timeline-planner/

## Структура каталогу `server/` і призначення шарів
- `server/src/config/env.ts` — шар конфігурації: завантажує змінні середовища через `dotenv` і валідує параметри (`PORT`, `CORS_ORIGIN`, `NODE_ENV`).
- `server/src/types/scene.ts` — шар типів: описує доменну сутність `Scene`, вхідні/вихідні DTO, параметри пагінації, фільтрації, сортування та помилок валідації.
- `server/src/repositories/scenesRepository.ts` — шар сховища даних: інкапсулює доступ до колекції сцен, фільтрацію, сортування, пагінацію та CRUD-операції (маршрути й контролери не звертаються до сховища напряму).
- `server/src/services/scenesService.ts` — сервісний шар: нормалізує query-параметри, реалізує бізнес-логіку та генерує доменні винятки `AppError` із коректним HTTP-кодом.
- `server/src/controllers/scenesController.ts` — шар контролерів: приймає HTTP-запит, викликає відповідний метод сервісу та формує відповідь (`200`, `201` із заголовком `Location`, `204` без тіла) або передає помилку в `next(error)`.
- `server/src/routes/scenesRoutes.ts` — шар маршрутів: прив’язує HTTP-методи та шляхи під `/api/v1/scenes` до проміжних обробників валідації та контролерів.
- `server/src/middleware/logger.ts` — логування методу, шляху, статусу відповіді та тривалості виконання запиту.
- `server/src/middleware/validateScene.ts` — валідація тіла запиту при `POST` / `PUT` / `PATCH` із поверненням `422` і масиву `details` (`field`, `message`).
- `server/src/middleware/errorHandler.ts` — обробник `404` для невідомих маршрутів і завершальний обробник помилок без витоку внутрішніх деталей клієнту.
- `server/src/app.ts` та `server/src/index.ts` — конвеєр middleware Express і запуск HTTP-сервера.
- `server/.env.example` та `server/api-requests.http` — шаблон змінних середовища (без секретів у репозиторії) та колекція HTTP-запитів для перевірки API.

## Таблиця маршрутів ресурсу `/api/v1/scenes`
| Метод і шлях | Призначення | Основні статуси відповіді |
| --- | --- | --- |
| `GET /api/v1/scenes` | Отримання списку сцен з пагінацією (`page`, `limit`), фільтрацією (`category`, `search`) та сортуванням (`sortBy`, `order`) | `200 OK` |
| `GET /api/v1/scenes/:id` | Отримання однієї сцени за ідентифікатором | `200 OK`, `404 Not Found` |
| `POST /api/v1/scenes` | Створення нової сцени з валідацією полів | `201 Created` (+ заголовок `Location`), `422 Unprocessable Entity` |
| `PATCH /api/v1/scenes/:id` | Часткове оновлення полів сцени з валідацією | `200 OK`, `404 Not Found`, `422 Unprocessable Entity` |
| `PUT /api/v1/scenes/:id` | Повна заміна даних сцени з валідацією | `200 OK`, `404 Not Found`, `422 Unprocessable Entity` |
| `DELETE /api/v1/scenes/:id` | Видалення сцени за ідентифікатором | `204 No Content`, `404 Not Found` |

## Приклади запитів і відповідей

### Успішний сценарій: створення сцени (`POST /api/v1/scenes` -> `201 Created`)
Запит:
```http
POST http://localhost:4000/api/v1/scenes
Content-Type: application/json

{
  "code": "SC-07",
  "timecode": "00:01:12:00",
  "durationSec": 14,
  "category": "main",
  "shotType": "Крупний план",
  "status": "У роботі",
  "summary": "Фінальний акцент на монтажному таймлайні перед титрами.",
  "notes": "Перевірити баланс голосу та музики."
}