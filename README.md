# 💳 Wallet Management System

A production-grade RESTful API for wallet and financial transaction management, built with Node.js, Express.js, TypeScript, PostgreSQL, and Prisma ORM.

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Language | TypeScript (strict mode) |
| Database | PostgreSQL |
| ORM | Prisma |
| Validation | Zod |
| Primary Keys | UUID |
| Dev Tooling | Nodemon, ts-node |

---

## 📁 Project Structure

```
src/
├── config/
│   └── env.ts                  # Zod-validated environment variables
├── database/
│   └── prisma.ts               # Singleton Prisma client
├── middlewares/
│   ├── error.middleware.ts     # Global error handler
│   ├── validate.middleware.ts  # Zod request validation factory
│   └── notFound.middleware.ts  # 404 handler
├── utils/
│   ├── errors.ts               # Custom error classes (AppError hierarchy)
│   ├── response.ts             # Standardized JSON response helpers
│   └── pagination.ts           # Pagination query parser
├── modules/
│   ├── user/                   # User CRUD module
│   ├── wallet/                 # Wallet CRUD + financial operations
│   └── transaction/            # Transaction history
├── app.ts                      # Express app factory
└── server.ts                   # HTTP server bootstrap
prisma/
├── schema.prisma               # Database schema & migrations
└── seed.ts                     # Database seed script
postman/
└── wallet-management.postman_collection.json
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js >= 18
- PostgreSQL >= 14

### 1. Clone and Install

```bash
git clone <repo-url>
cd wallet-management-system
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/wallet_db?schema=public"
```

### 3. Run Prisma Migration

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations (creates the database schema)
npm run prisma:migrate
```

### 4. Seed the Database (Optional)

```bash
npm run seed
```

The seed script creates:
- 2 users (Alice, Bob)
- 4 wallets (2 per user, one inactive)
- Sample transactions (deposits, withdrawals, a transfer)

### 5. Start the Server

```bash
# Development (with hot reload)
npm run dev

# Production
npm run build
npm start
```

---

## 🌐 API Reference

**Base URL:** `http://localhost:3000/api/v1`

### Response Format

**Success:**
```json
{
  "success": true,
  "message": "User created successfully.",
  "data": { ... }
}
```

**Paginated:**
```json
{
  "success": true,
  "message": "Transactions retrieved successfully.",
  "data": [...],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 10,
    "totalPages": 5
  }
}
```

**Error:**
```json
{
  "success": false,
  "message": "User not found.",
  "errors": { ... }
}
```

---

### 👤 Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/users` | Create a new user |
| `GET` | `/users` | List all users |
| `GET` | `/users/:id` | Get user by ID |
| `PATCH` | `/users/:id` | Update user |
| `DELETE` | `/users/:id` | Delete user (cascades) |

**Create User**
```json
POST /api/v1/users
{
  "name": "Jane Doe",
  "email": "jane@example.com"
}
```

---

### 👛 Wallets

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/wallets` | Create a wallet |
| `GET` | `/wallets` | List all wallets |
| `GET` | `/wallets/:id` | Get wallet by ID |
| `PATCH` | `/wallets/:id` | Update wallet status |
| `DELETE` | `/wallets/:id` | Delete wallet (cascades) |
| `POST` | `/wallets/:walletId/deposit` | Deposit funds |
| `POST` | `/wallets/:walletId/withdraw` | Withdraw funds |
| `POST` | `/wallets/transfer` | Transfer between wallets |
| `GET` | `/wallets/:walletId/transactions` | Wallet transaction history |

**Create Wallet**
```json
POST /api/v1/wallets
{
  "userId": "uuid-of-user"
}
```

**Deposit**
```json
POST /api/v1/wallets/:walletId/deposit
{
  "amount": 500,
  "description": "Salary deposit"
}
```

**Withdraw**
```json
POST /api/v1/wallets/:walletId/withdraw
{
  "amount": 200,
  "description": "ATM withdrawal"
}
```

**Transfer**
```json
POST /api/v1/wallets/transfer
{
  "fromWalletId": "uuid-sender",
  "toWalletId": "uuid-receiver",
  "amount": 1000,
  "description": "Payment"
}
```

---

### 📊 Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/transactions?page=1&limit=10` | All transactions (paginated) |
| `GET` | `/wallets/:walletId/transactions?page=1&limit=10` | Wallet transactions (paginated) |

---

## 🏦 Business Rules

| Rule | Detail |
|------|--------|
| Balance arithmetic | Uses `Prisma.Decimal` — no floating point |
| Transfer atomicity | Uses `prisma.$transaction([...])` — all-or-nothing |
| Insufficient funds | Returns `400 Bad Request` |
| Inactive wallet | Cannot deposit/withdraw/transfer |
| Duplicate email | Returns `409 Conflict` |
| Same-wallet transfer | Blocked at validation layer (Zod) |

---

## 🗄️ Database Schema

```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  wallets   Wallet[]
}

model Wallet {
  id           String       @id @default(uuid())
  walletNumber String       @unique
  userId       String
  balance      Decimal      @default(0) @db.Decimal(20, 8)
  status       WalletStatus @default(ACTIVE)
  user         User         @relation(...)
  transactions Transaction[]
}

model Transaction {
  id          String          @id @default(uuid())
  walletId    String
  type        TransactionType
  amount      Decimal         @db.Decimal(20, 8)
  description String?
  createdAt   DateTime        @default(now())
  wallet      Wallet          @relation(...)
}
```

---

## 🛠️ Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled production server |
| `npm run seed` | Seed database with sample data |
| `npm run typecheck` | TypeScript type check without emitting |
| `npm run prisma:generate` | Regenerate Prisma client |
| `npm run prisma:migrate` | Run DB migrations (dev) |
| `npm run prisma:migrate:prod` | Deploy migrations (production) |
| `npm run prisma:studio` | Open Prisma Studio GUI |

---

## 🔒 Error Codes

| Code | Type | When |
|------|------|------|
| `400` | Bad Request | Insufficient balance, inactive wallet |
| `404` | Not Found | User/Wallet not found |
| `409` | Conflict | Duplicate email or wallet number |
| `422` | Unprocessable | Zod validation failure |
| `500` | Server Error | Unexpected internal error |

---

## 📬 Postman Collection

Import `postman/wallet-management.postman_collection.json` into Postman.

The collection includes:
- All CRUD endpoints
- Financial operations (deposit, withdraw, transfer)
- Error cases (404, 409, 400, 422)
- Auto-capture of `userId` and `walletId` from responses via test scripts

---

## 🏗️ Architecture

This project follows a **Feature-based Modular Architecture** with the **Repository-Service-Controller** pattern:

- **Controller** — Handles HTTP (parse request → call service → send response). Zero business logic.
- **Service** — Contains all business rules, validation, and orchestration.
- **Prisma** — Acts as the data access / repository layer.
- **Middleware** — Reusable cross-cutting concerns (validation, error handling, 404).

---

## 📝 License

MIT
