# Healthcare Scheduling System

---

# Architecture

Architecture diagrams are available in [docs/architecture.md](docs/architecture.md).

---

Authorization header format:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

# Environment Variables

## Root .env

```env
AUTH_DB_USER=auth_user
AUTH_DB_PASSWORD=auth_password
AUTH_DB_NAME=auth_db
AUTH_DB_PORT=15433

SCHEDULE_DB_USER=schedule_user
SCHEDULE_DB_PASSWORD=schedule_password
SCHEDULE_DB_NAME=schedule_db
SCHEDULE_DB_PORT=15434

JWT_SECRET=agendia
JWT_EXPIRES_IN=7d
```

---

# Running the Application

## Clone Repository

```bash
git clone <repository-url>
cd healthcare-scheduling
```

## Start All Services

```bash
docker compose up --build
```

Services:

| Service          | URL                           |
| ---------------- | ----------------------------- |
| Auth Service     | http://localhost:3001/graphql |
| Schedule Service | http://localhost:3002/graphql |

---

# Database Migration

If migrations need to be executed manually:

## Auth Service

```bash
docker compose exec auth-service npx prisma migrate deploy
```

## Schedule Service

```bash
docker compose exec schedule-service npx prisma migrate deploy
```

---

# GraphQL Examples

## Register

```graphql
mutation Register {
  register(input: { email: "user@example.com", password: "password123" }) {
    accessToken
    user {
      id
      email
    }
  }
}
```

---

## Login

```graphql
mutation Login {
  login(input: { email: "user@example.com", password: "password123" }) {
    accessToken
  }
}
```

---

## Create Customer

```graphql
mutation CreateCustomer {
  createCustomer(input: { name: "John Doe", email: "john@example.com" }) {
    id
    name
    email
  }
}
```

---

## Create Doctor

```graphql
mutation CreateDoctor {
  createDoctor(input: { name: "Dr. Smith" }) {
    id
    name
  }
}
```

---

## Create Schedule

```graphql
mutation CreateSchedule {
  createSchedule(
    input: {
      objective: "General Consultation"
      customerId: "CUSTOMER_ID"
      doctorId: "DOCTOR_ID"
      scheduledAt: "2026-08-10T09:00:00.000Z"
    }
  ) {
    id
    objective
    scheduledAt
  }
}
```

---

## List Customers

```graphql
query Customers {
  customers(page: 1, limit: 10) {
    id
    name
    email
  }
}
```

---

## List Doctors

```graphql
query Doctors {
  doctors(page: 1, limit: 10) {
    id
    name
  }
}
```

---

## List Schedules

```graphql
query Schedules {
  schedules(page: 1, limit: 10) {
    id
    objective
    customerId
    doctorId
    scheduledAt
  }
}
```

---

# API Endpoints

| Service          | Endpoint                      |
| ---------------- | ----------------------------- |
| Auth Service     | http://localhost:3001/graphql |
| Schedule Service | http://localhost:3002/graphql |

---

# Author

Hanif
