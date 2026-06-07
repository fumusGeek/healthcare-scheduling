```mermaid
flowchart LR
  user[User / Client]

  authService[Auth Service<br/>NestJS GraphQL<br/>Port 3001]
  scheduleService[Schedule Service<br/>NestJS GraphQL<br/>Port 3002]

  authDb[(Auth Database<br/>PostgreSQL)]
  scheduleDb[(Schedule Database<br/>PostgreSQL)]

  user -->|Register / Login| authService
  user -->|Handle Customer, Doctor, Schedule<br/>Bearer Token| scheduleService

  authService -->|Prisma| authDb
  scheduleService -->|Prisma| scheduleDb

  scheduleService -->|JWT Validation| authService
```
