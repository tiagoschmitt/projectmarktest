# Knowledge Base API

A Node.js/TypeScript REST API for managing topics, resources, and users with hierarchical relationships and version control. Authentication is handled with JWTs; role-based decorators protect endpoints.

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
```

### Start the API

```bash
npm start
```

The server runs on `http://localhost:3000` and seeds three users:

| Role   | Email                    | Password   |
|--------|-------------------------|------------|
| Admin  | `admin@projectmark.com` | `Admin@123`|
| Editor | `editor@projectmark.com`| `Editor@123`|
| Viewer | `viewer@projectmark.com`| `Viewer@123`|

### Run Tests

```bash
npm test -- --runInBand
```

### Build TypeScript

```bash
npm run build
```

## Authentication Flow

1. Login:
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@projectmark.com","password":"Admin@123"}'
   ```
2. Use the returned JWT in the `Authorization: Bearer <token>` header for subsequent requests.

Admins can manage users; admins and editors can create/topics/resources; viewers have read-only access.
