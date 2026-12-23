# 🎓 JoinEazy Campus

### Student, Group & Assignment Management System

\<p align="center">   \<img src="[https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=24&duration=2500&pause=1000&color=36BCF7&center=true&vCenter=true&width=700&lines=Welcome+to+JoinEazy+Campus;Manage+Assignments+Easily;Collaborate+with+Your+Groups;Track+Submission+Progress;Simplifying+Campus+Collaboration](https://readme-typing-svg.demolab.com?font=Fira+Code\&weight=600\&size=24\&duration=2500\&pause=1000\&color=36BCF7\&center=true\&vCenter=true\&width=700\&lines=Welcome+to+JoinEazy+Campus;Manage+Assignments+Easily;Collaborate+with+Your+Groups;Track+Submission+Progress;Simplifying+Campus+Collaboration)" alt="Typing SVG" /> \</p>

\<p align="center">   A web-based platform for managing students, groups, assignments, and submissions in one place. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-Frontend-blue?logo=react](https://img.shields.io/badge/React-Frontend-blue?logo=react)" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-green?logo=node.js](https://img.shields.io/badge/Node.js-Backend-green?logo=node.js)" />   \<img src="[https://img.shields.io/badge/Express.js-Framework-black?logo=express](https://img.shields.io/badge/Express.js-Framework-black?logo=express)" />   \<img src="[https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql](https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql)" /> \</p>

---

## 🌐 Live Deployment

| Service                 | Link                                                                    |
| ----------------------- | ----------------------------------------------------------------------- |
| 💻 Frontend Application | [Open JoinEazy Campus](https://joineazy-frontend-iota.vercel.app/login) |
| ⚙️ Backend API          | [Backend Server](https://joineazy-campus.onrender.com/)                 |
| 📂 GitHub Repository    | [View Source Code](https://github.com/Nivedha2912/joineazy-campus)      |

---

## ✨ Features

### 👨‍🎓 Student Features

- Secure student registration and login.
- Create groups and add members using student email or ID.
- Rename or delete groups created by you.
- View assignments allocated to your group.
- Access assignment documents through OneDrive links.
- Confirm assignment submissions using a two-step confirmation process.
- View personal dashboard and track assignment progress.

### 🛡️ Administrator Features

- Secure administrator login.
- Create, view, and update assignments.
- Allocate assignments to groups.
- View registered students and groups.
- Monitor group-wise assignment progress.
- View student submission confirmation records.
- Track assignment and submission activity through the admin dashboard.

---

## 🧰 Technology Stack

| Category         | Technologies                        |
| ---------------- | ----------------------------------- |
| Frontend         | React.js, Vite, Tailwind CSS, Axios |
| Backend          | Node.js, Express.js                 |
| Authentication   | JWT, bcryptjs                       |
| Database         | PostgreSQL                          |
| Containerization | Docker, Docker Compose              |
| Deployment       | Vercel, Render, Neon PostgreSQL     |

---

## 🏗️ Application Architecture

The application follows a client-server architecture.

```text
             STUDENT / ADMIN
                    |
                    ▼
             React Frontend
             (Vite + Tailwind)
                    |
                    ▼
             Express REST API
             (Node.js + JWT)
                    |
                    ▼
             PostgreSQL Database
```

### Architecture Overview

- **Frontend:** React provides separate interfaces for students and administrators.
- **Backend:** Node.js and Express handle API requests, authentication, and application logic.
- **Database:** PostgreSQL stores student, group, assignment, and submission information.
- **Authentication:** JWT authentication protects routes and supports role-based access.

---

## 📁 Project Structure

```text
joineazy-campus/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── .env.example
│   ├── Dockerfile
│   └── server.js
│
├── database/
│   └── schema-only.sql
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   └── Dockerfile
│
├── .env.example
├── docker-compose.yml
└── README.md
```

---

## 🚀 Run Locally Using Docker

### Prerequisites

- Git
- Docker Desktop

### 1. Clone the Repository

```bash
git clone https://github.com/Nivedha2912/joineazy-campus.git

cd joineazy-campus
```

### 2. Configure Environment Variables

Create a root `.env` file:

```env
POSTGRES_PASSWORD=your_database_password
```

Create a `backend/.env` file:

```env
PORT=5000
DB_HOST=database
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_NAME=joineazy_db
DB_PORT=5432
JWT_SECRET=your_long_random_secret
```

Use the same database password in both files.

**Important:** Never commit `.env` files or expose database credentials and JWT secrets in your repository.

### 3. Build and Start the Application

```bash
docker compose up --build -d
```

### 4. Stop the Application

```bash
docker compose down
```

To stop the application and remove its database volume:

```bash
docker compose down -v
```

⚠️ **Warning:** The `-v` option permanently removes the stored database volume and its data.

---

## 🔌 API Endpoints

The backend provides REST API endpoints for authentication, group management, assignments, submissions, and dashboards.

| Method | Endpoint                                 | Description                     |
| ------ | ---------------------------------------- | ------------------------------- |
| POST   | `/api/auth/register`                     | Register a student              |
| POST   | `/api/auth/login`                        | Authenticate a user             |
| GET    | `/api/groups`                            | Retrieve groups                 |
| POST   | `/api/groups`                            | Create a group                  |
| GET    | `/api/groups/:groupId`                   | Retrieve group details          |
| POST   | `/api/groups/:groupId/members`           | Add group members               |
| PATCH  | `/api/groups/:groupId`                   | Rename a group                  |
| DELETE | `/api/groups/:groupId`                   | Delete a group                  |
| GET    | `/api/assignments`                       | Retrieve assignments            |
| POST   | `/api/assignments`                       | Create an assignment (Admin)    |
| PUT    | `/api/assignments/:assignmentId`         | Update an assignment (Admin)    |
| POST   | `/api/submissions/:assignmentId/confirm` | Confirm submission              |
| GET    | `/api/submissions/records`               | View submission records (Admin) |
| GET    | `/api/dashboard/student`                 | Student dashboard               |
| GET    | `/api/dashboard/admin`                   | Admin dashboard                 |
| GET    | `/api/dashboard/group-progress`          | Group progress (Admin)          |

---

## 🔐 Security

- Passwords are hashed using bcryptjs.
- JWT is used for authentication.
- Protected routes enforce authentication and role-based permissions.
- Environment variables are used for sensitive configuration.
- Database credentials and secrets are excluded from version control.

---

## 🎯 Project Objective

JoinEazy Campus aims to make academic assignment management more organized and transparent by bringing group collaboration, assignment distribution, and submission tracking into one platform.

The platform provides a centralized environment where students can collaborate and administrators can efficiently manage academic assignments and monitor submission progress.

---

## 👩‍💻 Developed By

**Nivedha B.**

---

\<p align="center">
&#x20; \<b>JoinEazy Campus — Simplifying Campus Collaboration.\</b>
\</p>

