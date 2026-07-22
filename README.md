# vd-backend

NestJS backend for **vd** — a real-time chat app built to practice core WebSocket patterns: chat rooms, typing indicators, and online presence.

## Stack

- [NestJS](https://nestjs.com/) 11 + [Socket.io](https://socket.io/) (`@nestjs/websockets`)
- PostgreSQL + [Prisma](https://www.prisma.io/) 7 (driver adapter: `@prisma/adapter-pg`)
- JWT auth (`@nestjs/jwt`, `passport-jwt`) + bcrypt password hashing
- Swagger docs at `/docs`

## Features

- Email/password register & login, JWT access tokens
- WebSocket gateway (`ChatGateway`) authenticated via a JWT passed in the socket handshake — no anonymous connections allowed
- Chat rooms (join/leave), messages persisted to Postgres via Prisma
- Typing indicators (`typing:start` / `typing:stop` → `typing:update`)
- Online presence tracking, multi-tab/multi-device aware (`Map<userId, Set<socketId>>`), with a full snapshot sent on connect and incremental updates after

## Setup

```bash
npm install
```

Create a `.env` file:

```
DATABASE_URL="postgresql://user:password@localhost:5432/vd"
JWT_SECRET="replace-with-a-long-random-string"
FRONTEND_URL="http://localhost:3000"
PORT=4001
```

Run migrations:

```bash
npx prisma migrate deploy
```

## Run

```bash
# development (watch mode)
npm run start:dev

# production (runs pending migrations, then starts)
npm run build
npm run start:prod
```

## Tests

```bash
npm run test
npm run test:e2e
```
