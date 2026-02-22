# API админки (Admin API)

Полная спецификация эндпоинтов бэкенда для админ-панели ENTgo. Базовый URL: `/api/admin`. Все запросы с куками: `credentials: "include"`.

---

## 1. Авторизация

Админка имеет отдельный логин по паролю (не через `/api/auth/login`).

### POST `/api/admin/login`

- **Body:** `{ "password": string }`
- **Ответ (успех):** `{ success: true, data: { message: "Вход выполнен" } }`
- **Ответ (ошибка):** `{ success: false, error: "Неверный пароль" }` — 403
- **Куки:** при успехе выставляется httpOnly cookie `admin_session` (JWT, 24ч)

**Пароль:**
- Dev (`NODE_ENV=development`): если `ADMIN` не задан в `.env`, используется `4321`
- Prod: обязательно `ADMIN` в `.env`
- Задать пароль: `cd backend && npm run create-admin`

### POST `/api/admin/logout`

- **Ответ:** `{ success: true, data: { message: "Выход выполнен" } }`
- Очищает cookie `admin_session`

---

## 2. Статистика

### GET `/api/admin/stats`

- **Требуется:** cookie `admin_session`
- **Query:** нет
- **Ответ:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 0,
      "activeUsers": 0,
      "vipUsers": 0,
      "totalQuestions": 0,
      "totalTests": 0,
      "completedTests": 0,
      "totalRevenue": 0
    },
    "questionsBySubject": [{ "subject": "...", "code": "...", "count": 0 }],
    "userRegistrations": [{ "date": "YYYY-MM-DD", "count": 0 }],
    "revenueByDay": [{ "date": "YYYY-MM-DD", "revenue": 0 }],
    "topUsers": [{ "id": "...", "name": "...", "email": "...", "isVip": false, "completedTests": 0 }],
    "recentPurchases": [{ "id": "...", "user": "...", "type": "...", "amount": 0, "packageName": "...", "createdAt": "..." }]
  }
}
```
- **Ошибки:** 401 при отсутствии сессии, 403 при неверной сессии

---

## 3. Вопросы

### GET `/api/admin/questions`

- **Query:** `subjectId?`, `topicId?`, `type?`, `page` (default 1), `limit` (default 50), `search?`
- **Ответ:**
```json
{
  "success": true,
  "data": {
    "questions": [...],
    "pagination": { "page": 1, "limit": 50, "total": 0, "totalPages": 0 }
  }
}
```

### POST `/api/admin/questions`

- **Body (createQuestionSchema):**
```json
{
  "subjectId": "string",
  "topicId": "string (optional)",
  "text": "string (min 5)",
  "imageUrl": "string (optional)",
  "contextText": "string (optional)",
  "contextGroupId": "string (optional)",
  "readingTextId": "string (optional)",
  "type": "single|multiple|matching|context_image|context_document|reading",
  "difficulty": 1..3 (default 1),
  "points": 1 (default),
  "matchPairsCount": 2 (default),
  "isStreakQuestion": false (default),
  "variantNumber": 1..20 (optional),
  "explanation": "string (optional)",
  "options": [
    { "label": "A", "text": "...", "imageUrl": "optional", "isCorrect": true, "matchLabel": "optional", "matchWith": "optional", "order": 0 }
  ]
}
```
- **Ответ:** `{ success: true, data: { question, message } }` — 201

### GET `/api/admin/questions/:id`

- **Ответ:** `{ success: true, data: { question } }` или 404

### PUT `/api/admin/questions/:id`

- **Body:** частичное обновление (аналогично createQuestionSchema, все поля optional)
- **Ответ:** `{ success: true, data: { question, message } }`

### DELETE `/api/admin/questions`

- **Query:** `id` (string) — ID вопроса
- **Ответ:** `{ success: true, data: { message } }` или 400 при отсутствии id

### DELETE `/api/admin/questions/:id`

- **Ответ:** `{ success: true, data: { message } }` или 404

---

## 4. Темы

### GET `/api/admin/topics`

- **Query:** `subjectId?`
- **Ответ:** `{ success: true, data: { topics: [...] } }`

### POST `/api/admin/topics`

- **Body:** `{ "name": "string (min 2)", "nameKz": "optional", "subjectId": "string", "description": "optional", "order": 0 }`
- **Ответ:** `{ success: true, data: { topic, message } }` — 201

---

## 5. Варианты (combinations)

Поток: Вариант (SubjectCombination) → Тесты → Вопросы. Вариант задаёт комбинацию предметов.

### GET `/api/admin/combinations`

- **Требуется:** cookie `admin_session`
- **Query:** нет
- **Ответ:**
```json
{
  "success": true,
  "data": {
    "combinations": [
      {
        "id": "string",
        "name": "string",
        "code": "string",
        "isCreative": false,
        "maxScore": 140,
        "totalQuestions": 120,
        "timeMinutes": 240,
        "subjects": [{ "id": "string", "name": "string", "code": "string" }],
        "_count": { "tests": 0 }
      }
    ]
  }
}
```

### POST `/api/admin/combinations`

- **Body:** `{ "name": "string", "code": "string", "subjectIds": ["string"], "isCreative": false (optional), "maxScore": 140 (optional), "totalQuestions": 120 (optional), "timeMinutes": 240 (optional) }`
- **Ответ:** `{ success: true, data: { combination, message } }` — 201

### PUT `/api/admin/combinations/:id`

- **Body:** частичное обновление (name, code, subjectIds, isCreative, maxScore, totalQuestions, timeMinutes)
- **Ответ:** `{ success: true, data: { combination, message } }`

### DELETE `/api/admin/combinations/:id`

- **Ответ:** `{ success: true, data: { message } }` или 400, если у варианта есть тесты

---

## 6. Тесты

Тест привязан к варианту (combinationId). Цена задаётся при создании/редактировании теста.

### GET `/api/admin/tests`

- **Требуется:** cookie `admin_session`
- **Query:** `combinationId?`, `page` (default 1), `limit` (default 50)
- **Ответ:**
```json
{
  "success": true,
  "data": {
    "tests": [
      {
        "id": "string",
        "title": "string",
        "description": "string | null",
        "combinationId": "string",
        "combination": { "id": "string", "name": "string", "code": "string" },
        "totalQuestions": 120,
        "timeMinutes": 240,
        "maxScore": 140,
        "price": 0,
        "isPublished": false,
        "_count": { "questions": 0 }
      }
    ],
    "pagination": { "page": 1, "limit": 50, "total": 0, "totalPages": 0 }
  }
}
```

### POST `/api/admin/tests`

- **Body:** `{ "combinationId": "string", "title": "string", "description": "string (optional)", "totalQuestions": 120 (optional), "timeMinutes": 240 (optional), "maxScore": 140 (optional), "price": 0 (optional), "isPublished": false (optional), "variantsCount": 20 (optional) }`
- **Ответ:** `{ success: true, data: { test, message } }` — 201

### PUT `/api/admin/tests/:id`

- **Body:** частичное обновление (title, description, totalQuestions, timeMinutes, maxScore, price, isPublished)
- **Ответ:** `{ success: true, data: { test, message } }`

### DELETE `/api/admin/tests/:id`

- **Ответ:** `{ success: true, data: { message } }` или 404

### POST `/api/admin/tests/:id/questions`

- **Body:** `{ "questionIds": ["string"] }` — привязка вопросов к тесту (создаёт/обновляет TestQuestion)
- **Ответ:** `{ success: true, data: { message } }`

### DELETE `/api/admin/tests/:id/questions/:questionId`

- **Ответ:** `{ success: true, data: { message } }` — отвязка вопроса от теста

---

## 7. Загрузка изображений (admin upload)

Для вставки картинок в Markdown (вопросы, объяснения). Используется при Ctrl+V в MD-редакторе.

### POST `/api/admin/upload`

- **Требуется:** cookie `admin_session`
- **Content-Type:** `multipart/form-data`
- **Body:** `file` (файл изображения), `category` (optional, default `question_image`) — папка в `public/uploads/<category>/`
- **Ответ (успех):**
```json
{
  "success": true,
  "data": {
    "file": {
      "id": "string",
      "fileName": "string",
      "fileUrl": "/uploads/question_image/xxx.jpg",
      "fileType": "image/jpeg",
      "fileSize": 12345
    },
    "message": "Файл успешно загружен"
  }
}
```
- **Вставка в Markdown:** `![image](<fileUrl>)` — фронт вставляет `fileUrl` в позицию курсора после загрузки.

---

## 8. Пользователи

### GET `/api/admin/users`

- **Query:** `page` (default 1), `limit` (default 50), `search?`, `role?`, `isVip?` (true|false)
- **Ответ:**
```json
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": { "page": 1, "limit": 50, "total": 0, "totalPages": 0 }
  }
}
```

### PUT `/api/admin/users`

- **Body:** `{ "userId": "string", "role": "user|admin|moderator" (optional), "isActive": boolean (optional), "isVip": boolean (optional), "vipExpiresAt": "ISO datetime" | null (optional), "balanceDelta": number (optional) }`
- **balanceDelta:** положительное — пополнение, отрицательное — списание. Реализовано.
- **Ответ:** `{ success: true, data: { user, message } }`

---

## 9. Баланс и платежи

- **Пополнение:** `POST /api/payments/init` с `{ type: "balance_topup", amount: number }` — редирект на Kaspi. После успешной оплаты webhook начисляет `user.balance += amount`.
- **Оплата с баланса:** при `type: "bundle"` или `type: "vip"` если `user.balance >= amount` — списание и активация без Kaspi.
- **Тесты:** `POST /api/purchases` с `type: "test"` — списание с баланса при достаточном количестве средств.

## 10. TODO для бэкенда

1. **2FA (TOTP):**
   - `POST /api/admin/2fa/setup` — вернуть secret и QR-ссылку
   - `POST /api/admin/2fa/verify` — принять код, включить 2FA
   - `POST /api/admin/2fa/disable` — отключить 2FA
   - При логине: если 2FA включён — запрашивать TOTP-код после пароля.
3. **Роли many-to-many** — при необходимости несколько ролей на пользователя.

---

## 11. Общие ошибки

- **401** — `{ success: false, error: "Необходима авторизация" }`
- **403** — `{ success: false, error: "Доступ запрещен" }`
- **500** — `{ success: false, error: "..." }`
