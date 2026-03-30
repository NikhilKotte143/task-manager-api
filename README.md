# Task Manager API

A full-stack REST API with JWT authentication, RBAC, and CRUD operations built with Express.js + PostgreSQL + React.

## Tech Stack
- **Backend**: Node.js, Express.js, PostgreSQL, JWT, bcryptjs, Joi, Swagger
- **Frontend**: React.js, Axios, React Router

## Setup Instructions

### 1. Clone and install
```bash
git clone <your-repo-url>
cd task-manager-api
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment
Create `backend/.env` (see `.env.example`):
```
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=taskmanager
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
```

### 3. Set up database
```bash
psql -U postgres -f backend/schema.sql
```

### 4. Run servers
```bash
# Backend
cd backend && npm run dev

# Frontend (new terminal)
cd frontend && npm start
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/v1/auth/register | No | Register user |
| POST | /api/v1/auth/login | No | Login, get token |
| GET | /api/v1/auth/me | Yes | Current user |
| POST | /api/v1/tasks | Yes | Create task |
| GET | /api/v1/tasks | Yes | Get all tasks |
| GET | /api/v1/tasks/:id | Yes | Get single task |
| PUT | /api/v1/tasks/:id | Yes | Update task |
| DELETE | /api/v1/tasks/:id | Yes | Delete task |

**Swagger Docs**: http://localhost:5000/api-docs

## Authentication Flow
1. User registers → password hashed with bcrypt (12 rounds)
2. User logs in → server verifies credentials
3. JWT issued with user `id`, `email`, `role`, expires in 1h
4. Client sends `Authorization: Bearer <token>` on every request
5. Middleware decodes and verifies token; 401 if invalid/expired

## Database Schema
- `users`: id (UUID), name, email, password (hashed), role (user/admin), timestamps
- `tasks`: id (UUID), title, description, status, priority, user_id (FK), timestamps

## Scalability Notes
- **Horizontal scaling**: Stateless JWT auth allows multiple server instances behind a load balancer (NGINX/AWS ALB)
- **Caching**: Redis can cache frequent `GET /tasks` responses, reducing DB load
- **Database indexing**: Indexes on `tasks.user_id` and `users.email` for fast lookups
- **Microservices**: Auth service and Tasks service can be split into independent deployables
- **Rate limiting**: Implemented via express-rate-limit (100 req/15 min per IP)