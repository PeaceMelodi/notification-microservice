<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="80" alt="NestJS Logo" /></a>
</p>

<h1 align="center">Real-Time Notification Service</h1>

<p align="center">
  A production-ready microservice for delivering real-time notifications — built with NestJS, Bull queues, Socket.IO, PostgreSQL, and Docker.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-v11-E0234E?style=flat-square&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/PostgreSQL-Neon-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Redis-Upstash-DC382D?style=flat-square&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/Socket.IO-4.8-010101?style=flat-square&logo=socket.io&logoColor=white" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/tests-20%20passing-2ea44f?style=flat-square" alt="Tests" />
</p>

<p align="center">
  <img src="https://skillicons.dev/icons?i=nestjs,typescript,postgres,redis,docker,nodejs" alt="Tech Stack Icons" />
</p>

---

## Overview

This service handles the full lifecycle of user notifications from creation through an asynchronous job queue, to real-time delivery via WebSocket, to persistent storage in PostgreSQL. The entire system is containerized with Docker, making it consistent and deployable across any environment without manual server configuration. It is built to handle high-traffic scenarios without system overload by processing notifications through a Bull queue backed by Redis.

---

## Architecture

```
Client
  │
  ├── REST API (HTTP)
  │     └── POST /notifications
  │           └── Bull Queue (Redis)
  │                 └── Queue Processor
  │                       ├── Save to PostgreSQL
  │                       └── Emit via Socket.IO
  │
  └── WebSocket (Socket.IO)
        └── Real-time notification delivery
```

---

## Features

- **Real-time delivery** via Socket.IO with room-based user isolation
- **Async queue processing** using Bull + Redis — prevents system overload under high traffic
- **Event-driven notifications** with predefined event types and auto-generated messages
- **Full CRUD** — create, read, mark as read, delete notifications
- **Filtering** — filter notifications by read status or event type
- **Unread count** endpoint for badge indicators
- **Unit tested** — 20 tests across service, controller, and gateway
- **Dockerized** — the entire service runs in containers, deployable anywhere with a single command

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | NestJS v11 |
| Language | TypeScript 5.7 |
| Database | PostgreSQL (Neon) |
| ORM | TypeORM |
| Queue | Bull + Redis (Upstash) |
| Real-time | Socket.IO |
| Testing | Jest |
| Container | Docker |

---

## Getting Started

### Prerequisites

- Node.js v20+
- Docker Desktop
- A [Neon](https://neon.tech) PostgreSQL database
- An [Upstash](https://upstash.com) Redis instance

### Environment Variables

Create a `.env` file in the root of the project:

```env
DATABASE_URL=your_neon_postgresql_connection_string
REDIS_URL=rediss://default:your_password@your_endpoint.upstash.io:6379
PORT=3000
```

### Running Locally

```bash
# Install dependencies
npm install

# Development mode (with hot reload)
npm run start:dev
```

### Running with Docker

```bash
# Build and start all containers
docker compose up --build

# Start in background
docker compose up -d

# Stop all containers
docker compose down
```

---

## API Reference

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/notifications` | Queue a new notification |
| `GET` | `/notifications/:userId` | Get all notifications for a user |
| `GET` | `/notifications/:userId?isRead=false` | Filter by read status |
| `GET` | `/notifications/:userId?type=order_placed` | Filter by event type |
| `GET` | `/notifications/:userId/unread/count` | Get unread notification count |
| `PATCH` | `/notifications/:id/read` | Mark a notification as read |
| `DELETE` | `/notifications/:id` | Delete a notification |

### Create Notification — Request Body

```json
{
  "userId": "user-123",
  "type": "order_placed"
}
```

### Event Types

| Type | Title | Message |
|---|---|---|
| `order_placed` | Order Placed | Your order has been placed successfully. |
| `payment_received` | Payment Received | Your payment has been received successfully. |
| `new_message` | New Message | You have received a new message. |
| `system_alert` | System Alert | There is an important system update for you. |

---

## WebSocket

Connect to the WebSocket server and join a room to receive real-time notifications:

```javascript
const socket = io('http://localhost:3000');

// Join your user room
socket.emit('join', 'user-123');

// Listen for incoming notifications
socket.on('notification', (data) => {
  console.log(data);
});
```

---

## Testing

```bash
# Run all unit tests
npm run test

# Run tests with coverage report
npm run test:cov
```

**Current test coverage: 20 tests passing across 4 test suites.**

---

## Project Structure

```
src/
├── main.ts
├── app.module.ts
└── notification/
    ├── notification.module.ts
    ├── notification.controller.ts
    ├── notification.service.ts
    ├── notification.gateway.ts
    ├── notification.processor.ts
    ├── notification.entity.ts
    └── notification-event.enum.ts
```

---

## Author

**Peace Melodi**

[![GitHub](https://img.shields.io/badge/GitHub-PeaceMelodi-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/PeaceMelodi)

---

## License

MIT