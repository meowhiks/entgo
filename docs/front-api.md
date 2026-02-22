# API фронтенда (Frontend API)

Документ описывает эндпоинты бэкенда, которые использует фронтенд Next.js. Базовый URL API: `/api` (проксируется на бэкенд, см. `next.config.ts`). Все запросы с куками: `credentials: "include"`.

---

## Авторизация

### POST `/api/auth/login`
- **Body:** `{ "email": string, "password": string }`
- **Ответ:** `{ success: true, data: { user: User, token?: string } }` или `{ success: false, error: string }`
- **Куки:** при успехе выставляется httpOnly cookie с сессией.

### POST `/api/auth/register`
- **Body:** `{ "name": string, "email": string, "password": string }`
- **Ответ:** `{ success: true, data: { user: User } }` или `{ success: false, error: string }`

### POST `/api/auth/logout`
- **Ответ:** `{ success: true }` — сессия инвалидируется.

### GET `/api/auth/me`
- **Ответ:** `{ success: true, data: { user: User } }` или 401.
- **User:** `id`, `email`, `name`, `avatar`, `isVip`, `vipExpiresAt`, `balance?`, `createdAt`, `selectedCombination?`, `streak?`.

---

## Пользователь (профиль и настройки)

### GET `/api/users/me`
- **Ответ:** `{ success: true, data: { user: User, stats: { testsCompleted, averageScore, bestScore } } }`
- Расширенные данные пользователя и статистика тестов.

### PATCH `/api/users/me`
- **Body:** частичное обновление:
  - `name?: string` (мин. 2 символа) — имя (на фронте можно разбить на имя/фамилию и склеить).
  - `avatar?: string`
  - `selectedCombinationId?: string | null`
  - `currentPassword?: string` — обязательно при смене пароля.
  - `newPassword?: string` (мин. 8 символов) — новый пароль.
- **Ответ:** `{ success: true, data: { user: User, message: string } }` или `{ success: false, error: string }`
- **Примечание для бэка:** желательно добавить смену email (например `email?: string` с проверкой текущего пароля и отправкой кода/ссылки подтверждения) и объект настроек уведомлений (см. раздел «Задачи для бэка»).

---

## Аналитика

### GET `/api/analytics`
- **Ответ:** `{ success: true, data: AnalyticsData }` или 401/500.
- **AnalyticsData:**
  - `overall`: `{ totalTests, averageScore, averagePercentage, totalTimeMinutes, bestScore }`
  - `bySubject`: массив `{ id, name, totalQuestions, correctAnswers, totalScore, maxScore, percentage }`
  - `byTopic`: массив (для VIP) `{ id, name, subjectName, totalQuestions, correctAnswers, percentage }`
  - `byType`: массив `{ type, typeName, total, correct, percentage }` (типы: single, multiple, matching, context)
  - `recentTests`: массив `{ id, testTitle, score, maxScore, percentage, completedAt, timeSpentMinutes }`
  - `weakTopics`: массив слабых тем (VIP)
  - `recommendations`: массив строк (VIP)
  - `isVip`: boolean

### GET `/api/analytics/detailed?attemptId=...`
- **Ответ:** детальная аналитика по одной попытке: разбивка по предметам/темам/типам, список ошибок, рекомендации, возможность скачать PDF (VIP). Используется для страницы результата теста.

---

## Тесты

### GET `/api/tests`
- **Query:** `limit?`, `combinationId?` и др. (по реализации бэка).
- **Ответ:** `{ success: true, data: { tests: Test[] } }`
- **Test:** `id`, `title`, `description`, `totalQuestions`, `timeMinutes`, `maxScore`, `price`, `isFree`, `isPurchased`, `rating`, `reviewCount`, `combination?`.

### POST `/api/purchases`
- **Body:** `{ "testId": string, "type": "test" }`
- **Ответ:** `{ success: true }` или `{ success: false, error: string }`

---

## Streak

### GET `/api/streak`
- **Ответ:** `{ success: true, data: { streak: { current, max, level }, today: { completed, questionsAnswered, maxQuestions }, isVip } }`

### GET `/api/streak/questions`
- **Ответ:** вопросы для ежедневного streak-задания.

### POST `/api/streak/complete`
- **Body:** ответы на streak-вопросы (формат по бэку).
- **Ответ:** обновлённый streak и статус дня.

---

## Рейтинг

### GET `/api/leaderboard?type=overall|monthly|weekly&limit=10`
- **Ответ:** `{ success: true, data: { leaderboard: LeaderboardUser[], currentUser?: LeaderboardUser } }`
- **LeaderboardUser:** `rank`, `userId`, `name`, `avatar`, `score`, `testsCompleted`, `streak`.

---

## Прочее

- **Платежи:** `POST /api/payments/init` — `type: "bundle"|"vip"` + `packageId` или `type: "balance_topup"` + `amount`. При достаточном балансе — оплата с баланса. Иначе — редирект на Kaspi.
- **Отчёты PDF:** генерация/скачивание после теста (VIP), см. бэкенд reports.

---

## Задачи для бэкенда (кратко)

1. **Аналитика** — уже реализована: `GET /api/analytics`, `GET /api/analytics/detailed`. Фронт использует.
2. **Профиль пользователя (PATCH /api/users/me):**
   - Добавить смену email: поле `email?: string` + проверка текущего пароля и отправка письма с подтверждением (код или ссылка).
   - Добавить сохранение настроек уведомлений (например объект `notificationPreferences` в БД или отдельная таблица): рассылка о напоминаниях streak, о завершении теста, о истечении VIP и т.д. Фронт будет отправлять их в PATCH (например `notificationPreferences?: { emailReminders?: boolean, streakReminders?: boolean, ... }`).
3. **Имя/фамилия:** фронт может передавать одно поле `name` (склейка «Имя Фамилия»). При необходимости на бэке можно добавить отдельные поля `firstName`, `lastName` и отдавать их в `GET /api/users/me` и `GET /api/auth/me`.
4. **Безопасность:** смена пароля уже есть (currentPassword + newPassword в PATCH /me). При добавлении смены email — та же проверка текущего пароля и лимиты на частоту запросов.

После реализации пунктов 2–3 фронт можно доработать под новые поля (email change flow, отдельные имя/фамилия, сохранение переключателей уведомлений через PATCH).

---

## Админка

См. **[docs/front-admin.md](docs/front-admin.md)** — полная спецификация API админки (авторизация, stats, questions, topics, users, TODO для бэкенда).
