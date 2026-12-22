# AI Task Manager

Система управления задачами с автоматическим анализом текста задач: при создании задачи Python-сервис определяет приоритет и категорию на основе ключевых слов.

## Стек

- **Backend:** Node.js, Express, PostgreSQL, JWT
- **Frontend:** React (Vite), React Router, Axios
- **AI-сервис:** Python 3, FastAPI
- **БД:** PostgreSQL 16
- **Инфраструктура:** Docker Compose

## Структура проекта

    task-manager/
    ├── backend/           Node.js API (Express + pg)
    │   └── src/
    │       ├── config/        подключение к БД, JWT
    │       ├── controllers/   логика авторизации и задач
    │       ├── db/            SQL-схема
    │       ├── middleware/    проверка JWT
    │       ├── routes/        роуты /auth и /tasks
    │       └── services/      клиент к Python-сервису
    ├── frontend/          React-приложение (Vite)
    │   └── src/
    │       ├── api/           axios-клиент
    │       ├── context/       контекст авторизации
    │       ├── pages/         Login, Register, Tasks
    │       └── components/
    ├── python-service/    FastAPI-сервис анализа текста
    │   ├── main.py
    │   └── analyzer.py
    ├── docker-compose.yml PostgreSQL
    └── README.md

## Требования

- Node.js 20+
- Python 3.10+
- Docker + Docker Compose

## Запуск

### 1. База данных

Из корня репозитория:

    docker compose up -d

Проверить:

    docker compose ps
    docker compose exec db psql -U taskuser -d taskdb -c "\dt"

Должны быть таблицы `users` и `tasks`.

### 2. Python-сервис (порт 8000)

    cd python-service
    python3 -m venv .venv
    source .venv/bin/activate
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000

Проверка:

    curl http://localhost:8000/health
    curl -X POST http://localhost:8000/analyze \
      -H "Content-Type: application/json" \
      -d '{"text":"Подготовить презентацию для клиента до пятницы"}'

Ожидаемый ответ: `{"priority":"high","category":"business"}`.

### 3. Backend (порт 3001)

В отдельном терминале:

    cd backend
    cp .env.example .env
    npm install
    npm run dev

Проверка:

    curl http://localhost:3001/health

Ожидаемый ответ: `{"status":"ok","db":"connected"}`.

### 4. Frontend (порт 5173)

В отдельном терминале:

    cd frontend
    npm install
    npm run dev

Открыть в браузере: `http://localhost:5173`.

> Vite проксирует запросы `/api/*` на `http://127.0.0.1:3001`.

## API

### Авторизация

| Метод | Путь | Описание |
|-------|------|----------|
| POST | `/auth/register` | Регистрация (`email`, `password`) |
| POST | `/auth/login` | Вход (`email`, `password`) |

Оба возвращают `{ user, token }`. Токен — JWT, передаётся в заголовке `Authorization: Bearer <token>`.

### Задачи (требуют JWT)

| Метод | Путь | Описание |
|-------|------|----------|
| GET | `/tasks` | Список задач текущего пользователя |
| POST | `/tasks` | Создать задачу (`title`, `description`) |
| PUT | `/tasks/:id` | Изменить статус (`new` / `in_progress` / `done`) |
| DELETE | `/tasks/:id` | Удалить задачу |

При создании задачи backend отправляет текст в Python-сервис (`POST /analyze`) и сохраняет полученные `priority` и `category`. Если Python-сервис недоступен, используются значения по умолчанию (`medium`, `general`).

## Переменные окружения

`backend/.env` (пример — в `backend/.env.example`):

    PORT=3001
    DB_HOST=localhost
    DB_PORT=5432
    DB_USER=taskuser
    DB_PASSWORD=taskpass
    DB_NAME=taskdb
    JWT_SECRET=change_me_in_production
    JWT_EXPIRES_IN=7d
    PYTHON_SERVICE_URL=http://localhost:8000

## Безопасность

- Пароли хранятся в виде bcrypt-хешей.
- Доступ к задачам ограничен владельцем (`user_id`).
- Все `/tasks` защищены JWT-middleware.
