# RSS

Simple RSS reader.

![build client workflow](https://github.com/sergeylenkov/RSS/actions/workflows/github-actions.yml/badge.svg)

![RSS](Screenshot.png)
![RSS](Screenshot2.png)
![RSS](Screenshot3.png)

## Возможности

- ленты с группировкой по источникам;
- вкладки «Свежее», «Все», «Прочитанное» и «Избранное»;
- отметки о прочтении и просмотре, избранное;
- настройка срока хранения постов;
- тёмная тема и режим сетки.

## Стек

- **client** — React 19, Redux Toolkit, TypeScript, webpack;
- **server** — Node.js, Express 5, TypeScript, SQLite (`sqlite3`, `rss-parser`);
- **Docker** — multi-stage сборка, nginx для клиента.

## Требования

- Node.js 24 (как в CI и Docker). Минимум по `engines`: сервер — 20.17, клиент — 22.15;
- npm;
- SQLite CLI — опционально, для ручной работы с базой;
- Docker и Docker Compose — для запуска в контейнерах.

## База данных

При старте сервер сам создаёт файл `server/db/database.sqlite` и таблицы, если их
ещё нет. Используется схема из [`server/db/schema.sql`](server/db/schema.sql), все
запросы в ней идут с `CREATE TABLE IF NOT EXISTS`, поэтому существующая база и
данные не изменяются.

При необходимости схему можно применить вручную:

```bash
sqlite3 server/db/database.sqlite ".read server/db/schema.sql"
```

Файл `database.sqlite` в git не хранится.

## Запуск в Docker

При первом запуске база и таблицы создадутся автоматически.

```bash
docker compose up --build
```

После старта:

- клиент — http://localhost:9001;
- API — http://localhost:9000.

Остановить:

```bash
docker compose down
```

Пересобрать после изменений в коде:

```bash
docker compose up --build
```

Смотреть логи:

```bash
docker compose logs -f
```

Как устроено:

- `server` собирается в два этапа: TypeScript компилируется в `dist/`, dev-зависимости
  удаляются, в runtime-образ попадают только `dist/` и production-пакеты;
- `client` собирается через `npm run build:prod` с `API_URL=/`, после чего nginx
  раздаёт статику и проксирует `/feeds` и `/entries` в контейнер `server:9000`;
- база SQLite хранится в `./server/db` и подключена к контейнеру как volume, поэтому
  данные переживают перезапуск.

## Локальная разработка

### Сервер

```bash
cd server
npm ci
npm start
```

Сервер запускается через `tsx` на http://localhost:9000, база — `db/database.sqlite`.
Для перезапуска при изменении файлов и подробных логов:

```bash
npm run debug
```

### Клиент

```bash
cd client
npm ci
npm start
```

Webpack dev server открывается на http://localhost:9090. По умолчанию клиент
обращается к API напрямую — `http://localhost:9000/`.

Сначала запустите сервер, затем клиент, и откройте http://localhost:9090.

### Переменные окружения

| Переменная | Где используется | Назначение |
| --- | --- | --- |
| `RSS_PORT` | server | Порт API (в `npm start` — 9000) |
| `RSS_DB` | server | Путь к файлу SQLite (по умолчанию `db/database.sqlite`) |
| `RSS_DEBUG` | server | Включает подробные логи |
| `API_URL` | client | Базовый URL API при сборке; в Docker — `/` |

## Сборка

Сервер:

```bash
cd server
npm run build
```

Результат — `server/dist/`, запуск: `node dist/index.js --p=9000 --db=db/database.sqlite`.

Клиент:

```bash
cd client
npm run build:prod
```

Результат — `client/build/`.

## Тесты и проверки

Сервер:

```bash
cd server
npm run typecheck
npm test
```

Клиент:

```bash
cd client
npm test
npm run lint
npm run lint:styles
```

Те же проверки выполняются в GitHub Actions при push и pull request.

## Структура проекта

```text
client/            React-приложение и webpack-конфиги
server/            Express API, модели и SQLite
server/db/         Схема и локальная база данных
docker-compose.yml Запуск клиента и сервера в контейнерах
```
