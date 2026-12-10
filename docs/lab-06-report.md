# Звіт до лабораторної роботи № 6
**Тема:** Перехід на TypeScript і збірку Vite  
**Дисципліна:** ОК 23. Вебпрограмування  
**Наскрізний проєкт:** Вебплатформа для інтерактивного планування розкадровок і таймлайну (`Storyboard & Timeline Planner`)

## 1. Посилання
- **Репозиторій GitHub:** https://github.com/artem2001main-tech/storyboard-timeline-planner
- **Розгорнута версія:** https://artem2001main-tech.github.io/storyboard-timeline-planner/

## 2. Налаштування компілятора TypeScript (`tsconfig.json`)
У `tsconfig.json` увімкнено строгий режим та додаткові перевірки:
- `"strict": true` — активує сувору типізацію (`noImplicitAny`, `strictNullChecks`, `strictFunctionTypes` тощо), виключаючи неявні `any` та небезпечні звернення до `null`/`undefined`[cite: 25, 26].
- `"noUncheckedIndexedAccess": true` — додає `| undefined` до доступу за індексом у масивах та словниках, змушуючи перевіряти наявність елемента.
- `"noUnusedLocals": true` і `"noUnusedParameters": true` — виявляють невикористані локальні змінні та параметри функцій.
- `"noFallthroughCasesInSwitch": true` — запобігає випадковому «провалюванню» між гілками `switch`.
- `"noEmit": true` — перевірка типів виконується через `tsc --noEmit`, тоді як бандлінг і оптимізацію виконує Vite.

## 3. Типи предметної області (`src/types/storyboard.ts`)
У каталозі `src/types/` описано суворі типи без використання `any`:
- Довідники та об’єднання типів: `SceneCategory` (`"intro" | "main" | "outro"`), `FilterCategory` (`"all" | SceneCategory`), `SceneStatus` (`"Готово" | "У роботі" | "Чернетка"`), `ThemeMode` (`"light" | "dark"`).
- Основна сутність: інтерфейс `Scene` (`id`, `code`, `timecode`, `durationSec`, `category`, `categoryLabel`, `shotType`, `status`, `summary`, `notes`).
- Стан фільтрів і асинхронних запитів: `SceneFilters` та розмічене об’єднання `AsyncState<T>` (`idle`, `loading`, `error`, `empty`, `success`), а також узагальнений тип `ApiResult<T>`.

## 4. Валідація зовнішніх даних та приклад помилки компілятора
- Дані з джерела завантажуються через `fetchScenes()` із типом `unknown` після `await response.json()` і проходять через функцію `parseScenesPayload()` та захисник типу `isValidScene()`[cite: 25, 26]. Тип `Scene[]` присвоюється лише після перевірки типів і значень усіх полів кожного об’єкта[cite: 26].
- **Приклад помилки, виявленої компілятором під час перенесення коду:** при зверненні до `event.target` у делегованому обробнику кліку на `#scenes-cards` компілятор TypeScript у строгому режимі не дозволив викликати `.closest()` напряму на `EventTarget | null`, поки тип не звужено через `if (!(target instanceof Element)) return;`. Це запобігло потенційній помилці виконання.

## 5. Контроль якості коду (ESLint, Prettier) та продакшн-збірка
У `package.json` налаштовано сценарії `dev`, `typecheck`, `lint`, `format`, `format:check`, `build` та `preview`. Правило `@typescript-eslint/no-explicit-any: "error"` гарантує відсутність `any` у коді проєкту, а Prettier підтримує єдине форматування.