# Amaq — Backend

Express REST API server for the Amaq math learning platform.

---

## Overview

This is the backend for Amaq, a full-stack math learning platform for grades 5–8. It exposes a REST API consumed by the React frontend. It handles user authentication, lesson and quiz management, quiz attempt scoring, avatar customization, and the star economy.

---

## Technologies

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js | Web framework and routing |
| PostgreSQL | Relational database |
| `pg` (node-postgres) | PostgreSQL client — `pg.Client` only |
| `cors` | Cross-origin resource sharing |
| `dotenv` | Environment variable loading |
| `morgan` | HTTP request logging |
| `nodemon` | Development auto-restart |

---

## Getting Started (Local)

### Prerequisites
- Node.js v18 or higher
- PostgreSQL installed and running locally

### 1. Clone the repository
```bash
git clone <your-backend-repo-url>
cd amaq-server
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.sample .env
```
Open `.env` and fill in your values:
```
PORT=8080
DATABASE_URL=postgresql://your_username:your_password@localhost:5432/amaq_db
```

### 4. Create the database and run the schema
In psql or pgAdmin, create the database first:
```sql
CREATE DATABASE amaq_db;
```
Then run the schema file to create all tables:
```bash
psql -U your_username -d amaq_db -f schema.sql
```

### 5. Start the development server
```bash
npm run dev
```

The server connects to PostgreSQL first, then starts at `http://localhost:8080`.

---

## Project Structure

```
amaq-server/
├── server.js           # Entry point — middleware, routes, DB connect
├── db.js               # pg.Client instance, imported by all route files
├── schema.sql          # SQL to create all database tables — run this once
├── .env                # Secret config — NOT committed to Git
├── .env.sample         # Template — committed to Git
├── .gitignore
├── package.json
├── routes/
│   ├── auth.js         # POST /api/auth/login  |  POST /api/auth/signup
│   ├── users.js        # GET /api/users  |  GET/PUT/DELETE /api/users/:id
│   ├── lessons.js      # CRUD /api/lessons  |  GET /api/lessons/:id
│   ├── quizzes.js      # CRUD /api/quizzes  |  GET /api/quizzes/:id (with questions)
│   ├── attempts.js     # POST /api/attempts  |  GET /api/attempts/:studentId
│   └── profile.js      # GET/PUT /api/profile/:id  |  POST /api/profile/buy
└── middleware/
    └── adminAuth.js    # Checks x-role header — blocks non-teachers (403)
```

---

## API Endpoints

All endpoints are prefixed with `/api`.

Protected routes require the request header: `x-role: teacher`

---

### Auth — `/api/auth`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Log in with email and password | None |
| POST | `/api/auth/signup` | Register a new user | None |

**POST /api/auth/login**
```json
// Request
{ "email": "student@example.com", "password": "123456" }

// Success 200
{ "user": { "id": 1, "email": "...", "role": "student", "grade": 6, "stars": 24 } }

// Error 401
{ "message": "Invalid credentials" }
```

**POST /api/auth/signup**
```json
// Request
{ "email": "...", "password": "123456", "role": "student", "firstName": "Lara", "lastName": "Z", "grade": 6 }

// Success 201
{ "user": { ...user object } }
```

---

### Users — `/api/users`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/users` | Get all users | Teacher only |
| GET | `/api/users/:id` | Get one user | None |
| PUT | `/api/users/:id` | Update stars, avatar, or username | None |
| DELETE | `/api/users/:id` | Delete a user | Teacher only |

---

### Lessons — `/api/lessons`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/lessons` | Get all lessons (filter with `?grade=6`) | None |
| GET | `/api/lessons/:id` | Get one lesson with its quiz ID | None |
| POST | `/api/lessons` | Create a lesson | Teacher only |
| PUT | `/api/lessons/:id` | Update a lesson | Teacher only |
| DELETE | `/api/lessons/:id` | Delete a lesson | Teacher only |

---

### Quizzes — `/api/quizzes`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/quizzes` | Get all quizzes (filter with `?grade=6`) | None |
| GET | `/api/quizzes/:id` | Get one quiz with all questions | None |
| POST | `/api/quizzes` | Create a quiz with questions | Teacher only |
| PUT | `/api/quizzes/:id` | Update quiz — replaces all questions | Teacher only |
| DELETE | `/api/quizzes/:id` | Delete quiz and all its questions | Teacher only |

**GET /api/quizzes/:id**
```json
{
  "id": 1,
  "title": "Fractions Quiz #1",
  "grade": 6,
  "stars_reward": 5,
  "questions": [
    {
      "id": 1,
      "question_text": "What is 1/2 + 1/4?",
      "option_a": "1/2", "option_b": "3/4", "option_c": "1", "option_d": "2/3",
      "correct_option": "b"
    }
  ]
}
```

---

### Attempts — `/api/attempts`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/attempts` | Submit a quiz attempt and award stars | None |
| GET | `/api/attempts/:studentId` | Get all attempts for a student | None |

**POST /api/attempts**
```json
// Request
{ "student_id": 5, "quiz_id": 2, "score": 4, "total_questions": 5 }

// Success 201
{
  "attempt": { "id": 12, "score": 4, "stars_earned": 4, "attempted_at": "..." },
  "user": { "id": 5, "stars": 28, ... }
}
```
Stars awarded = `score` (1 star per correct answer). User's star total is updated in the same request.

---

### Profile — `/api/profile`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/profile/:id` | Get a user's profile | None |
| PUT | `/api/profile/:id` | Save avatar configuration | None |
| POST | `/api/profile/buy` | Purchase an avatar item (deducts stars) | None |

---

## Notes

- Passwords are stored and compared as plaintext (educational environment — not for production)
- No JWT or sessions — the frontend stores the returned user object in `localStorage`
- Teacher-protected routes check for `x-role: teacher` in the request header
- The server does not start until the PostgreSQL connection is established
