# JoinEazy Campus

A web-based assignment and group management system designed to simplify assignment allocation, student group management, and submission tracking.

## Features

### Student
- Register and log in securely.
- Create and manage student groups.
- Add students to groups using their email or student ID.
- View assignments allocated to their groups.
- Access assignment resources through OneDrive links.
- Confirm assignment submissions.
- Track assignment and submission progress through the student dashboard.

### Admin
- Secure admin login and role-based access.
- Create and edit assignments.
- Allocate assignments to groups.
- View dashboard statistics.
- Monitor group-wise assignment progress.
- View submission confirmation records.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| HTTP Client | Axios |
| Containerization | Docker, Docker Compose |

## Project Structure

```text
joineazy-campus/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env.example
│   ├── Dockerfile
│   └── server.js
├── database/
│   └── schema-only.sql
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

- Node.js and npm
- Docker Desktop
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd joineazy-campus
```

### 2. Configure environment variables

Create the root environment file:

```bash
cp .env.example .env
```

Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

On Windows PowerShell, use `Copy-Item` instead of `cp` if needed.

Update the environment values in both files.

The PostgreSQL password in the root `.env` must match `DB_PASSWORD` in `backend/.env`.

Set a strong, unique `JWT_SECRET` in `backend/.env`.

### 3. Start the application using Docker

```bash
docker compose up --build
```

Docker Compose starts the frontend, backend, and PostgreSQL database.

### 4. Access the application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |
| Database | localhost:5433 |

To stop the application:

```bash
docker compose down
```

The database uses a persistent Docker volume.

**Note:** The database schema is initialized from `database/schema-only.sql`. It does not contain pre-created student or admin accounts. Register a student account through the application to get started.

To grant admin access to a registered account, execute the following SQL against the database, replacing the email with the registered account's email:

```sql
UPDATE users
SET role = 'admin'
WHERE email = 'admin@example.com';
```

Keep admin account creation restricted to trusted database administrators.

## API Documentation

All API endpoints use the base URL:

`http://localhost:5000/api`

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |

### Groups

| Method | Endpoint | Access |
|---|---|---|
| GET | `/groups` | Admin |
| POST | `/groups` | Authenticated |
| POST | `/groups/:groupId/members` | Authenticated group creator |
| GET | `/groups/:groupId` | Group member |
| PATCH | `/groups/:groupId` | Group creator |
| DELETE | `/groups/:groupId` | Group creator |

### Assignments

| Method | Endpoint | Access |
|---|---|---|
| GET | `/assignments` | Authenticated |
| GET | `/assignments/:assignmentId` | Authenticated |
| POST | `/assignments` | Admin |
| PUT | `/assignments/:assignmentId` | Admin |

### Submissions

| Method | Endpoint | Access |
|---|---|---|
| POST | `/submissions/:assignmentId/confirm` | Student |
| GET | `/submissions/records` | Admin |

### Dashboard

| Method | Endpoint | Access |
|---|---|---|
| GET | `/dashboard/student` | Student |
| GET | `/dashboard/admin` | Admin |
| GET | `/dashboard/group-progress` | Admin |

Protected endpoints require a valid JWT access token.

## Security

- Passwords are hashed using bcryptjs.
- JWT authentication protects private API endpoints.
- Role-based authorization separates student and admin permissions.
- Group operations enforce creator and membership permissions.
- Environment files and sensitive database dumps are excluded from Git.

## Database

The application uses PostgreSQL.

The schema-only SQL file is provided in `database/schema-only.sql` for initializing the database structure without including the original development records.

## License

This project was developed as part of the JoinEazy Campus internship selection process.
