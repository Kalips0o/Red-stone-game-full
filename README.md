<h1 align="center"><a href="https://red-stone-game-full.vercel.app">Red Stone</a></h1>

Карточная дуэль в духе Hearthstone: кампания, арена и стол с друзьями. Клиент — React PWA, сервер — NestJS и PostgreSQL.

Играть: [red-stone-game-full.vercel.app](https://red-stone-game-full.vercel.app)

## Что умеет

- **Кампания** из десяти ступеней и тренировка без последствий
- **Онлайн** — случайный соперник на арене
- **Друзья** — личный стол по ссылке или коду, без регистрации у гостя
- **Герой на аккаунте** — выбирается один раз и развивается
- **Лавка реликвий** за осколки Камня
- **Настройки** — имя, почта, пароль, язык (RU/EN), звук и музыка
- **Гость** — можно сесть за стол сразу, потом привязать почту

## Стек

- React, TypeScript, Vite, Zustand, Framer Motion, Sass
- PWA (`vite-plugin-pwa`)
- NestJS, Prisma, PostgreSQL, Socket.IO

## Локальный запуск

Нужны Node.js, npm и Docker.

```bash
git clone https://github.com/Kalips0o/Red-stone-game-full.git
cd Red-stone-game-full
npm install
npm --prefix server install
```

Скопируй `server/.env.example` в `server/.env`, затем:

```bash
docker compose up -d
cd server
npx prisma migrate deploy
cd ..
```

Два терминала:

```bash
npm run dev:server
npm run dev
```

Клиент: [http://localhost:5173](http://localhost:5173)  
API: [http://localhost:3000](http://localhost:3000)

Для онлайн-комнат в проде задай `VITE_API_URL` на адрес API (см. корневой `.env.example`).

<br>

<p align="center">
  <img src="Print1.jpg" alt="Лобби Red Stone"/>
  <br><br>
  <img src="Print2.jpg" alt="Бой Red Stone"/>
</p>
